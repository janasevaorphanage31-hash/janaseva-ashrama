import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

test("public ISR revalidate intervals stay >= 3600s to protect Neon Free Tier (100 CU-hrs/mo)", () => {
  for (const rel of ["src/app/layout.tsx", "src/app/page.tsx"]) {
    const src = fs.readFileSync(path.resolve(rel), "utf8");
    const m = src.match(/export const revalidate\s*=\s*(\d+)/);
    assert.ok(m, `${rel} must define export const revalidate`);
    assert.ok(Number(m[1]) >= 3600, `${rel} revalidate (${m[1]}s) should be >= 3600s`);
  }
});

test("public read API endpoints edge-cache aggressively to minimize Neon DB wakeups", () => {
  const recentSrc = fs.readFileSync(path.resolve("src/app/api/donations/recent-public/route.ts"), "utf8");
  const recentMatch = recentSrc.match(/s-maxage=(\d+)/);
  assert.ok(recentMatch && Number(recentMatch[1]) >= 1800, "recent-public should cache >= 1800s");
  assert.match(recentSrc, /catch[\s\S]*s-maxage=300/, "recent-public error fallback should cache briefly to avoid hammering suspended DB");

  const celebSrc = fs.readFileSync(path.resolve("src/app/api/celebrations/route.ts"), "utf8");
  const celebMatch = celebSrc.match(/s-maxage=(\d+)/);
  assert.ok(celebMatch && Number(celebMatch[1]) >= 600, "celebrations GET should cache >= 600s");
});
