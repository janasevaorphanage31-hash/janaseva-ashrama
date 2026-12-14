import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildPublicCelebrationsSummary } from "../src/lib/celebrations-privacy.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

test("Celebration & Birthday Donor Privacy Safeguards", async (t) => {
  await t.test("buildPublicCelebrationsSummary strips individual bookings and emits integer aggregates", () => {
    const leakedInput = {
      upcomingConfirmedCount: 4,
      celebratedCount: 19,
      celebrations: [{ celebrantName: "Secret Donor", reference: "JA-CELEB-1", celebrationStatus: "PENDING" }],
    };
    const out = buildPublicCelebrationsSummary(leakedInput);

    assert.deepEqual(out, {
      celebrations: [],
      privacyProtected: true,
      summary: {
        upcomingConfirmedCount: 4,
        celebratedCount: 19,
      },
    });

    const negative = buildPublicCelebrationsSummary({
      upcomingConfirmedCount: -5,
      celebratedCount: Number.NaN,
    });
    assert.deepEqual(negative.summary, {
      upcomingConfirmedCount: 0,
      celebratedCount: 0,
    });
  });

  await t.test("public /api/celebrations GET never selects or exposes donor names, PENDING status, or JA-CELEB references", () => {
    const routeSrc = fs.readFileSync(path.join(ROOT, "src", "app", "api", "celebrations", "route.ts"), "utf-8");
    const getIdx = routeSrc.indexOf("export async function GET");
    assert.ok(getIdx !== -1, "GET handler must exist");
    const getBody = routeSrc.slice(getIdx);

    assert.ok(getBody.includes("buildPublicCelebrationsSummary"), "GET must use buildPublicCelebrationsSummary");
    assert.equal(getBody.includes("celebrantName"), false, "GET must not select or return celebrantName");
    assert.equal(getBody.includes("donorName"), false, "GET must not select or return donorName");
    assert.equal(getBody.includes("photoProofUrl"), false, "GET must not expose proof URLs publicly");
    assert.equal(getBody.includes("celebrationBookings.reference"), false, "GET must not select booking references");
  });

  await t.test("CelebrateBirthdayClient does not fetch or render other donors' bookings or internal statuses", () => {
    const clientSrc = fs.readFileSync(path.join(ROOT, "src", "components", "CelebrateBirthdayClient.tsx"), "utf-8");
    assert.equal(clientSrc.includes("Recent &amp; Upcoming"), false, "Must not render public upcoming celebrations grid");
    assert.equal(clientSrc.includes("communityCelebs"), false, "Must not store public donor booking feed");
    assert.equal(clientSrc.includes("bookingSuccess.celebrationStatus"), false, "Must not display internal DB celebrationStatus token");
  });
});
