import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

test("flagship public images stay under 200 KB for fast LCP and SEOmator images-size pass", () => {
  const limits = [
    ["public/logo/janaseva-logo.png", 100 * 1024],
    ["public/media/real-study-mentorship.jpg", 200 * 1024],
    ["public/media/hero-star-hearts.jpg", 200 * 1024],
    ["public/og-image.jpg", 200 * 1024],
  ];
  for (const [rel, maxBytes] of limits) {
    const abs = path.resolve(rel);
    assert.ok(fs.existsSync(abs), `${rel} must exist`);
    const size = fs.statSync(abs).size;
    assert.ok(size < maxBytes, `${rel} (${size} bytes) must stay below ${maxBytes} bytes`);
  }
});

test("layout.tsx promotes 1200x630 og-image.jpg as primary OpenGraph and Twitter image", () => {
  const layout = fs.readFileSync(path.resolve("src/app/layout.tsx"), "utf8");
  const ogIdx = layout.indexOf("openGraph:");
  assert.ok(ogIdx > 0, "openGraph block must exist");
  const firstOgUrl = layout.slice(ogIdx).match(/url:\s*`\$\{SITE\.url\}\/([^`]+)`/);
  assert.equal(firstOgUrl?.[1], "og-image.jpg", "primary og:image must be 1200x630 og-image.jpg");
  assert.match(layout, /twitter:\s*\{[\s\S]*?og-image\.jpg/, "twitter card must use og-image.jpg");
});
