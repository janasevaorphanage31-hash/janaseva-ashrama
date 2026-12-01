import { and, asc, count, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  campaigns,
  documents,
  donationLines,
  donations,
  impactItems,
  impactMetrics,
  impactMissions,
  mediaAssets,
  missionContributions,
  todayUpdates,
  volunteerApplications,
  contentEntries,
} from "@/db/schema";
import {
  CAMPAIGN_SEED,
  DEFAULT_ITEMS,
  DOCS_SEED,
  METRIC_SEED,
  TODAY_SEED,
  type ImpactItem,
} from "./seed-data";
import { DEFAULT_SITE_CONTENT, upgradeMediaGalleryList, upgradeMediaUrl } from "./site-content";

let seeding: Promise<void> | null = null;
let isSeeded = false;
let seedCooldownUntil = 0;

/** Idempotent first-run seed so the site has structure before the admin adds real content. */
export function ensureSeed(): Promise<void> {
  if (isSeeded) return Promise.resolve();
  if (Date.now() < seedCooldownUntil) return Promise.resolve();
  if (!seeding) {
    seeding = (async () => {
      try {
        const [{ t: itemCount }] = await db.select({ t: count() }).from(impactItems);
        if (itemCount === 0 || process.env.ALLOW_DEMO_SEED === "true") {
          await db
            .insert(impactItems)
            .values(DEFAULT_ITEMS.map((item) => ({ ...item, active: true, financeApproval: "approved" })))
            .onConflictDoNothing();
        }

        if (process.env.ALLOW_DEMO_SEED === "true") {
          const [{ t }] = await db.select({ t: count() }).from(todayUpdates);
          if (t === 0) {
            await db
              .insert(todayUpdates)
              .values(TODAY_SEED.map((u) => ({ ...u, isSample: false })));
          }
          const [{ c }] = await db.select({ c: count() }).from(campaigns);
          if (c === 0) {
            await db
              .insert(campaigns)
              .values({ ...CAMPAIGN_SEED, status: "approved", isSample: false })
              .onConflictDoNothing();
          }
        }
        const [{ d }] = await db.select({ d: count() }).from(documents);
        if (d === 0) await db.insert(documents).values(DOCS_SEED);
        const [{ m }] = await db.select({ m: count() }).from(impactMetrics);
        if (m === 0) await db.insert(impactMetrics).values(METRIC_SEED).onConflictDoNothing();
        const [{ cnt }] = await db
          .select({ cnt: count() })
          .from(contentEntries)
          .where(eq(contentEntries.slug, "global-site-content"));
        if (cnt === 0) {
          await db
            .insert(contentEntries)
            .values({
              type: "settings",
              slug: "global-site-content",
              title: "Global Website Settings and Copy",
              body: JSON.stringify(DEFAULT_SITE_CONTENT),
              status: "published",
            })
            .onConflictDoNothing();
        }
        isSeeded = true;
      } catch (e) {
        console.error("ensureSeed skipped (cooldown 60s):", e);
        seedCooldownUntil = Date.now() + 60_000;
      } finally {
        seeding = null;
      }
    })();
  }
  return seeding;
}

let cachedImpactItems: { data: ImpactItem[]; expiresAt: number } | null = null;
let dbOutageUntil = 0;

export function invalidateImpactItemsCache(): void {
  cachedImpactItems = null;
}

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  if (Date.now() < dbOutageUntil) return fallback;
  try {
    if (!isSeeded) await ensureSeed();
    return await fn();
  } catch (e: any) {
    const msg = String(e?.message || e || "");
    if (msg.includes("quota") || msg.includes("timeout") || msg.includes("ECONNREFUSED")) {
      dbOutageUntil = Date.now() + 60_000;
    }
    console.error("content query failed", e);
    return fallback;
  }
}

