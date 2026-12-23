import { NextResponse } from "next/server";
import { count, desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { analyticsEvents, donations } from "@/db/schema";
import { requireAdminApi } from "@/lib/admin-auth";
import { getMarketingConfig } from "@/lib/marketing-agent";
import { resolveMetaCapiConfig } from "@/lib/meta-capi";
import { getLiveVisitorTelemetry, normalizeClarityId } from "@/lib/visitor-tracker";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await requireAdminApi();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const liveTelemetry = getLiveVisitorTelemetry();
    const istTodayStart = sql`(date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'Asia/Kolkata')`;
    const sevenDaysAgo = sql`(now() - interval '7 days')`;

    const [
      [todayStats],
      [todayDonations],
      topDbPages,
      todaySourcesRows,
      recentDbRows,
      adCampaignRows,
      resolvedMeta,
      marketingCfg,
    ] = await Promise.all([
      db
        .select({
          pageViewsToday: sql<number>`count(case when ${analyticsEvents.event} in ('visit', 'ad_visit', 'page_view') then 1 else null end)::int`,
          uniqueSessionsToday: sql<number>`count(distinct ${analyticsEvents.sessionId})::int`,
          adVisitsToday: sql<number>`count(case when ${analyticsEvents.event} = 'ad_visit' then 1 else null end)::int`,
          adUniqueSessionsToday: sql<number>`count(distinct case when ${analyticsEvents.event} = 'ad_visit' then ${analyticsEvents.sessionId} else null end)::int`,
          checkoutsToday: sql<number>`count(case when ${analyticsEvents.event} in ('checkout_start', 'custom_amount', 'item_add') then 1 else null end)::int`,
        })
        .from(analyticsEvents)
        .where(sql`${analyticsEvents.createdAt} >= ${istTodayStart}`),
      db
        .select({
          paidCount: sql<number>`count(case when ${donations.status} = 'paid' then 1 else null end)::int`,
          totalRaised: sql<number>`coalesce(sum(case when ${donations.status} = 'paid' then ${donations.amount} else 0 end), 0)::int`,
        })
        .from(donations)
        .where(sql`${donations.paidAt} >= ${istTodayStart}`),
      db
        .select({
          path: sql<string>`coalesce(${analyticsEvents.meta}->>'path', '/')`,
          visits: count(),
        })
        .from(analyticsEvents)
        .where(sql`${analyticsEvents.createdAt} >= ${istTodayStart}`)
        .groupBy(sql`${analyticsEvents.meta}->>'path'`)
        .orderBy(desc(count()))
        .limit(6),
      db
        .select({
          source: sql<string>`coalesce(nullif(${analyticsEvents.meta}->>'source', ''), 'Direct')`,
          visitors: sql<number>`count(distinct ${analyticsEvents.sessionId})::int`,
        })
        .from(analyticsEvents)
        .where(
          sql`${analyticsEvents.createdAt} >= ${istTodayStart} and ${analyticsEvents.event} in ('visit', 'ad_visit', 'page_view')`,
        )
        .groupBy(sql`coalesce(nullif(${analyticsEvents.meta}->>'source', ''), 'Direct')`),
      db
        .select({
          id: analyticsEvents.id,
          event: analyticsEvents.event,
          sessionId: analyticsEvents.sessionId,
          meta: analyticsEvents.meta,
          createdAt: analyticsEvents.createdAt,
        })
        .from(analyticsEvents)
        .where(sql`${analyticsEvents.createdAt} >= ${istTodayStart}`)
        .orderBy(desc(analyticsEvents.id))
        .limit(40),
      db
        .select({
          source: sql<string>`coalesce(nullif(${analyticsEvents.meta}->>'source', ''), 'Meta Ads')`,
          utmSource: sql<string>`coalesce(${analyticsEvents.meta}->>'utmSource', '')`,
          utmMedium: sql<string>`coalesce(${analyticsEvents.meta}->>'utmMedium', '')`,
          utmCampaign: sql<string>`coalesce(nullif(${analyticsEvents.meta}->>'utmCampaign', ''), nullif(${analyticsEvents.meta}->>'campaign', ''), 'untagged')`,
          visits: sql<number>`count(*)::int`,
          uniqueVisitors: sql<number>`count(distinct ${analyticsEvents.sessionId})::int`,
          todayVisits: sql<number>`count(case when ${analyticsEvents.createdAt} >= ${istTodayStart} then 1 else null end)::int`,
          todayVisitors: sql<number>`count(distinct case when ${analyticsEvents.createdAt} >= ${istTodayStart} then ${analyticsEvents.sessionId} else null end)::int`,
          lastSeenAt: sql<string>`max(${analyticsEvents.createdAt})::text`,
        })
        .from(analyticsEvents)
        .where(
          sql`${analyticsEvents.createdAt} >= ${sevenDaysAgo} and (${analyticsEvents.event} = 'ad_visit' or coalesce(${analyticsEvents.meta}->>'utmCampaign', '') <> '' or coalesce(${analyticsEvents.meta}->>'source', '') in ('Meta Ads', 'Google Ads'))`,
        )
        .groupBy(
          sql`coalesce(nullif(${analyticsEvents.meta}->>'source', ''), 'Meta Ads')`,
          sql`coalesce(${analyticsEvents.meta}->>'utmSource', '')`,
          sql`coalesce(${analyticsEvents.meta}->>'utmMedium', '')`,
          sql`coalesce(nullif(${analyticsEvents.meta}->>'utmCampaign', ''), nullif(${analyticsEvents.meta}->>'campaign', ''), 'untagged')`,
        )
        .orderBy(desc(sql`count(*)`))
        .limit(12),
      resolveMetaCapiConfig(),
      getMarketingConfig(),
    ]);

    const mergedSources: Record<string, number> = { ...liveTelemetry.sources };
    for (const row of todaySourcesRows) {
      const key = row.source || "Direct";
      mergedSources[key] = Math.max(mergedSources[key] || 0, Number(row.visitors || 0));
    }

    const existingSessionIds = new Set(liveTelemetry.sessions.map((s) => s.sessionId));
    const nowMs = Date.now();
    const hydratedVisitors = [...liveTelemetry.sessions];
    for (const row of recentDbRows) {
      if (existingSessionIds.has(row.sessionId)) continue;
      existingSessionIds.add(row.sessionId);
      const m = (row.meta || {}) as Record<string, unknown>;
      const ts = new Date(row.createdAt).getTime();
      const diffSec = Math.max(0, Math.floor((nowMs - ts) / 1000));
      hydratedVisitors.push({
        sessionId: row.sessionId,
        firstSeenAt: ts,
        lastSeenAt: ts,
        currentPath: String(m.path || "/"),
        pageTitle: String(m.title || "Janaseva Ashrama"),
        referrer: "",
        trafficSource: (String(m.source || "Direct") as typeof liveTelemetry.sessions[number]["trafficSource"]),
        campaign: m.utmCampaign ? String(m.utmCampaign) : m.campaign ? String(m.campaign) : undefined,
        device: (String(m.device || "Mobile") as "Mobile" | "Desktop" | "Tablet"),
        browser: String(m.browser || "Browser"),
        os: String(m.os || "OS"),
        ipMasked: "DB Logged",
        city: String(m.city || "Bengaluru"),
        country: String(m.country || "IN"),
        eventCount: 1,
        history: [{ path: String(m.path || "/"), timestamp: ts, action: row.event }],
        status: diffSec <= 180 ? "online" : diffSec <= 900 ? "idle" : "inactive",
        secondsAgo: diffSec,
        durationSeconds: 0,
      });
    }

    const recentEvents =
      liveTelemetry.recentEvents.length > 0
        ? liveTelemetry.recentEvents
        : recentDbRows.slice(0, 20).map((row) => {
            const m = (row.meta || {}) as Record<string, unknown>;
            return {
              id: `db_${row.id}`,
              timestamp: new Date(row.createdAt).getTime(),
              sessionId: row.sessionId,
              event: row.event,
              path: String(m.path || "/"),
              device: `${String(m.device || "Mobile")} · ${String(m.browser || "Browser")}`,
              city: String(m.city || "Bengaluru"),
              source: String(m.source || "Direct"),
              details: m.utmCampaign ? `Campaign: ${String(m.utmCampaign)}` : undefined,
            };
          });

    const formattedTopPages =
      topDbPages.length > 0
        ? topDbPages.map((p) => ({ path: p.path || "/", count: Number(p.visits) }))
        : liveTelemetry.topPages;

    const sevenDayAdVisits = adCampaignRows.reduce((sum, r) => sum + Number(r.visits || 0), 0);
    const sevenDayAdSessions = adCampaignRows.reduce((sum, r) => sum + Number(r.uniqueVisitors || 0), 0);
    const metaAdsVisitsToday = adCampaignRows
      .filter((r) => r.source === "Meta Ads" || r.utmSource.toLowerCase().includes("instagram"))
      .reduce((sum, r) => sum + Number(r.todayVisits || 0), 0);

    return NextResponse.json({
      timestamp: nowMs,
      activeNow: liveTelemetry.activeNow,
      today: {
        pageViews: todayStats?.pageViewsToday ?? 0,
        uniqueVisitors: Math.max(
          Number(todayStats?.uniqueSessionsToday ?? 0),
          liveTelemetry.sessions.length,
        ),
        adVisits: Number(todayStats?.adVisitsToday ?? 0),
        adUniqueVisitors: Number(todayStats?.adUniqueSessionsToday ?? 0),
        checkouts: todayStats?.checkoutsToday ?? 0,
        donationsCount: todayDonations?.paidCount ?? 0,
        donationsRaised: todayDonations?.totalRaised ?? 0,
      },
      adSummary: {
        todayAdVisits: Number(todayStats?.adVisitsToday ?? 0),
        todayAdSessions: Number(todayStats?.adUniqueSessionsToday ?? 0),
        metaAdsVisitsToday,
        sevenDayAdVisits,
        sevenDayAdSessions,
        lastAdVisitAt: adCampaignRows[0]?.lastSeenAt || null,
        campaigns: adCampaignRows,
      },
      trackingConfig: {
        metaPixelId: resolvedMeta.pixelId || "1048447887552556",
        hasMetaCapiToken: Boolean(resolvedMeta.accessToken),
        metaAdAccountId: "1754721552415681",
        facebookPageId: marketingCfg.facebookPageId || "1268843029655843",
        instagramAccountId: marketingCfg.instagramAccountId || "17841447860663383",
        googleAnalyticsId: marketingCfg.googleAnalyticsId || "G-1NL1Q7RPNJ",
        hasClarityId: Boolean(normalizeClarityId(process.env.NEXT_PUBLIC_CLARITY_ID)),
      },
      liveVisitors: hydratedVisitors.slice(0, 40),
      topPages: formattedTopPages,
      sources: mergedSources,
      devices: liveTelemetry.devices,
      recentEvents,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      {
        error: "Failed to generate live visitor telemetry",
        message,
      },
      { status: 500 }
    );
  }
}
