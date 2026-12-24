import { SITE } from "@/lib/site";
import type { WishVideoItem } from "@/lib/site-content";

export const OFFER_VALID_FROM = "2026-01-01";
export const OFFER_PRICE_VALID_UNTIL = "2027-12-31";
export const SITE_LAST_UPDATED_DATE = "2026-12-24";
export const SITE_LAST_UPDATED_ISO = "2026-12-24T16:00:00+05:30";

export interface BrochureDocumentMeta {
  title: string;
  description: string;
  url: string;
  badge: string;
  audience: string;
}

export const DONOR_BROCHURES: BrochureDocumentMeta[] = [
  {
    title: "Complete Donor Brochure 2026 (All Programs & 80G)",
    description: "Official 2026 overview covering all meal, education, birthday, CSR & 80G verification details for Janaseva Ashrama, Bengaluru.",
    url: "/brochures/Janaseva-Ashrama-Complete-Donor-Brochure-2026.pdf",
    badge: "Complete Dossier",
    audience: "Families & General Donors",
  },
  {
    title: "Birthday & Special Day Celebration Brochure",
    description: "Packages from ₹700 WhatsApp video blessing to ₹7,501 24-hour Birthday Annadana with visiting timings.",
    url: "/brochures/Janaseva-Birthday-Celebration-Brochure.pdf",
    badge: "₹700 – ₹7,501",
    audience: "Birthdays & Anniversaries",
  },
  {
    title: "Annadana Food Sponsorship Brochure",
    description: "Daily meal sponsorship menu for 25 resident boys from ₹101 single meal and ₹1,500 breakfast to ₹4,500 full-day Annadana.",
    url: "/brochures/Janaseva-Annadana-Food-Sponsorship-Brochure.pdf",
    badge: "₹101 – ₹4,500",
    audience: "Daily Meals & Annadana",
  },
  {
    title: "Education, Clothing & Care Brochure",
    description: "Support school uniforms, Vidya kits, evening tutoring, and annual residential care tiers for 25 boys.",
    url: "/brochures/Janaseva-Education-Clothing-Care-Brochure.pdf",
    badge: "Vidya & Care",
    audience: "Education & Child Care",
  },
  {
    title: "Corporate CSR & Section 80G Transparency Profile",
    description: "Statutory compliance dossier with Form 10AC 80G (AABTJ7431MF20231), MCA CSR-1 (CSR00078800), Section 12AA & JJ Act Form 28.",
    url: "/brochures/Janaseva-CSR-80G-Transparency-Profile.pdf",
    badge: "CSR-1 & 80G",
    audience: "Corporate CSR & Tax Filers",
  },
];

export function buildBrochureDigitalDocumentsJsonLd(pageUrl: string) {
  return DONOR_BROCHURES.map((doc, idx) => ({
    "@type": "DigitalDocument",
    "@id": `${pageUrl}#brochure-${idx + 1}`,
    name: doc.title,
    description: doc.description,
    url: toAbsoluteSiteUrl(doc.url),
    encodingFormat: "application/pdf",
    inLanguage: "en-IN",
    dateModified: SITE_LAST_UPDATED_DATE,
    publisher: { "@id": `${SITE.url}/#organization` },
  }));
}

