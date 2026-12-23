import test from "node:test";
import assert from "node:assert/strict";
import {
  isBotUserAgent,
  normalizeClarityId,
  parseTrafficSource,
  shouldPersistVisitorEvent,
} from "../src/lib/visitor-tracker.ts";

test("Paid Ad Visitor Attribution & Persistence Guards", async (t) => {
  await t.test("attributes paid Instagram Reel campaign UTMs & fbclid to Meta Ads", () => {
    const igPaid = parseTrafficSource(
      "https://l.instagram.com/",
      "instagram",
      "paid_reel",
      "reel_dhnbk6db0gf",
    );
    assert.deepEqual(igPaid, {
      source: "Meta Ads",
      campaign: "reel_dhnbk6db0gf",
    });

    const fbclidOnly = parseTrafficSource("", "", "", "", "IwAR12345");
    assert.deepEqual(fbclidOnly, {
      source: "Meta Ads",
      campaign: undefined,
    });

    const igOrganic = parseTrafficSource("https://l.instagram.com/", "", "", "");
    assert.deepEqual(igOrganic, {
      source: "Instagram",
      campaign: undefined,
    });

    const gAds = parseTrafficSource("https://www.google.com/", "", "", "", "", "EAIaIQobChMI");
    assert.deepEqual(gAds, {
      source: "Google Ads",
      campaign: undefined,
    });
  });

  await t.test("filters crawler bots while allowing real Meta in-app mobile browsers", () => {
    assert.strictEqual(isBotUserAgent("Googlebot/2.1 (+http://www.google.com/bot.html)"), true);
    assert.strictEqual(isBotUserAgent("facebookexternalhit/1.1"), true);
    assert.strictEqual(
      isBotUserAgent(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22B83 Instagram 360.0.0",
      ),
      false,
    );
  });

  await t.test("persists ad visits, key donation landing pages, and checkout starts while skipping bots/admin", () => {
    assert.strictEqual(
      shouldPersistVisitorEvent({
        action: "page_view",
        path: "/donate",
        hasAdAttribution: true,
        source: "Meta Ads",
        userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/131.0 Mobile",
      }),
      true,
    );

    assert.strictEqual(
      shouldPersistVisitorEvent({
        action: "checkout_start",
        path: "/donate",
        hasAdAttribution: false,
        source: "Direct",
        userAgent: "Mozilla/5.0",
      }),
      true,
    );

    assert.strictEqual(
      shouldPersistVisitorEvent({
        action: "page_view",
        path: "/admin",
        hasAdAttribution: false,
        source: "Direct",
        userAgent: "Mozilla/5.0",
      }),
      false,
    );

    assert.strictEqual(
      shouldPersistVisitorEvent({
        action: "page_view",
        path: "/donate",
        hasAdAttribution: true,
        source: "Meta Ads",
        userAgent: "Googlebot/2.1",
      }),
      false,
    );
  });

  await t.test("validates Clarity project IDs strictly", () => {
    assert.strictEqual(normalizeClarityId("abc123def4"), "abc123def4");
    assert.strictEqual(normalizeClarityId("bad<script>"), "");
    assert.strictEqual(normalizeClarityId(""), "");
  });
});
