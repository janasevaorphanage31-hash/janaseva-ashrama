import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

test("next.config.ts hides X-Powered-By and sets safe COOP header", () => {
  const cfg = fs.readFileSync(path.resolve("next.config.ts"), "utf8");
  assert.match(cfg, /poweredByHeader:\s*false/);
  assert.match(cfg, /Cross-Origin-Opener-Policy/);
  assert.match(cfg, /same-origin-allow-popups/);
});

test("PublicSiteChrome provides skip-to-content link targeting #main-content", () => {
  const src = fs.readFileSync(path.resolve("src/components/PublicSiteChrome.tsx"), "utf8");
  assert.match(src, /href="#main-content"/);
  assert.match(src, /id="main-content"/);
});

test("TrackingScripts is rendered inside <body> (not <head>) to satisfy HTML5 noscript rules", () => {
  const layout = fs.readFileSync(path.resolve("src/app/layout.tsx"), "utf8");
  const headEnd = layout.indexOf("</head>");
  const bodyStart = layout.indexOf("<body");
  const trackingIdx = layout.indexOf("<TrackingScripts");
  assert.ok(headEnd > 0 && bodyStart > headEnd && trackingIdx > bodyStart, "<TrackingScripts> must render inside <body>");
});

test("HomeSectionsHub avoids duplicate section anchor IDs already declared in child components", () => {
  const hub = fs.readFileSync(path.resolve("src/components/HomeSectionsHub.tsx"), "utf8");
  for (const id of ["official-tiers", "celebrate", "today", "boys-gallery", "ashrama-life", "documentary", "volunteer", "transparency", "trust", "faq"]) {
    assert.doesNotMatch(hub, new RegExp(`id="${id}"`), `HomeSectionsHub must not duplicate id="${id}"`);
  }
});

test("CommunityV2Section volunteer form binds labels via htmlFor/id and autocomplete", () => {
  const src = fs.readFileSync(path.resolve("src/components/sections/CommunityV2Section.tsx"), "utf8");
  for (const id of ["volunteer-name", "volunteer-phone", "volunteer-email", "volunteer-city", "volunteer-handle", "volunteer-slot", "volunteer-message"]) {
    assert.match(src, new RegExp(`htmlFor="${id}"`));
    assert.match(src, new RegExp(`id="${id}"`));
  }
  assert.match(src, /autoComplete="tel"/);
  assert.match(src, /autoComplete="email"/);
});

test("public/AGENTS.md and public/index.md exist for AI agent discovery", () => {
  assert.ok(fs.existsSync(path.resolve("public/AGENTS.md")));
  assert.ok(fs.existsSync(path.resolve("public/index.md")));
});
