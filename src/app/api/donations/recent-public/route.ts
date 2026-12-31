import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { donations } from "@/db/schema";

export const dynamic = "force-dynamic";

function formatRelativeTime(date: Date): string {
  const diffMs = Math.max(0, Date.now() - date.getTime());
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 2) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function toFirstName(name: string, anonymous: boolean): string {
  if (anonymous) return "A kind supporter";
  const first = (name || "").trim().split(/\s+/)[0];
  if (!first || first.length < 2) return "A kind supporter";
  return first.slice(0, 18);
}

/**
 * Returns up to 8 real, anonymized, verified PAID donations for public social proof.
 * Never returns email, phone, PAN, receipt numbers, or unverified/demo/pending records.
 */
export async function GET() {
  try {
    const rows = await db
      .select({
        donorName: donations.donorName,
        anonymous: donations.anonymous,
        amount: donations.amount,
        paidAt: donations.paidAt,
        createdAt: donations.createdAt,
        meta: donations.meta,
      })
      .from(donations)
      .where(eq(donations.status, "paid"))
      .orderBy(desc(donations.paidAt), desc(donations.createdAt))
      .limit(8);

    const items = rows.map((row, idx) => {
      const meta = (row.meta ?? {}) as Record<string, unknown>;
      const rawCause =
        typeof meta.occasion === "string" && meta.occasion.trim()
          ? meta.occasion.trim()
          : "Ashrama Seva";
      const timestamp = row.paidAt ?? row.createdAt;
      return {
        id: `${idx}-${timestamp.getTime()}`,
        donorName: toFirstName(row.donorName, row.anonymous),
        amount: row.amount,
        timeAgo: formatRelativeTime(timestamp),
        cause: rawCause.slice(0, 32),
      };
    });

    return NextResponse.json(
      { donations: items },
      {
        headers: {
          "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400",
        },
      }
    );
  } catch (err) {
    console.error("Failed loading recent public donations:", err);
    return NextResponse.json(
      { donations: [] },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=1800",
        },
      }
    );
  }
}
