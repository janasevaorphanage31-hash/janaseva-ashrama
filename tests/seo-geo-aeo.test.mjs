import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

function readFile(relPath) {
  return fs.readFileSync(path.join(root, relPath), "utf8");
}

test("layout uses %s title template so page titles never double the brand suffix", () => {
  const layout = readFile("src/app/layout.tsx");
  assert.match(layout, /template:\s*"%s"/);
  assert.doesNotMatch(layout, /template:\s*"%s\s*·\s*Janaseva Ashrama Bangalore"/);
});

test("primary money pages /donate and /give render a semantic H1 heading and FAQPage schema", () => {
  for (const page of ["src/app/donate/page.tsx", "src/app/give/page.tsx"]) {
    const content = readFile(page);
    assert.match(content, /<h1\b/);
    assert.match(content, /"@type":\s*"FAQPage"/);
  }
});

test("birthday pages include VideoObject schema helper and celebrate-birthday Offers include validFrom & priceValidUntil", () => {
  const bday = readFile("src/app/celebrate-birthday/page.tsx");
  const special = readFile("src/app/celebrate-special-day/page.tsx");
  const seoSchema = readFile("src/lib/seo-schema.ts");
  assert.match(seoSchema, /"@type":\s*"VideoObject"/);
  assert.match(bday, /buildWishVideoObjectsJsonLd/);
  assert.match(special, /buildWishVideoObjectsJsonLd/);
  assert.match(bday, /validFrom:\s*OFFER_VALID_FROM/);
  assert.match(bday, /priceValidUntil:\s*OFFER_PRICE_VALID_UNTIL/);
});

test("impact item Offer schema includes validFrom and title/desc formatters", () => {
  const impactPage = readFile("src/app/impact/[slug]/page.tsx");
  assert.match(impactPage, /validFrom:\s*OFFER_VALID_FROM/);
  assert.match(impactPage, /priceValidUntil:\s*OFFER_PRICE_VALID_UNTIL/);
  assert.match(impactPage, /formatItemSeoTitle/);
  assert.match(impactPage, /formatSeoDescription/);
});

test("robots.ts explicitly includes AI user-retrieval crawlers Claude-User and Perplexity-User", () => {
  const robots = readFile("src/app/robots.ts");
  assert.match(robots, /"Claude-User"/);
  assert.match(robots, /"Perplexity-User"/);
  assert.match(robots, /"OAI-SearchBot"/);
});

test("GEO / AI discovery artifacts reflect 2026-12-24 update, verified helpline, real YouTube handle, and brochures", () => {
  const llms = readFile("public/llms.txt");
  const llmsFull = readFile("public/llms-full.txt");
  const aiTxt = readFile("public/.well-known/ai.txt");
  const faqJson = readFile("public/ai/faq.json");
  const summaryJson = readFile("public/ai/summary.json");
  assert.match(llms, /Last Updated:\s*2026-12-31/);
  assert.match(llms, /\[Home — Janaseva Ashrama\]\(https:\/\/www\.janasevaashrama\.org\/\)/);
  assert.match(llms, /@JanasevaAshramaNGO/);
  assert.match(llms, /99803 59595/);
  assert.doesNotMatch(llmsFull, /04:00 AM\s*–\s*04:30 PM/);
  assert.doesNotMatch(llmsFull, /youtube\.com\/@janasevaashrama/);
  assert.match(aiTxt, /janasevaorphanage31@gmail\.com/);
  assert.match(faqJson, /"lastUpdated":\s*"2026-12-24"/);
  assert.match(summaryJson, /Janaseva-Ashrama-Complete-Donor-Brochure-2026\.pdf/);
  const serviceJson = readFile("public/ai/service.json");
  assert.match(serviceJson, /"annadana-meals"/);
  assert.match(serviceJson, /"AABTJ7431MF20231"/);
  const feedRoute = readFile("src/app/feed.xml/route.ts");
  assert.match(feedRoute, /application\/rss\+xml/);
  const aboutPage = readFile("src/app/about/page.tsx");
  assert.match(aboutPage, /"@type":\s*"AboutPage"/);
});

