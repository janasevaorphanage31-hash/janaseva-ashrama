import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeGoogleTagId,
  normalizeGtmId,
  formatIndianE164Phone,
  trackDonationSuccess,
  trackContactAction,
} from "../src/lib/tracking.ts";
import { DEFAULT_MARKETING_CONFIG } from "../src/lib/marketing-blueprints.ts";

test("Google Ads & GA4 Tag Normalization + Conversion Safety", async (t) => {
  await t.test("accepts valid Google Ads / GA4 / GTM IDs and rejects raw Customer IDs", () => {
    assert.strictEqual(normalizeGoogleTagId(" aw-123456789 "), "AW-123456789");
    assert.strictEqual(normalizeGoogleTagId("G-ABC123DEF4"), "G-ABC123DEF4");
    assert.strictEqual(normalizeGoogleTagId("GT-99887766"), "GT-99887766");
    assert.strictEqual(normalizeGoogleTagId("123-456-7890"), "");
    assert.strictEqual(normalizeGoogleTagId(""), "");
    assert.strictEqual(normalizeGtmId(" gtm-ab12cd "), "GTM-AB12CD");
    assert.strictEqual(normalizeGtmId("AW-123456789"), "");
  });

  await t.test("normalizes Indian phone numbers to E.164 +91 format for Enhanced Conversions", () => {
    assert.strictEqual(formatIndianE164Phone("9980359595"), "+919980359595");
    assert.strictEqual(formatIndianE164Phone("099803 59595"), "+919980359595");
    assert.strictEqual(formatIndianE164Phone("+91 99803 59595"), "+919980359595");
    assert.strictEqual(formatIndianE164Phone("12345"), "");
  });

  await t.test("fires Enhanced Conversions user_data + purchase + conversion on live donations, skips Google Ads on demo", () => {
    const events = [];
    const origWindow = globalThis.window;
    const origEnv = { ...process.env };
    process.env.NEXT_PUBLIC_GOOGLE_ADS_ID = "AW-987654321";
    process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL = "DonLabelXYZ";
    process.env.NEXT_PUBLIC_GOOGLE_ADS_DIRECTIONS_LABEL = "DirLabelABC";

    globalThis.window = {
      gtag: (...args) => events.push(args),
      fbq: () => {},
      dataLayer: [],
    };

    try {
      const demoRes = trackDonationSuccess({
        amount: 1000,
        paymentId: "pay_demo_1",
        donorEmail: "demo@example.org",
        donorPhone: "9980359595",
        mode: "demo",
      });
      assert.strictEqual(demoRes.success, true);
      assert.strictEqual(
        events.some((e) => e[0] === "event" && (e[1] === "conversion" || e[1] === "purchase")),
        false,
        "Demo mode must never fire paid Google Ads conversion/purchase events",
      );

      events.length = 0;
      const liveRes = trackDonationSuccess({
        amount: 2500,
        paymentId: "pay_live_999",
        donorEmail: " Donor@Example.com ",
        donorPhone: "099803 59595",
        mode: "live",
      });
      assert.strictEqual(liveRes.success, true);
      assert.strictEqual(liveRes.deduplicated, false);

      const userDataCall = events.find((e) => e[0] === "set" && e[1] === "user_data");
      assert.deepStrictEqual(userDataCall?.[2], {
        email: "donor@example.com",
        phone_number: "+919980359595",
      });

      const purchaseCall = events.find((e) => e[0] === "event" && e[1] === "purchase");
      assert.strictEqual(purchaseCall?.[2]?.value, 2500);
      assert.strictEqual(purchaseCall?.[2]?.currency, "INR");

      const convCall = events.find((e) => e[0] === "event" && e[1] === "conversion");
      assert.strictEqual(convCall?.[2]?.send_to, "AW-987654321/DonLabelXYZ");
      assert.strictEqual(convCall?.[2]?.value, 2500);

      events.length = 0;
      trackContactAction("directions", "turahalli_card");
      const dirConv = events.find((e) => e[0] === "event" && e[1] === "conversion");
      assert.strictEqual(dirConv?.[2]?.send_to, "AW-987654321/DirLabelABC");
    } finally {
      globalThis.window = origWindow;
      process.env = origEnv;
    }
  });

  await t.test("uses Admin DB runtime window.__JANASEVA_TRACKING__ config when NEXT_PUBLIC_ env vars are unset", () => {
    const events = [];
    const origWindow = globalThis.window;
    const origEnv = { ...process.env };
    delete process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;
    delete process.env.NEXT_PUBLIC_GTAG_ID;
    delete process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL;
    delete process.env.NEXT_PUBLIC_GOOGLE_ADS_CALL_LABEL;

    globalThis.window = {
      __JANASEVA_TRACKING__: {
        googleAdsId: "AW-777888999",
        googleAdsConversionLabel: "DbRuntimeDon",
        googleAdsCallLabel: "DbRuntimeCall",
      },
      gtag: (...args) => events.push(args),
      fbq: () => {},
      dataLayer: [],
    };

    try {
      const res = trackDonationSuccess({
        amount: 3500,
        paymentId: "pay_rt_db_01",
        mode: "live",
      });
      assert.strictEqual(res.success, true);
      const conv = events.find((e) => e[0] === "event" && e[1] === "conversion");
      assert.strictEqual(conv?.[2]?.send_to, "AW-777888999/DbRuntimeDon");
      assert.strictEqual(conv?.[2]?.value, 3500);

      events.length = 0;
      trackContactAction("phone_call", "footer_test");
      const callConv = events.find((e) => e[0] === "event" && e[1] === "conversion");
      assert.strictEqual(callConv?.[2]?.send_to, "AW-777888999/DbRuntimeCall");
    } finally {
      globalThis.window = origWindow;
      process.env = origEnv;
    }
  });

  await t.test("ships live GA4 Measurement ID and Google Ads Customer ID defaults", () => {
    assert.strictEqual(normalizeGoogleTagId(DEFAULT_MARKETING_CONFIG.googleAnalyticsId), "G-1NL1Q7RPNJ");
    assert.strictEqual(DEFAULT_MARKETING_CONFIG.googleAdsCustomerId, "152-030-0931");
  });
});