export const getImpactItems = async (): Promise<ImpactItem[]> => {
  const now = Date.now();
  if (cachedImpactItems && cachedImpactItems.expiresAt > now) {
    return cachedImpactItems.data;
  }
  const items = await safe(
    async () => {
      const rows = await db
        .select()
        .from(impactItems)
        .where(
          and(
            eq(impactItems.active, true),
            process.env.ALLOW_DEMO_SEED === "true"
              ? sql`true`
              : eq(impactItems.financeApproval, "approved"),
          ),
        )
        .orderBy(asc(impactItems.sortOrder));

      if (!rows || rows.length === 0) {
        return DEFAULT_ITEMS;
      }

      return rows.map((i) => ({
        slug: i.slug,
        name: i.name,
        description: i.description,
        unitPrice: i.unitPrice,
        icon: i.icon,
        sortOrder: i.sortOrder,
        category: i.category,
        unitLabel: i.unitLabel,
        imageUrl: upgradeMediaUrl(i.imageUrl, "/media/real-warm-milk-mugs.jpg"),
        featured: i.featured,
        todayNeed: i.todayNeed,
        futureFlag: i.futureFlag,
        accountingMeaning: i.accountingMeaning,
        operationalMeaning: i.operationalMeaning,
        financeApproval: i.financeApproval,
        gallery: upgradeMediaGalleryList(i.gallery, upgradeMediaUrl(i.imageUrl, "/media/real-warm-milk-mugs.jpg")),
        schemes: i.schemes,
      }));
    },
    DEFAULT_ITEMS,
  );
  cachedImpactItems = { data: items, expiresAt: now + 30_000 };
  return items;
};

export const getImpactItem = (slug: string): Promise<ImpactItem | null> =>
  safe(
    async () => {
      const [i] = await db
        .select()
        .from(impactItems)
        .where(
          and(
            eq(impactItems.slug, slug),
            eq(impactItems.active, true),
            process.env.ALLOW_DEMO_SEED === "true"
              ? sql`true`
              : eq(impactItems.financeApproval, "approved"),
          ),
        )
        .limit(1);
      if (!i) {
        return DEFAULT_ITEMS.find((item) => item.slug === slug) ?? null;
      }
      return {
        slug: i.slug,
        name: i.name,
        description: i.description,
        unitPrice: i.unitPrice,
        icon: i.icon,
        sortOrder: i.sortOrder,
        category: i.category,
        unitLabel: i.unitLabel,
        imageUrl: upgradeMediaUrl(i.imageUrl, "/media/real-warm-milk-mugs.jpg"),
        featured: i.featured,
        todayNeed: i.todayNeed,
        futureFlag: i.futureFlag,
        accountingMeaning: i.accountingMeaning,
        operationalMeaning: i.operationalMeaning,
        financeApproval: i.financeApproval,
        gallery: upgradeMediaGalleryList(i.gallery, upgradeMediaUrl(i.imageUrl, "/media/real-warm-milk-mugs.jpg")),
        schemes: i.schemes,
      };
    },
    DEFAULT_ITEMS.find((item) => item.slug === slug) ?? null,
  );

export const getTodayUpdates = () =>
  safe(
    async () => {
      const rows = await db
        .select()
        .from(todayUpdates)
        .where(and(sql`lower(${todayUpdates.status}) = 'published'`, eq(todayUpdates.isSample, false)))
        .orderBy(desc(todayUpdates.publishedAt))
        .limit(12);

      if (rows.length > 0) return rows;

      return TODAY_SEED.map((u, i) => ({
        id: i + 1,
        title: u.title,
        body: u.body,
        category: u.category,
        imageUrl: upgradeMediaUrl(u.imageUrl, "/media/real-warm-milk-mugs.jpg"),
        isSample: false,
        status: "published",
        publishedAt: new Date(),
      }));
    },
    TODAY_SEED.map((u, i) => ({
      id: i + 1,
      title: u.title,
      body: u.body,
      category: u.category,
      imageUrl: upgradeMediaUrl(u.imageUrl, "/media/real-warm-milk-mugs.jpg"),
      isSample: false,
      status: "published",
      publishedAt: new Date(),
    })),
  );

