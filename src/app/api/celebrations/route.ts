import { NextResponse } from "next/server";
import { and, eq, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import { celebrationBookings } from "@/db/schema";
import { clean, clientIp, isEmail, isPhone, normalizePhone, rateLimit } from "@/lib/server-utils";
import { NAME_REGEX, PAN_REGEX } from "@/lib/validation";
import { buildPublicCelebrationsSummary } from "@/lib/celebrations-privacy";

export async function POST(req: Request) {
  if (!rateLimit(`celeb-book:${clientIp(req)}`, 15, 10 * 60_000)) {
    return NextResponse.json({ error: "Too many attempts. Please try again in a few minutes." }, { status: 429 });
  }

  const b = await req.json().catch(() => null);
  if (!b) return NextResponse.json({ error: "Invalid booking request." }, { status: 400 });

  if (b.website_hp || b.hp_token) {
    return NextResponse.json({ error: "Spam submission blocked." }, { status: 400 });
  }

  const celebrantName = clean(b.celebrantName, 120);
  const occasion = clean(b.occasion, 80) || "Birthday";
  const celebrationDate = clean(b.celebrationDate, 20); // YYYY-MM-DD
  const packageId = clean(b.packageId, 50) || "lunch-special";
  const packageName = clean(b.packageName, 120) || "Special Feast";
  const amount = Math.max(100, Math.floor(Number(b.amount) || 3500));
  const visitMode = b.visitMode === "remote" ? "remote" : "in_person";
  const timeSlot = clean(b.timeSlot, 40) || (visitMode === "remote" ? "remote" : "morning");
  const guestCount = clean(b.guestCount, 20) || "2-4";
  const blessingMessage = clean(b.blessingMessage, 500);

  const donorName = clean(b.donorName, 120);
  const donorPhoneRaw = clean(b.donorPhone, 24);
  const donorPhone = normalizePhone(donorPhoneRaw);
  const donorEmail = clean(b.donorEmail, 200).toLowerCase();
  const donorPan = clean(b.donorPan, 15).toUpperCase();
  // Public creation is strictly initialized as PENDING and unverified
  const paymentStatus = "pending";
  const celebrationStatus = "PENDING";

  if (!celebrantName || celebrantName.length < 2 || !NAME_REGEX.test(celebrantName)) {
    return NextResponse.json({ error: "Please enter a valid celebrant name (letters only, minimum 2 characters)." }, { status: 400 });
  }
  if (!celebrationDate || !/^\d{4}-\d{2}-\d{2}$/.test(celebrationDate)) {
    return NextResponse.json({ error: "Please choose a valid celebration date." }, { status: 400 });
  }
  const dateObj = new Date(celebrationDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  dateObj.setHours(0, 0, 0, 0);
  if (dateObj < today) {
    return NextResponse.json({ error: "Celebration date cannot be in the past. Please choose today or an upcoming date." }, { status: 400 });
  }
  if (!donorName || donorName.length < 2 || !NAME_REGEX.test(donorName)) {
    return NextResponse.json({ error: "Please enter a valid coordinator name (letters only, minimum 2 characters)." }, { status: 400 });
  }
  if (!donorPhone || !isPhone(donorPhone)) {
    return NextResponse.json({ error: "Please enter a valid 10-digit mobile number for WhatsApp coordination." }, { status: 400 });
  }
  if (donorEmail && !isEmail(donorEmail)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (donorPan && !PAN_REGEX.test(donorPan)) {
    return NextResponse.json({ error: "Invalid PAN card format. Standard format is 5 letters, 4 numbers, and 1 letter (e.g. ABCDE1234F)." }, { status: 400 });
  }

  // Deduplicate identical active PENDING bookings for the same coordinator within 24h
  const [existingPending] = await db
    .select()
    .from(celebrationBookings)
    .where(
      and(
        eq(celebrationBookings.donorPhone, donorPhone),
        eq(celebrationBookings.celebrationDate, celebrationDate),
        eq(celebrationBookings.occasion, occasion),
        eq(celebrationBookings.celebrantName, celebrantName),
        eq(celebrationBookings.celebrationStatus, "PENDING"),
        gte(celebrationBookings.createdAt, sql`now() - interval '24 hours'`),
      ),
    )
    .limit(1);

  const [booking] = existingPending
    ? await db
        .update(celebrationBookings)
        .set({
          packageId,
          packageName,
          amount,
          visitMode,
          timeSlot,
          guestCount,
          blessingMessage,
          donorName,
          donorEmail: donorEmail || null,
          donorPan: donorPan || null,
          updatedAt: new Date(),
        })
        .where(eq(celebrationBookings.id, existingPending.id))
        .returning()
    : await db
        .insert(celebrationBookings)
        .values({
          reference: `JA-CELEB-${celebrationDate.replace(/-/g, "").slice(2)}-${Math.floor(1000 + Math.random() * 9000)}`,
          celebrantName,
          occasion,
          celebrationDate,
          packageId,
          packageName,
          amount,
          visitMode,
          timeSlot,
          guestCount,
          blessingMessage,
          donorName,
          donorPhone,
          donorEmail: donorEmail || null,
          donorPan: donorPan || null,
          paymentStatus,
          celebrationStatus,
        })
        .returning();

  if (!existingPending) {
    try {
      const { sendMetaCapiEvents } = await import("@/lib/meta-capi");
      await sendMetaCapiEvents([
        {
          eventName: "Lead",
          eventId: `lead_${booking.reference}`,
          amountInr: booking.amount,
          orderId: booking.reference,
          contentName: `${occasion} - ${packageName}`,
          contentType: "celebration_booking",
          email: donorEmail || null,
          phone: donorPhone,
          name: donorName,
          externalId: booking.reference,
          clientIp: clientIp(req),
          userAgent: req.headers.get("user-agent"),
          eventSourceUrl: "https://www.janasevaashrama.org/celebrate-birthday",
        },
      ]);
    } catch {
      // Never block celebration booking on external analytics errors
    }
  }

  return NextResponse.json({
    ok: true,
    reference: booking.reference,
    booking: {
      id: booking.id,
      reference: booking.reference,
      celebrantName: booking.celebrantName,
      occasion: booking.occasion,
      celebrationDate: booking.celebrationDate,
      packageName: booking.packageName,
      amount: booking.amount,
      visitMode: booking.visitMode,
      timeSlot: booking.timeSlot,
    },
  });
}

export async function GET() {
  // Donor privacy protection: never expose other donors' names, dates, statuses, or booking references publicly
  try {
    const [stats] = await db
      .select({
        upcomingConfirmedCount: sql<number>`count(*) filter (where ${celebrationBookings.celebrationStatus} in ('CONFIRMED', 'FOOD_PREPARED', 'CELEBRATED', 'PHOTOS_SENT') and ${celebrationBookings.celebrationDate} >= to_char(now(), 'YYYY-MM-DD'))::int`,
        celebratedCount: sql<number>`count(*) filter (where ${celebrationBookings.celebrationStatus} in ('CELEBRATED', 'PHOTOS_SENT'))::int`,
      })
      .from(celebrationBookings);

    return NextResponse.json(
      buildPublicCelebrationsSummary(stats),
      { headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600" } }
    );
  } catch {
    return NextResponse.json(buildPublicCelebrationsSummary());
  }
}
