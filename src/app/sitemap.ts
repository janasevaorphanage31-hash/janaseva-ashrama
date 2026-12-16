import type { MetadataRoute } from "next";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { campaigns } from "@/db/schema";
import { SITE } from "@/lib/site";
import { BANGALORE_LOCALITIES } from "@/lib/locations-data";
import { DEFAULT_ITEMS } from "@/lib/seed-data";

export const revalidate = 86400; // 24 hours

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE.url; // "https://www.janasevaashrama.org"
  const stableLastModified = new Date("2026-12-12T12:30:00+05:30");

  const staticRoutes = [
    { path: "", priority: 1.0, changeFrequency: "daily" as const },
    { path: "/donate", priority: 1.0, changeFrequency: "daily" as const },
    { path: "/give", priority: 1.0, changeFrequency: "daily" as const },
    { path: "/supporter-form", priority: 0.95, changeFrequency: "daily" as const },
    { path: "/celebrate-birthday", priority: 0.95, changeFrequency: "daily" as const },
    { path: "/celebrate-special-day", priority: 0.9, changeFrequency: "daily" as const },
    { path: "/orphanage-bangalore", priority: 0.95, changeFrequency: "weekly" as const },
    { path: "/impact", priority: 0.95, changeFrequency: "daily" as const },
    { path: "/stories/sponsor-meals-orphanage-bangalore-guide", priority: 0.95, changeFrequency: "weekly" as const },
    { path: "/stories/section-80g-tax-rules-charity-donations-india", priority: 0.95, changeFrequency: "weekly" as const },
    { path: "/stories/corporate-csr-partnerships-bangalore-ngos", priority: 0.95, changeFrequency: "weekly" as const },
    { path: "/story", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/stories", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/today", priority: 0.9, changeFrequency: "daily" as const },
    { path: "/blog", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/about/sunita-bai", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/impact-wall", priority: 0.85, changeFrequency: "daily" as const },
    { path: "/make-a-day-matter", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/campaigns", priority: 0.85, changeFrequency: "daily" as const },
    { path: "/transparency", priority: 0.85, changeFrequency: "monthly" as const },
    { path: "/gift-impact", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/missions", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/get-involved", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/janaseva-crew", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/skill-giving", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/corporate", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/team-impact", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/creators", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/ngo-network", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/campus", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/company-impact", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/future", priority: 0.75, changeFrequency: "monthly" as const },
    { path: "/recurring-giving", priority: 0.75, changeFrequency: "monthly" as const },
    { path: "/partners", priority: 0.75, changeFrequency: "monthly" as const },
    { path: "/contact", priority: 0.75, changeFrequency: "monthly" as const },
    { path: "/terms-and-conditions", priority: 0.5, changeFrequency: "monthly" as const },
    { path: "/privacy-policy", priority: 0.5, changeFrequency: "monthly" as const },
    { path: "/refund-policy", priority: 0.5, changeFrequency: "monthly" as const },
  ];

  // Static catalog & local SEO routes must NEVER be dropped if DB is unavailable
  const impactRoutes: MetadataRoute.Sitemap = DEFAULT_ITEMS.map((item) => ({
    url: `${baseUrl}/impact/${item.slug}`,
    lastModified: stableLastModified,
    changeFrequency: "daily" as const,
    priority: 0.9,
  }));

  const localityRoutes: MetadataRoute.Sitemap = BANGALORE_LOCALITIES.map((loc) => ({
    url: `${baseUrl}/orphanage-bangalore/${loc.slug}`,
    lastModified: stableLastModified,
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  let campaignRoutes: MetadataRoute.Sitemap = [];
  try {
    const activeCampaigns = await db
      .select({ slug: campaigns.slug, updatedAt: campaigns.updatedAt })
      .from(campaigns)
      .where(
        and(
          eq(campaigns.status, "approved"),
          sql`(${campaigns.endDate} is null or ${campaigns.endDate} >= now())`
        )
      )
      .limit(100);

    campaignRoutes = activeCampaigns.map((c) => ({
      url: `${baseUrl}/campaigns/${c.slug}`,
      lastModified: c.updatedAt || stableLastModified,
      changeFrequency: "daily" as const,
      priority: 0.8,
    }));
  } catch (err) {
    console.error("Error fetching campaign routes for sitemap (continuing with static routes):", err);
  }

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((r) => ({
    url: `${baseUrl}${r.path}`,
    lastModified: stableLastModified,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));

  return [...staticEntries, ...impactRoutes, ...localityRoutes, ...campaignRoutes];
}