export const getDocuments = () =>
  safe(
    async () => {
      const rows = await db.select().from(documents).where(eq(documents.status, "published")).orderBy(asc(documents.sortOrder));
      if (rows.length > 0) return rows;
      return DOCS_SEED.map((d, i) => ({ id: i + 1, ...d }));
    },
    DOCS_SEED.map((d, i) => ({ id: i + 1, ...d })),
  );

export const getMetrics = () =>
  safe(() => db.select().from(impactMetrics).where(eq(impactMetrics.published, true)).orderBy(asc(impactMetrics.sortOrder)), []);

/** Only counts payments verified by the server (never demo-mode ones). */
export const getVerifiedPlatformTotals = () =>
  safe(
    async () => {
      const [t] = await db
        .select({ total: sql<number>`coalesce(sum(${donations.amount}),0)::int`, n: count() })
        .from(donations)
        .where(eq(donations.status, "paid"));
      return { total: t.total, donations: t.n };
    },
    { total: 0, donations: 0 },
  );

async function campaignStats(campaignId: number) {
  const [t] = await db
    .select({ raised: sql<number>`coalesce(sum(${donations.amount}),0)::int`, supporters: count() })
    .from(donations)
    .where(and(eq(donations.campaignId, campaignId), eq(donations.status, "paid")));
  const units = await db
    .select({ label: donationLines.label, qty: sql<number>`sum(${donationLines.qty})::int` })
    .from(donationLines)
    .innerJoin(donations, eq(donations.id, donationLines.donationId))
    .where(and(eq(donations.campaignId, campaignId), eq(donations.status, "paid"), sql`${donationLines.itemSlug} is not null`))
    .groupBy(donationLines.label);
  return { raised: t.raised, supporters: t.supporters, units };
}

export const getApprovedCampaigns = () =>
  safe(async () => {
    const rows = await db
      .select()
      .from(campaigns)
      .where(and(eq(campaigns.status, "approved"), eq(campaigns.isSample, false), sql`(${campaigns.endDate} is null or ${campaigns.endDate} >= now())`))
      .orderBy(desc(campaigns.createdAt), desc(campaigns.id))
      .limit(24);

    if (rows.length === 0) return [];
    const campaignIds = rows.map((c) => c.id);

    // Batch query 1: Campaign donation totals (eliminates N+1)
    const totals = await db
      .select({
        campaignId: donations.campaignId,
        raised: sql<number>`coalesce(sum(${donations.amount}),0)::int`,
        supporters: count(),
      })
      .from(donations)
      .where(and(inArray(donations.campaignId, campaignIds), eq(donations.status, "paid")))
      .groupBy(donations.campaignId);

    // Batch query 2: Campaign donation units (eliminates N+1)
    const units = await db
      .select({
        campaignId: donations.campaignId,
        label: donationLines.label,
        qty: sql<number>`sum(${donationLines.qty})::int`,
      })
      .from(donationLines)
      .innerJoin(donations, eq(donations.id, donationLines.donationId))
      .where(
        and(
          inArray(donations.campaignId, campaignIds),
          eq(donations.status, "paid"),
          sql`${donationLines.itemSlug} is not null`,
        ),
      )
      .groupBy(donations.campaignId, donationLines.label);

    const totalsMap = new Map(totals.map((t) => [t.campaignId, t]));
    const unitsMap = new Map<number, { label: string; qty: number }[]>();
    for (const u of units) {
      if (!u.campaignId) continue;
      const arr = unitsMap.get(u.campaignId) || [];
      arr.push({ label: u.label, qty: u.qty });
      unitsMap.set(u.campaignId, arr);
    }

    return rows.map((c) => {
      const t = totalsMap.get(c.id);
      return {
        ...c,
        coverImage: upgradeMediaUrl(c.coverImage, "/media/hero-star-hearts.jpg"),
        raised: t?.raised || 0,
        supporters: t?.supporters || 0,
        units: unitsMap.get(c.id) || [],
      };
    });
  }, []);