export function toAbsoluteSiteUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return SITE.url;
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) {
    return pathOrUrl;
  }
  const normalizedPath = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE.url}${normalizedPath}`;
}

export function truncateSeoText(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, Math.max(0, maxLen - 1));
  const lastSpace = sliced.lastIndexOf(" ");
  const boundary = lastSpace > Math.floor(maxLen * 0.6) ? sliced.slice(0, lastSpace) : sliced;
  return boundary.replace(/[,:;.\-–—|·]+$/, "").trim();
}

function htmlEscapedLength(text: string): number {
  return text.replace(/&/g, "&amp;").length;
}

export function formatSeoTitle(rawTitle: string, maxLen = 58): string {
  let clean = rawTitle.replace(/\s+/g, " ").trim();
  if (htmlEscapedLength(clean) <= maxLen) return clean;
  // Reserve headroom for HTML-escaped '&' (&amp; adds 4 chars in raw HTML)
  const effectiveMax = Math.max(24, maxLen - (htmlEscapedLength(clean) - clean.length));
  clean = truncateSeoText(clean, effectiveMax);
  while (htmlEscapedLength(clean) > maxLen && clean.length > 20) {
    clean = truncateSeoText(clean.slice(0, clean.length - 1), clean.length - 1);
  }
  return clean;
}

export function formatItemSeoTitle(itemName: string, priceText: string, maxLen = 58): string {
  const full = `${itemName} (${priceText}) | Janaseva Ashrama`;
  if (htmlEscapedLength(full) <= maxLen) return full;
  const withShortBrand = `${itemName} (${priceText}) | Janaseva`;
  if (htmlEscapedLength(withShortBrand) <= maxLen) return withShortBrand;
  const suffix = ` (${priceText}) | Janaseva`;
  const cleanItem = itemName.replace(/\s+/g, " ").trim();
  const availForName = Math.max(12, maxLen - htmlEscapedLength(suffix) - (htmlEscapedLength(cleanItem) - cleanItem.length));
  const shortName = truncateSeoText(cleanItem, availForName);
  return `${shortName}${suffix}`;
}

export function formatSeoDescription(rawDescription: string, maxLen = 154): string {
  let clean = rawDescription.replace(/\s+/g, " ").trim();
  if (htmlEscapedLength(clean) <= maxLen) return clean;
  const ampOverhead = htmlEscapedLength(clean) - clean.length;
  const targetLen = Math.max(80, maxLen - ampOverhead - 1);
  let trimmed = truncateSeoText(clean, targetLen);
  trimmed = trimmed.endsWith(".") ? trimmed : `${trimmed}.`;
  while (htmlEscapedLength(trimmed) > maxLen && trimmed.length > 70) {
    trimmed = truncateSeoText(trimmed.slice(0, trimmed.length - 2), trimmed.length - 2);
    trimmed = trimmed.endsWith(".") ? trimmed : `${trimmed}.`;
  }
  return trimmed;
}

export function parseDeliveredDateToIso(deliveredDate?: string): string {
  if (!deliveredDate) return "2026-10-01T16:30:00+05:30";
  const match = deliveredDate.match(/(\d{1,2})\s+([A-Za-z]{3,9})\s+(\d{4})/);
  if (!match) return "2026-10-01T16:30:00+05:30";
  const months: Record<string, string> = {
    jan: "01",
    feb: "02",
    mar: "03",
    apr: "04",
    may: "05",
    jun: "06",
    jul: "07",
    aug: "08",
    sep: "09",
    oct: "10",
    nov: "11",
    dec: "12",
  };
  const day = match[1].padStart(2, "0");
  const monthKey = match[2].slice(0, 3).toLowerCase();
  const month = months[monthKey];
  const year = match[3];
  if (!month) return "2026-10-01T16:30:00+05:30";
  return `${year}-${month}-${day}T16:30:00+05:30`;
}

export function buildWishVideoObjectsJsonLd(
  wishVideos: WishVideoItem[] | undefined,
  pageUrl: string,
  pageId: string
) {
  if (!Array.isArray(wishVideos) || wishVideos.length === 0) return [];
  return wishVideos
    .filter((w) => w?.videoUrl)
    .map((w, idx) => ({
      "@type": "VideoObject",
      "@id": `${pageUrl}#wish-video-${w.id || idx + 1}`,
      name: `${w.celebrantName} — ${w.occasion} Blessing at Janaseva Ashrama`,
      description: `${w.packageTitle}: "${w.quote}" Sponsored by ${w.donorName} at Janaseva Ashrama, Bengaluru.`,
      thumbnailUrl: [toAbsoluteSiteUrl(w.thumbnailUrl || "/media/hero-star-hearts.jpg")],
      contentUrl: toAbsoluteSiteUrl(w.videoUrl),
      uploadDate: parseDeliveredDateToIso(w.deliveredDate),
      inLanguage: "en-IN",
      mainEntityOfPage: { "@id": pageId },
      publisher: { "@id": `${SITE.url}/#organization` },
    }));
}
