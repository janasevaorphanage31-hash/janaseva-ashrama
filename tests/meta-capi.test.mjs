import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import {
  buildMetaCapiEventPayload,
  normalizeMetaPhone,
  sendMetaCapiEvents,
  sha256Normalized,
  splitPersonName,
} from "../src/lib/meta-capi.ts";
import { trackDonationSuccess, trackLead } from "../src/lib/tracking.ts";

test("Meta Conversions API (CAPI) Payload, Hashing & Deduplication", async (t) => {
  await t.test("normalizes Indian phone numbers to 91XXXXXXXXXX digits", () => {
    assert.strictEqual(normalizeMetaPhone("9980359595"), "919980359595");
    assert.strictEqual(normalizeMetaPhone("099803 59595"), "919980359595");
    assert.strictEqual(normalizeMetaPhone("+91 99803-59595"), "919980359595");
    assert.strictEqual(normalizeMetaPhone("12345"), undefined);
  });

  await t.test("hashes PII fields with SHA-256 after lowercase/trim normalization", () => {
    const emailHash = createHash("sha256").update("donor@example.com").digest("hex");
    assert.strictEqual(sha256Normalized("  Donor@Example.COM "), emailHash);
    assert.strictEqual(sha256Normalized("   "), undefined);
    assert.deepStrictEqual(splitPersonName("Ramesh Kumar Sharma"), { fn: "ramesh", ln: "sharma" });
    assert.deepStrictEqual(splitPersonName("Sita"), { fn: "sita" });
  });

  await t.test("builds compliant CAPI payload with hashed PII and INR value", () => {
    const payload = buildMetaCapiEventPayload({
      eventName: "Donate",
      eventId: "donate_pay_123",
      eventTime: 1700000000,
      amountInr: 4500,
      orderId: "order_123",
      contentName: "Janaseva Ashrama Donation",
      email: "Test@Donor.org",
      phone: "9980359595",
      name: "Anand Rao",
      externalId: "don_abc",
      clientIp: "103.21.124.5",
      userAgent: "TestAgent/1.0",
    });

    assert.strictEqual(payload.event_name, "Donate");
    assert.strictEqual(payload.event_id, "donate_pay_123");
    assert.strictEqual(payload.action_source, "website");
    assert.strictEqual(payload.custom_data.currency, "INR");
    assert.strictEqual(payload.custom_data.value, 4500);
    assert.deepStrictEqual(payload.user_data.em, [sha256Normalized("test@donor.org")]);
    assert.deepStrictEqual(payload.user_data.ph, [sha256Normalized("919980359595")]);
    assert.deepStrictEqual(payload.user_data.fn, [sha256Normalized("anand")]);
    assert.deepStrictEqual(payload.user_data.ln, [sha256Normalized("rao")]);
    assert.deepStrictEqual(payload.user_data.country, [sha256Normalized("in")]);
  });

  await t.test("browser tracking emits matching eventID for CAPI deduplication", () => {
    const fbqCalls = [];
    const origWindow = globalThis.window;
    globalThis.window = {
      fbq: (...args) => fbqCalls.push(args),
      gtag: () => {},
      dataLayer: [],
    };
    try {
      trackDonationSuccess({
        amount: 4500,
        paymentId: "pay_dedup_777",
        mode: "live",
      });
      const donateCall = fbqCalls.find((c) => c[1] === "Donate");
      const purchaseCall = fbqCalls.find((c) => c[1] === "Purchase");
      assert.deepStrictEqual(donateCall?.[3], { eventID: "donate_pay_dedup_777" });
      assert.deepStrictEqual(purchaseCall?.[3], { eventID: "purchase_pay_dedup_777" });

      fbqCalls.length = 0;
      trackLead({
        content_name: "Birthday Feast",
        value: 3500,
        eventId: "lead_JA-CELEB-261221-1234",
      });
      const leadCall = fbqCalls.find((c) => c[1] === "Lead");
      assert.deepStrictEqual(leadCall?.[3], { eventID: "lead_JA-CELEB-261221-1234" });
    } finally {
      globalThis.window = origWindow;
    }
  });

  await t.test("sendMetaCapiEvents skips demo transactions cleanly", async () => {
    const res = await sendMetaCapiEvents([
      { eventName: "Donate", eventId: "donate_demo_1", amountInr: 500, mode: "demo" },
    ]);
    assert.strictEqual(res.ok, true);
    assert.strictEqual(res.skipped, true);
  });

  await t.test("TrackingScripts bootstraps single unified fbq/_fbq stub without conflicting duplicate versions", () => {
    const src = fs.readFileSync(
      path.join(process.cwd(), "src/components/TrackingScripts.tsx"),
      "utf8",
    );
    const fbqAssignments = src.match(/window\._fbq\s*=/g) || [];
    assert.strictEqual(fbqAssignments.length, 0);
    assert.match(src, /if\(f\.fbq\)return;/);
    assert.match(src, /window\.__JANASEVA_FBQ_PIXEL__/);
  });
});
