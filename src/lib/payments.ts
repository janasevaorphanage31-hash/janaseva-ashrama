import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { analyticsEvents, donations, impactGifts, recurringSubscriptions } from "@/db/schema";
import { cleanRazorpayNote } from "@/lib/server-utils";

const API = "https://api.razorpay.com/v1";

export const razorpayKeyId = () => process.env.RAZORPAY_KEY_ID || "";
const secret = () => process.env.RAZORPAY_KEY_SECRET || "";
export const razorpayConfigured = () => !!(razorpayKeyId() && secret());

const authHeader = () => "Basic " + Buffer.from(`${razorpayKeyId()}:${secret()}`).toString("base64");

export function safeEqualHex(a: string, b: string) {
  const x = Buffer.from(a, "utf8");
  const y = Buffer.from(b, "utf8");
  return x.length === y.length && timingSafeEqual(x, y);
}

export function checkoutSignatureValid(orderId: string, paymentId: string, signature: string) {
  const expected = createHmac("sha256", secret()).update(`${orderId}|${paymentId}`).digest("hex");
  return safeEqualHex(expected, signature);
}

/**
 * Validates the Razorpay Subscriptions authorization signature.
 * In Razorpay Subscriptions, the checkout callback returns:
 * HMAC_SHA256(razorpay_payment_id + "|" + razorpay_subscription_id, secret)
 */
export function subscriptionSignatureValid(paymentId: string, subscriptionId: string, signature: string) {
  const expected = createHmac("sha256", secret()).update(`${paymentId}|${subscriptionId}`).digest("hex");
  return safeEqualHex(expected, signature);
}

export function webhookSignatureValid(rawBody: string, signature: string) {
  const whSecret = process.env.RAZORPAY_WEBHOOK_SECRET || "";
  if (!whSecret || !signature) return false;
  const expected = createHmac("sha256", whSecret).update(rawBody).digest("hex");
  return safeEqualHex(expected, signature);
}

