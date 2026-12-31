import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

test("Sentry observability files enforce DSN gating and PII scrubbing", () => {
  const scrub = fs.readFileSync(path.join(root, "src/lib/sentry-scrub.ts"), "utf8");
  const inst = fs.readFileSync(path.join(root, "src/instrumentation.ts"), "utf8");
  const err = fs.readFileSync(path.join(root, "src/app/error.tsx"), "utf8");
  const gerr = fs.readFileSync(path.join(root, "src/app/global-error.tsx"), "utf8");

  assert.match(scrub, /SENSITIVE_KEY_PATTERN/);
  assert.match(scrub, /\[Filtered\]/);
  assert.match(inst, /if \(!dsn\) return;/);
  assert.match(inst, /beforeSend:\s*\(event\)\s*=>\s*scrubSentryEvent\(event\)/);
  assert.match(inst, /scrubSentryEvent/);
  assert.match(err, /Sentry\.captureException/);
  assert.match(gerr, /Sentry\.captureException/);
});

test("LiveDonationToast fetches real paid donations API and hides on footer intersection", () => {
  const api = fs.readFileSync(path.join(root, "src/app/api/donations/recent-public/route.ts"), "utf8");
  const toast = fs.readFileSync(path.join(root, "src/components/LiveDonationToast.tsx"), "utf8");

  assert.match(api, /eq\(donations\.status, "paid"\)/);
  assert.doesNotMatch(toast, /Pooja Gowda|Rajesh & Sunita/);
  assert.match(toast, /\/api\/donations\/recent-public/);
  assert.match(toast, /IntersectionObserver/);
});