test("entity consistency, schema hygiene, permanent redirects, IndexNow wiring, and noindex gates hold", () => {
  const site = readFile("src/lib/site.ts");
  const layout = readFile("src/app/layout.tsx");
  const capsule = readFile("src/components/sxo/AioAnswerCapsule.tsx");
  const donateComp = readFile("src/components/MetaAdsDonateComponent.tsx");
  const donatePage = readFile("src/app/donate/page.tsx");
  const givePage = readFile("src/app/give/page.tsx");
  const blogPage = readFile("src/app/blog/page.tsx");
  const privacyPage = readFile("src/app/privacy/page.tsx");
  const termsPage = readFile("src/app/terms/page.tsx");
  const sitemap = readFile("src/app/sitemap.ts");
  const guide = readFile("src/app/stories/sponsor-meals-orphanage-bangalore-guide/page.tsx");
  const locs = readFile("src/lib/locations-data.ts");
  const form = readFile("src/components/OfficialPrintableSupporterForm.tsx");
  const gallery = readFile("src/components/sections/RealBoysGallerySection.tsx");
  const indexNowHelper = readFile("src/lib/indexnow.ts");
  const campusPage = readFile("src/app/campus/page.tsx");

  assert.match(site, /youtubeUrl:\s*"https:\/\/www\.youtube\.com\/@JanasevaAshramaNGO"/);
  assert.match(layout, /sameAs:\s*SITE\.verifiedSocialSameAs/);
  assert.match(layout, /<link rel="author" href="\/about\/sunita-bai"/);
  assert.match(capsule, /className="speakable-summary/);
  assert.doesNotMatch(donateComp, /Est\.\s*2000|since 2000/i);
  assert.doesNotMatch(donatePage, /"@type":\s*"FinancialService"/);
  assert.match(donatePage, /DONOR_BROCHURES/);
  assert.match(givePage, /Micro-Seva/);
  assert.match(blogPage, /openGraph[\s\S]*?images:/);
  assert.match(privacyPage, /permanentRedirect\("\/privacy-policy"\)/);
  assert.match(termsPage, /permanentRedirect\("\/terms-and-conditions"\)/);
  assert.doesNotMatch(sitemap, /\/ngo-network|\/team-impact|\/creators/);
  assert.doesNotMatch(guide, /morning breakfast for all 25 resident boys costs ₹1,000/);
  assert.doesNotMatch(locs, /janasevaorphanage\.org\/donate/);
  assert.doesNotMatch(form, /janasevaorphanage@gmail\.com/);
  assert.doesNotMatch(gallery, /Samruddhi/);
  assert.match(indexNowHelper, /8f4e2a91c3d74b6892e15a04f7c2b3d9/);
  assert.match(campusPage, /"LocalBusiness"/);
  assert.doesNotMatch(campusPage, /"@type":\s*"Place",\s*name:/);
});

test("published Section 80G, Corporate CSR guides, and IndexNow verification file are wired cleanly", () => {
  const storyPage = readFile("src/app/stories/section-80g-tax-rules-charity-donations-india/page.tsx");
  const csrPage = readFile("src/app/stories/corporate-csr-partnerships-bangalore-ngos/page.tsx");
  const sitemap = readFile("src/app/sitemap.ts");
  const blogPage = readFile("src/app/blog/page.tsx");
  const storiesPage = readFile("src/app/stories/page.tsx");
  const indexNowKey = readFile("public/8f4e2a91c3d74b6892e15a04f7c2b3d9.txt");

  assert.match(indexNowKey.trim(), /^8f4e2a91c3d74b6892e15a04f7c2b3d9$/);
  assert.match(storyPage, /"@type":\s*"BlogPosting"/);
  assert.match(csrPage, /"@type":\s*"BlogPosting"/);
  assert.match(csrPage, /"@type":\s*"FAQPage"/);
  assert.match(sitemap, /\/stories\/section-80g-tax-rules-charity-donations-india/);
  assert.match(sitemap, /\/stories\/corporate-csr-partnerships-bangalore-ngos/);
  assert.match(blogPage, /\/stories\/corporate-csr-partnerships-bangalore-ngos/);
  assert.match(storiesPage, /\/stories\/corporate-csr-partnerships-bangalore-ngos/);

  for (const imgName of [
    "section-80g-charity-tax-deduction-india.webp",
    "section-80g-old-vs-new-tax-regime.avif",
    "section-80g-2000-cash-limit-upi.avif",
    "form-10ac-10bd-10be-certificate.avif",
    "80g-tax-savings-meal-calculation.avif",
    "verify-80g-jj-act-ngo-bangalore.avif",
  ]) {
    assert.ok(
      fs.existsSync(path.join(root, "public/media/stories/section-80g", imgName)),
      `Missing public article image: ${imgName}`
    );
  }

  for (const csrImg of [
    "corporate-csr-partnerships-bangalore-ngos.webp",
    "section-135-csr-threshold-calculator.avif",
    "mca-form-csr1-compliance-pack.avif",
    "schedule-vii-nutrition-education-csr.avif",
    "jj-act-facility-due-diligence.avif",
    "form-csr2-utilization-reporting.avif",
  ]) {
    assert.ok(
      fs.existsSync(path.join(root, "public/media/stories/corporate-csr", csrImg)),
      `Missing public CSR article image: ${csrImg}`
    );
  }
});
