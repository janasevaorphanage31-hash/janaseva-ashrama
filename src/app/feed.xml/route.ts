import { SITE } from "@/lib/site";

export const revalidate = 3600; // 1 hour

interface FeedItem {
  title: string;
  link: string;
  description: string;
  pubDate: string;
  category: string;
}

const FEED_ITEMS: FeedItem[] = [
  {
    title: "Section 80G Tax Rules for Charity Donations in India (2026 Guide)",
    link: `${SITE.url}/stories/section-80g-tax-rules-charity-donations-india`,
    description:
      "Complete guide to claiming 50% Section 80G deductions in India: Form 10AC verification, ₹2,000 cash limit, UPI eligibility, and Form 10BE certificates.",
    pubDate: new Date("2026-12-20T10:00:00+05:30").toUTCString(),
    category: "Tax & 80G",
  },
  {
    title: "Corporate CSR Partnerships With Verified Bangalore NGOs",
    link: `${SITE.url}/stories/corporate-csr-partnerships-bangalore-ngos`,
    description:
      "Section 135 CSR compliance pack featuring MCA CSR-1 registration CSR00078800, JJ Act Form 28 KA18CH0242, Schedule VII alignment, and utilization reporting.",
    pubDate: new Date("2026-12-19T10:00:00+05:30").toUTCString(),
    category: "Corporate CSR",
  },
  {
    title: "How to Sponsor Meals at an Orphanage in Bangalore (2026 Guide)",
    link: `${SITE.url}/stories/sponsor-meals-orphanage-bangalore-guide`,
    description:
      "Transparent breakdown of Annadana meal sponsorships at Janaseva Ashrama, Bengaluru: breakfast ₹1,500, single meal ₹2,500, full-day 4-meal sponsorship ₹4,500.",
    pubDate: new Date("2026-12-15T10:00:00+05:30").toUTCString(),
    category: "Annadana",
  },
  {
    title: "Celebrate Birthdays, Anniversaries & Special Days With Purpose",
    link: `${SITE.url}/celebrate-birthday`,
    description:
      "Visit our Turahalli campus or sponsor online from ₹700 WhatsApp video blessings to ₹7,501 complete 24-hour Birthday Annadana with Form 10AC 80G receipt.",
    pubDate: new Date("2026-12-12T10:00:00+05:30").toUTCString(),
    category: "Celebrations",
  },
  {
    title: "About Janaseva Ashrama & Statutory Accreditations",
    link: `${SITE.url}/about`,
    description:
      "Registered residential children's home in Bengaluru (est. 2013) caring for 25 resident scholars with JJ Act Form 28 KA18CH0242, 80G, 12AA & CSR-1 approvals.",
    pubDate: new Date("2026-12-31T10:00:00+05:30").toUTCString(),
    category: "Transparency",
  },
];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const lastBuildDate = new Date("2026-12-31T12:00:00+05:30").toUTCString();

  const itemsXml = FEED_ITEMS.map(
    (item) => `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.link)}</link>
      <guid isPermaLink="true">${escapeXml(item.link)}</guid>
      <description>${escapeXml(item.description)}</description>
      <category>${escapeXml(item.category)}</category>
      <pubDate>${item.pubDate}</pubDate>
    </item>`
  ).join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Janaseva Ashrama — Updates, Stories &amp; Guides</title>
    <link>${SITE.url}</link>
    <description>Official updates, Annadana guides, Section 80G resources, and daily life stories from Janaseva Ashrama, Bengaluru.</description>
    <language>en-IN</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${SITE.url}/feed.xml" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
