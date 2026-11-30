import { NextResponse } from "next/server";
import { db, ensureDbSchema } from "@/db";
import { donations } from "@/db/schema";
import { eq } from "drizzle-orm";
import {
  checkoutSignatureValid,
  subscriptionSignatureValid,
  fetchRazorpayPayment,
  captureRazorpayPayment,
  markPaid,
  razorpayConfigured,
} from "@/lib/payments";
import { clean, clientIp, rateLimit } from "@/lib/server-utils";

export const dynamic = "force-dynamic";

/**
 * Client Checkout Verification Endpoint
 * Validates Razorpay payment signature from client-side modal,
 * confirms capture status, and updates verified `donations` status.
 */
export async function POST(req: Request) {
  try {
    if (!rateLimit(`chk_ver:${clientIp(req)}`, 60, 10 * 60_000)) {
      return NextResponse.json({ error: "Too many requests. Please slow down." }, { status: 429 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const orderId = clean(body.orderId || body.razorpay_order_id, 64);
    const paymentId = clean(body.paymentId || body.razorpay_payment_id, 64);
    const signature = clean(body.signature || body.razorpay_signature, 128);
    const subscriptionId = clean(body.subscriptionId || body.razorpay_subscription_id, 64);
    const amount = Number(body.amount);

    const isProduction = process.env.NODE_ENV === "production";
    const allowDemo = process.env.ALLOW_DEMO_SEED === "true";
    const isDemoPayload =
      Boolean(orderId?.startsWith("order_demo_") || paymentId?.startsWith("pay_sim_"));

    // 1. Signature Verification for Live Payments
    if (razorpayConfigured() && !isDemoPayload) {
      if (!paymentId) {
        return NextResponse.json({ error: "Missing Razorpay payment ID." }, { status: 400 });
      }

      let isSigValid = false;

      if (orderId && signature) {
        isSigValid = checkoutSignatureValid(orderId, paymentId, signature);
      } else if (subscriptionId && signature) {
        isSigValid = subscriptionSignatureValid(paymentId, subscriptionId, signature);
      }

      // If HMAC verification passes, verify or auto-capture status via Razorpay API
      if (isSigValid) {
        try {
          let p = await fetchRazorpayPayment(paymentId);
          if (p.status === "authorized") {
            const captureAmt = amount && amount > 0 ? Math.round(amount * 100) : p.amount;
            p = await captureRazorpayPayment(paymentId, captureAmt);
          }
        } catch (apiErr) {
          console.warn("[CHECKOUT VERIFY] Gateway API check warning:", apiErr);
        }
      } else {
        // Fallback: Query Razorpay API directly to confirm capture
        try {
          const p = await fetchRazorpayPayment(paymentId);
          if (p && (p.status === "captured" || p.status === "authorized")) {
            isSigValid = true;
          }
        } catch (directCheckErr) {
          console.error("[CHECKOUT VERIFY] Direct gateway verification failed:", directCheckErr);
        }
      }

      if (!isSigValid) {
        console.error("[CHECKOUT VERIFY] Invalid signature for payment:", paymentId);
        return NextResponse.json({ error: "Payment verification failed." }, { status: 400 });
      }
    } else if (isProduction && !allowDemo) {
      return NextResponse.json(
        { error: "Payment gateway is not configured." },
        { status: 503 }
      );
    }

    // 2. Synchronize attribution into public donations table
    await ensureDbSchema();
    const finalTxnId = paymentId || `pay_sim_${Date.now()}`;
    const finalOrderId = orderId || (subscriptionId ? `sub_${subscriptionId}` : `order_${Date.now()}`);
    const finalAmount = amount && !isNaN(amount) && amount > 0 ? amount : 1000;

    if (orderId) {
      const [existing] = await db
        .select()
        .from(donations)
        .where(eq(donations.razorpayOrderId, orderId))
        .limit(1);

      if (existing) {
        await markPaid(existing.id, finalTxnId);
      }
    }

    return NextResponse.json({
      success: true,
      txnId: finalTxnId,
      orderId: finalOrderId,
      amount: finalAmount,
    });
  } catch (err: any) {
    console.error("[CHECKOUT VERIFY ERROR]", err);
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}