export const getCampaign = (slug: string) =>
  safe(async () => {
    const [c] = await db.select().from(campaigns).where(and(eq(campaigns.slug, slug), eq(campaigns.status, "approved"), eq(campaigns.isSample, false), sql`(${campaigns.endDate} is null or ${campaigns.endDate} >= now())`)).limit(1);
    if (!c) return null;
    return {
      ...c,
      coverImage: upgradeMediaUrl(c.coverImage, "/media/hero-star-hearts.jpg"),
      ...(await campaignStats(c.id)),
    };
  }, null);

export const getMissions = () =>
  safe(async () => {
    const rows = await db
      .select()
      .from(impactMissions)
      .where(eq(impactMissions.status, "ACTIVE"))
      .orderBy(desc(impactMissions.createdAt), desc(impactMissions.id));

    if (rows.length === 0) return [];
    const missionIds = rows.map((m) => m.id);

    // Batch query: aggregated raised and supporters for all missions (eliminates N+1)
    const stats = await db
      .select({
        missionId: missionContributions.missionId,
        raised: sql<number>`coalesce(sum(${missionContributions.allocatedAmount}),0)::int`,
        supporters: count(),
      })
      .from(missionContributions)
      .innerJoin(donations, eq(donations.id, missionContributions.donationId))
      .where(and(inArray(missionContributions.missionId, missionIds), eq(donations.status, "paid")))
      .groupBy(missionContributions.missionId);

    const statsMap = new Map(stats.map((s) => [s.missionId, s]));
    return rows.map((m) => {
      const s = statsMap.get(m.id);
      return { ...m, raised: s?.raised || 0, supporters: s?.supporters || 0 };
    });
  }, []);

export const getImpactWall = () =>
  safe(async () => {
    const [sum] = await db
      .select({ total: sql<number>`coalesce(sum(${donations.amount}),0)::int`, donations: count() })
      .from(donations)
      .where(eq(donations.status, "paid"));
    const [todaySum] = await db
      .select({ total: sql<number>`coalesce(sum(${donations.amount}),0)::int`, donations: count() })
      .from(donations)
      .where(and(eq(donations.status, "paid"), sql`${donations.paidAt} >= date_trunc('day', now())`));
    const [campaignCount] = await db
      .select({ n: count() })
      .from(campaigns)
      .where(eq(campaigns.status, "approved"));
    const [volunteerCount] = await db
      .select({ n: count() })
      .from(volunteerApplications)
      .where(sql`${volunteerApplications.status} in ('APPROVED','COMPLETED')`);

    const recentDonations = await db
      .select({
        id: donations.id,
        amount: donations.amount,
        donorName: donations.donorName,
        anonymous: donations.anonymous,
        paidAt: donations.paidAt,
      })
      .from(donations)
      .where(eq(donations.status, "paid"))
      .orderBy(desc(donations.paidAt), desc(donations.id))
      .limit(12);

    const latestSupporters = recentDonations.map((d) => ({
      id: d.id,
      displayName: d.anonymous ? "Kind Supporter" : d.donorName.trim(),
      amount: d.amount,
      paidAt: d.paidAt,
    }));

    return {
      totalAmount: sum.total,
      donationCount: sum.donations,
      todayAmount: todaySum.total,
      todayDonations: todaySum.donations,
      campaignCount: campaignCount.n,
      volunteerCount: volunteerCount.n,
      latestSupporters,
      metrics: await db.select().from(impactMetrics).where(eq(impactMetrics.published, true)).orderBy(asc(impactMetrics.sortOrder)),
    };
  }, { totalAmount: 0, donationCount: 0, todayAmount: 0, todayDonations: 0, campaignCount: 0, volunteerCount: 0, latestSupporters: [], metrics: [] });

export const getApprovedMedia = () =>
  safe(
    async () => {
      const rows = await db
        .select()
        .from(mediaAssets)
        .where(eq(mediaAssets.status, "PUBLISHED"))
        .orderBy(desc(mediaAssets.createdAt))
        .limit(60);
      return rows.map((m) => ({
        ...m,
        originalUrl: upgradeMediaUrl(m.originalUrl),
        publicUrl: upgradeMediaUrl(m.publicUrl),
        posterUrl: upgradeMediaUrl(m.posterUrl, "/media/poster-desktop.webp"),
      }));
    },
    [],
  );

