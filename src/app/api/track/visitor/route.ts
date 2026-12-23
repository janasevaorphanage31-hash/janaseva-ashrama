import { NextResponse } from "next/server";
import { db } from "@/db";
import { analyticsEvents } from "@/db/schema";
import {
  isBotUserAgent,
  recordVisitorPing,
  shouldPersistVisitorEvent,
} from "@/lib/visitor-tracker";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const headers = req.headers;
    const ip =
      headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      headers.get("x-real-ip") ||
      "127.0.0.1";
    const userAgent = headers.get("user-agent") || "";
    if (isBotUserAgent(userAgent)) {
      return NextResponse.json({ ok: true, skippedBot: true }, { status: 200 });
    }

    const city =
      headers.get("x-vercel-ip-city") ||
      headers.get("cf-ipcity") ||
      "Bengaluru";
    const country =
      headers.get("x-vercel-ip-country") ||
      headers.get("cf-ipcountry") ||
      "IN";

    let body: Record<string, unknown> = {};
    try {
      body = (await req.json()) as Record<string, unknown>;
    } catch {
      // Beacon may send form-urlencoded or empty body
    }

    const cleanStr = (val: unknown, max: number) =>
      typeof val === "string" ? val.trim().slice(0, max) : "";

    const sessionId = cleanStr(body.sessionId, 64);
    const path = cleanStr(body.path, 255) || "/";
    const pageTitle = cleanStr(body.pageTitle, 255);
    const referrer = (cleanStr(body.referrer, 500) || headers.get("referer") || "").slice(0, 500);
    const utmSource = cleanStr(body.utmSource, 100);
    const utmMedium = cleanStr(body.utmMedium, 100);
    const utmCampaign = cleanStr(body.utmCampaign, 100);
    const fbclid = cleanStr(body.fbclid, 120);
    const gclid = cleanStr(body.gclid, 120);
    const action = cleanStr(body.action || (body.isHeartbeat ? "heartbeat" : "page_view"), 50) || "page_view";
    const hasAdAttribution = Boolean(utmSource || utmMedium || utmCampaign || fbclid || gclid);

    // 1. Record in real-time in-memory visitor engine
    const session = recordVisitorPing({
      sessionId,
      path,
      pageTitle,
      referrer,
      utmSource,
      utmMedium,
      utmCampaign,
      fbclid,
      gclid,
      ip,
      userAgent,
      city,
      country,
      action: action === "heartbeat" ? undefined : action,
    });

    // 2. Persist paid ad visits, attributed social visits, key landing pages, and checkout milestones to Neon
    if (
      shouldPersistVisitorEvent({
        action,
        path,
        hasAdAttribution,
        source: session.trafficSource,
        userAgent,
      })
    ) {
      const isMilestone = action !== "heartbeat" && action !== "page_view" && action !== "tab_focus";
      const dbEvent = isMilestone
        ? action
        : hasAdAttribution || session.trafficSource === "Meta Ads" || session.trafficSource === "Google Ads"
        ? "ad_visit"
        : "visit";

      await db
        .insert(analyticsEvents)
        .values({
          event: dbEvent,
          sessionId: session.sessionId,
          meta: {
            path: session.currentPath,
            title: session.pageTitle,
            source: session.trafficSource,
            campaign: session.campaign,
            utmSource: utmSource || undefined,
            utmMedium: utmMedium || undefined,
            utmCampaign: utmCampaign || undefined,
            hasFbclid: Boolean(fbclid) || undefined,
            hasGclid: Boolean(gclid) || undefined,
            device: session.device,
            browser: session.browser,
            os: session.os,
            city: session.city,
            country: session.country,
          },
        })
        .catch(() => {
          // Non-blocking catch to ensure telemetry never slows down user request
        });
    }

    return NextResponse.json({ ok: true, activeNow: true }, { status: 200 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
