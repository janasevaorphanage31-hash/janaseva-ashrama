import { test, expect } from "@playwright/test";

test("home page loads cleanly with zero console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  const res = await page.goto("/");
  expect(res?.status()).toBe(200);
  await expect(page.locator("h1").first()).toBeVisible();
  expect(errors).toEqual([]);
});

test("core SEO/GEO/AEO discovery endpoints respond 200", async ({ request }) => {
  for (const path of ["/about", "/feed.xml", "/llms.txt", "/ai/service.json", "/robots.txt", "/sitemap.xml"]) {
    const res = await request.get(path);
    expect(res.status(), `${path} status`).toBe(200);
  }
  const llms = await (await request.get("/llms.txt")).text();
  expect(llms).toContain("[Home — Janaseva Ashrama](https://www.janasevaashrama.org/)");
});

test("donation & birthday routes render with zero overflow", async ({ page }) => {
  for (const route of ["/donate", "/give", "/celebrate-birthday", "/transparency"]) {
    const res = await page.goto(route);
    expect(res?.status(), route).toBe(200);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
    );
    expect(overflow, `${route} horizontal overflow`).toBe(false);
  }
});

test("recent-public donations endpoint never leaks PII", async ({ request }) => {
  const res = await request.get("/api/donations/recent-public");
  expect(res.status()).toBe(200);
  const body = await res.json();
  expect(Array.isArray(body.donations)).toBe(true);
  const serialized = JSON.stringify(body);
  expect(serialized).not.toMatch(/email|phone|pan|receiptNo/i);
});