async function rz<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(API + path, {
    ...init,
    headers: { Authorization: authHeader(), "Content-Type": "application/json", ...(init?.headers ?? {}) },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Razorpay ${path} failed: ${res.status} ${await res.text()}`);
  return (await res.json()) as T;
}

export const createRazorpayOrder = (amountInr: number, receipt: string) =>
  rz<{ id: string; amount: number }>("/orders", {
    method: "POST",
    body: JSON.stringify({
      amount: amountInr * 100,
      currency: "INR",
      receipt: cleanRazorpayNote(receipt, 40),
      notes: { receipt: cleanRazorpayNote(receipt, 40) },
    }),
  });

export type RzPayment = { id: string; order_id: string; amount: number; currency: string; status: string };
export const fetchRazorpayPayment = (id: string) => rz<RzPayment>(`/payments/${encodeURIComponent(id)}`);
export const captureRazorpayPayment = (id: string, amountPaise: number) =>
  rz<RzPayment>(`/payments/${encodeURIComponent(id)}/capture`, {
    method: "POST",
    body: JSON.stringify({ amount: amountPaise, currency: "INR" }),
  });

/**
 * Creates or registers a recurring plan on Razorpay (daily, weekly, monthly, yearly).
 * Note: Razorpay Subscriptions API strictly enforces interval >= 7 for period "daily".
 * Hence "daily" is mapped to "weekly" (interval 1) with 7-day cycle amount so it never fails.
 */
export const createRazorpayPlan = (
  amountInr: number,
  period: "daily" | "weekly" | "monthly" | "yearly" = "monthly",
  name?: string
) => {
  const rzPeriod = period === "daily" ? "weekly" : period;
  const periodLabel = period.charAt(0).toUpperCase() + period.slice(1);
  return rz<{ id: string; period: string; interval: number }>("/plans", {
    method: "POST",
    body: JSON.stringify({
      period: rzPeriod,
      interval: 1,
      item: {
        name: name || `Janaseva Ashrama ${periodLabel} Support (₹${amountInr})`,
        amount: Math.round(amountInr * 100),
        currency: "INR",
        description: `${periodLabel} recurring sponsorship for 25 boys residing at Janaseva Ashrama`,
      },
    }),
  });
};

export type RzSubscription = {
  id: string;
  plan_id: string;
  status: string;
  current_count: number;
  total_count: number;
  charge_at?: number;
  start_at?: number;
  end_at?: number;
  short_url?: string;
};


/**
 * Creates a monthly recurring subscription mandate on Razorpay.
 */
export const createRazorpaySubscription = (params: {
  planId: string;
  totalCount?: number;
  customerNotify?: number;
  notes?: Record<string, string>;
  startAt?: number;
}) => {
  const safeNotes: Record<string, string> = {};
  if (params.notes) {
    for (const [k, v] of Object.entries(params.notes)) {
      if (v) safeNotes[k] = cleanRazorpayNote(v, 200);
    }
  }

  return rz<RzSubscription>("/subscriptions", {
    method: "POST",
    body: JSON.stringify({
      plan_id: params.planId,
      total_count: params.totalCount || 60, // 5 years monthly default
      quantity: 1,
      customer_notify: params.customerNotify ?? 1,
      notes: safeNotes,
      ...(params.startAt ? { start_at: params.startAt } : {}),
    }),
  });
};

export const fetchRazorpaySubscription = (id: string) =>
  rz<RzSubscription>(`/subscriptions/${encodeURIComponent(id)}`);

export const cancelRazorpaySubscription = (id: string, cancelAtCycleEnd = false) =>
  rz<RzSubscription>(`/subscriptions/${encodeURIComponent(id)}/cancel`, {
    method: "POST",
    body: JSON.stringify({ cancel_at_cycle_end: cancelAtCycleEnd ? 1 : 0 }),
  });

function financialYear(d = new Date()) {
  const y = d.getFullYear();
  const start = d.getMonth() >= 3 ? y : y - 1;
  return `${String(start).slice(2)}-${String(start + 1).slice(2)}`;
}

/**
 * Atomically moves a donation created → paid exactly once (duplicate-payment protection).
 * Returns true only for the call that performed the transition.
 */
export async function markPaid(donationId: number, paymentId: string): Promise<boolean> {
  try {
    const rows = await db
      .update(donations)
      .set({
        status: "paid",
        paidAt: new Date(),
        razorpayPaymentId: paymentId,
        receiptNo: sql`${"JSA/" + financialYear() + "/"} || lpad(${donations.id}::text, 6, '0')`,
      })
      .where(and(eq(donations.id, donationId), eq(donations.status, "created")))
      .returning({ id: donations.id });
    if (rows.length > 0) {
      await db.update(impactGifts).set({ status: "ready" }).where(eq(impactGifts.donationId, donationId)).catch(() => {});
      await db.insert(analyticsEvents).values({ event: "verified_donation", sessionId: "server", meta: { donationId: donationId } }).catch(() => {});

      // Dispatch automated WhatsApp 80G receipt & sync to CRM ledger
      try {
        const [updatedDonation] = await db
          .select()
          .from(donations)
          .where(eq(donations.id, donationId))
          .limit(1);

        if (updatedDonation) {
          if (updatedDonation.mode !== "demo") {
            const { sendMetaCapiEvents } = await import("./meta-capi");
            await sendMetaCapiEvents([
              {
                eventName: "Donate",
                eventId: `donate_${paymentId}`,
                amountInr: updatedDonation.amount,
                orderId: updatedDonation.razorpayOrderId || paymentId,
                contentName: "Janaseva Ashrama Donation",
                email: updatedDonation.donorEmail,
                phone: updatedDonation.donorPhone,
                name: updatedDonation.donorName,
                externalId: updatedDonation.publicId,
                mode: updatedDonation.mode,
              },
              {
                eventName: "Purchase",
                eventId: `purchase_${paymentId}`,
                amountInr: updatedDonation.amount,
                orderId: updatedDonation.razorpayOrderId || paymentId,
                contentName: "Janaseva Ashrama Resident Boys Welfare",
                contentType: "donation",
                email: updatedDonation.donorEmail,
                phone: updatedDonation.donorPhone,
                name: updatedDonation.donorName,
                externalId: updatedDonation.publicId,
                mode: updatedDonation.mode,
              },
            ]).catch(() => {});
          }

          if (updatedDonation.donorPhone && updatedDonation.receiptNo) {
            const { triggerDonationWhatsAppAutomation } = await import("./whatsapp-automation");
            await triggerDonationWhatsAppAutomation({
              donationId: updatedDonation.id,
              donorName: updatedDonation.donorName,
              donorPhone: updatedDonation.donorPhone,
              donorEmail: updatedDonation.donorEmail || undefined,
              amount: updatedDonation.amount,
              receiptNumber: updatedDonation.receiptNo,
              pan: (updatedDonation.meta as any)?.donorPan || undefined,
            });
          }
        }
      } catch (err) {
        console.error("Failed to trigger donation WhatsApp receipt:", err);
      }

      return true;
    }
    return false;
  } catch (e) {
    // unique violation on razorpay_payment_id → this payment was already applied elsewhere
    console.error("markPaid conflict", e);
    return false;
  }
}

export async function markDemoPaid(donationId: number): Promise<boolean> {
  const rows = await db
    .update(donations)
    .set({
      status: "demo",
      paidAt: new Date(),
      receiptNo: sql`'DEMO-' || lpad(${donations.id}::text, 6, '0')`,
    })
    .where(and(eq(donations.id, donationId), eq(donations.status, "created"), eq(donations.mode, "demo")))
    .returning({ id: donations.id });
  return rows.length > 0;
}

/**
 * Idempotently records a recurring charge into the donations table.
 * Each monthly debit creates an individual 80G tax receipt for the donor.
 */
export async function recordSubscriptionCharge(params: {
  subscriptionDbId: number;
  paymentId: string;
  amountPaise?: number;
  currentCycle?: number;
  nextChargeAt?: Date | null;
}) {
  const { subscriptionDbId, paymentId, amountPaise, currentCycle, nextChargeAt } = params;

  // 1. Idempotency check: see if this payment ID was already recorded
  const [existingDonation] = await db
    .select()
    .from(donations)
    .where(eq(donations.razorpayPaymentId, paymentId))
    .limit(1);

  if (existingDonation) {
    return { donation: existingDonation, alreadyRecorded: true };
  }

  // 2. Fetch subscription
  const [sub] = await db
    .select()
    .from(recurringSubscriptions)
    .where(eq(recurringSubscriptions.id, subscriptionDbId))
    .limit(1);

  if (!sub) {
    throw new Error(`Subscription with DB ID ${subscriptionDbId} not found`);
  }

  const cycle = currentCycle || (sub.chargeCount + 1);
  const chargedAmountInr = amountPaise ? Math.round(amountPaise / 100) : sub.amount;
  const chargeIdempotencyKey = `sub_charge_${paymentId}`;

  // 3. Atomically record donation and update subscription counters
  const result = await db.transaction(async (tx) => {
    const [insertedDonation] = await tx
      .insert(donations)
      .values({
        publicId: "rec_" + randomUUID().replace(/-/g, "").slice(0, 20),
        status: "paid",
        mode: sub.mode,
        amount: chargedAmountInr,
        donorName: sub.donorName,
        donorEmail: sub.donorEmail,
        donorPhone: sub.donorPhone,
        anonymous: false,
        subscriptionId: sub.id,
        recurringCycle: cycle,
        razorpayPaymentId: paymentId,
        idempotencyKey: chargeIdempotencyKey,
        paidAt: new Date(),
        meta: {
          recurring: true,
          frequency: sub.frequency,
          cycleNumber: cycle,
          donorPan: sub.donorPan,
          subscriptionPublicId: sub.publicId,
        },
      })
      .returning();

    // Assign standard 80G receipt number: JSA/YY-YY/000xxx
    const [finalDonation] = await tx
      .update(donations)
      .set({
        receiptNo: sql`${"JSA/" + financialYear() + "/"} || lpad(${insertedDonation.id}::text, 6, '0')`,
      })
      .where(eq(donations.id, insertedDonation.id))
      .returning();

    // Update subscription
    await tx
      .update(recurringSubscriptions)
      .set({
        status: "active",
        mandateStatus: "active",
        chargeCount: sql`${recurringSubscriptions.chargeCount} + 1`,
        currentCycle: cycle,
        lastPaymentId: paymentId,
        lastPaymentAt: new Date(),
        ...(nextChargeAt ? { nextChargeAt } : {}),
        updatedAt: new Date(),
      })
      .where(eq(recurringSubscriptions.id, sub.id));

    await tx
      .insert(analyticsEvents)
      .values({
        event: "subscription_charged",
        sessionId: "server",
        meta: {
          subscriptionId: sub.id,
          donationId: finalDonation.id,
          cycle,
          amount: chargedAmountInr,
        },
      })
      .catch(() => {});

    return finalDonation;
  });

  // Dispatch automated WhatsApp 80G receipt & Meta CAPI for recurring debit
  try {
    if (result && sub.mode !== "demo") {
      const { sendMetaCapiEvents } = await import("./meta-capi");
      await sendMetaCapiEvents([
        {
          eventName: "Donate",
          eventId: `donate_${paymentId}`,
          amountInr: chargedAmountInr,
          orderId: paymentId,
          contentName: "Janaseva Ashrama Recurring Donation",
          email: sub.donorEmail,
          phone: sub.donorPhone,
          name: sub.donorName,
          externalId: result.publicId,
          eventSourceUrl: "https://www.janasevaashrama.org/recurring-giving",
          mode: sub.mode,
        },
        {
          eventName: "Purchase",
          eventId: `purchase_${paymentId}`,
          amountInr: chargedAmountInr,
          orderId: paymentId,
          contentName: "Janaseva Ashrama Recurring Support",
          contentType: "donation",
          email: sub.donorEmail,
          phone: sub.donorPhone,
          name: sub.donorName,
          externalId: result.publicId,
          eventSourceUrl: "https://www.janasevaashrama.org/recurring-giving",
          mode: sub.mode,
        },
      ]).catch(() => {});
    }

    if (result && result.donorPhone && result.receiptNo) {
      const { triggerDonationWhatsAppAutomation } = await import("./whatsapp-automation");
      await triggerDonationWhatsAppAutomation({
        donationId: result.id,
        donorName: result.donorName,
        donorPhone: result.donorPhone,
        donorEmail: result.donorEmail || undefined,
        amount: result.amount,
        receiptNumber: result.receiptNo,
        pan: (result.meta as any)?.donorPan || undefined,
        sevaType: `${(sub.frequency || "Monthly").charAt(0).toUpperCase() + (sub.frequency || "Monthly").slice(1)} Annadana Mandate`,
      });
    }
  } catch (err) {
    console.error("Failed to trigger subscription WhatsApp receipt:", err);
  }

  return { donation: result, alreadyRecorded: false };
}

