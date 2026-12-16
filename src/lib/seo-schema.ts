import { SITE } from "@/lib/site";
import type { WishVideoItem } from "@/lib/site-content";

export const OFFER_VALID_FROM = "2026-01-01";
export const OFFER_PRICE_VALID_UNTIL = "2027-12-31";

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

export function formatSeoTitle(rawTitle: string, maxLen = 62): string {
  const clean = rawTitle.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  return truncateSeoText(clean, maxLen);
}

export function formatSeoDescription(rawDescription: string, maxLen = 158): string {
  const clean = rawDescription.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const trimmed = truncateSeoText(clean, maxLen - 1);
  return trimmed.endsWith(".") ? trimmed : `${trimmed}.`;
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
