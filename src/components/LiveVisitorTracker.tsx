"use client";

import { useEffect, useRef, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";

// Global declaration for manual action tracking
declare global {
  interface Window {
    trackVisitorAction?: (action: string, details?: Record<string, any>) => void;
  }
}

function getOrCreateSessionId(): string {
  if (typeof window === "undefined") return "anon";
  try {
    let sid = window.sessionStorage.getItem("jana_visitor_sid");
    if (!sid) {
      sid = "v_" + Math.random().toString(36).substring(2, 9) + Date.now().toString(36);
      window.sessionStorage.setItem("jana_visitor_sid", sid);
    }
    return sid;
  } catch {
    return "v_" + Math.random().toString(36).substring(2, 9);
  }
}

function sendVisitorPing(payload: Record<string, any>) {
  if (typeof window === "undefined") return;

  const data = JSON.stringify({
    ...payload,
    sessionId: getOrCreateSessionId(),
    timestamp: Date.now(),
  });

  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/track/visitor", new Blob([data], { type: "application/json" }));
    } else {
      fetch("/api/track/visitor", {
        method: "POST",
        body: data,
        headers: { "Content-Type": "application/json" },
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Fail silently - analytics must never disturb user experience
  }
}

function readStoredAttribution() {
  if (typeof window === "undefined") {
    return { utmSource: "", utmMedium: "", utmCampaign: "", fbclid: "", gclid: "" };
  }
  try {
    return {
      utmSource: window.sessionStorage.getItem("jana_utm_source") || "",
      utmMedium: window.sessionStorage.getItem("jana_utm_medium") || "",
      utmCampaign: window.sessionStorage.getItem("jana_utm_campaign") || "",
      fbclid: window.sessionStorage.getItem("jana_fbclid") || "",
      gclid: window.sessionStorage.getItem("jana_gclid") || "",
    };
  } catch {
    return { utmSource: "", utmMedium: "", utmCampaign: "", fbclid: "", gclid: "" };
  }
}

const TRACKED_CONVERSION_PATHS = new Set([
  "/",
  "/donate",
  "/give",
  "/celebrate-birthday",
  "/impact",
  "/campus",
]);

function VisitorBeaconInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastPath = useRef<string>("");

  useEffect(() => {
    // Expose global window helper for interactive click / checkout tracking
    window.trackVisitorAction = (action: string, details?: Record<string, any>) => {
      const stored = readStoredAttribution();
      sendVisitorPing({
        path: window.location.pathname,
        pageTitle: document.title,
        referrer: document.referrer || "",
        utmSource: stored.utmSource,
        utmMedium: stored.utmMedium,
        utmCampaign: stored.utmCampaign,
        fbclid: stored.fbclid,
        gclid: stored.gclid,
        action,
        ...details,
      });
    };
  }, []);

  useEffect(() => {
    const currentPath = pathname || "/";
    if (
      currentPath.startsWith("/admin") ||
      currentPath.startsWith("/portal") ||
      currentPath.startsWith("/api") ||
      currentPath.startsWith("/_next")
    ) {
      return;
    }

    const title = typeof document !== "undefined" ? document.title : "";
    const referrer = typeof document !== "undefined" ? document.referrer : "";

    const rawUtmSource = (searchParams?.get("utm_source") || "").trim();
    const rawUtmMedium = (searchParams?.get("utm_medium") || "").trim();
    const rawUtmCampaign = (searchParams?.get("utm_campaign") || "").trim();
    const rawFbclid = (searchParams?.get("fbclid") || "").trim();
    const rawGclid = (searchParams?.get("gclid") || "").trim();

    try {
      if (rawUtmSource) window.sessionStorage.setItem("jana_utm_source", rawUtmSource);
      if (rawUtmMedium) window.sessionStorage.setItem("jana_utm_medium", rawUtmMedium);
      if (rawUtmCampaign) window.sessionStorage.setItem("jana_utm_campaign", rawUtmCampaign);
      if (rawFbclid) window.sessionStorage.setItem("jana_fbclid", rawFbclid);
      if (rawGclid) window.sessionStorage.setItem("jana_gclid", rawGclid);
    } catch {}

    const stored = readStoredAttribution();
    const utmSource = rawUtmSource || stored.utmSource;
    const utmMedium = rawUtmMedium || stored.utmMedium;
    const utmCampaign = rawUtmCampaign || stored.utmCampaign;
    const fbclid = rawFbclid || stored.fbclid;
    const gclid = rawGclid || stored.gclid;

    const hasAdAttribution = Boolean(utmSource || utmMedium || utmCampaign || fbclid || gclid);
    const hasExternalReferrer = Boolean(referrer && !referrer.toLowerCase().includes("janaseva"));
    const shouldPing =
      hasAdAttribution || hasExternalReferrer || TRACKED_CONVERSION_PATHS.has(currentPath);

    const routeKey = `${currentPath}|${utmSource}|${utmCampaign}|${fbclid ? "fb" : ""}|${gclid ? "g" : ""}`;
    if (!shouldPing || lastPath.current === routeKey) return;

    try {
      const seenRaw = window.sessionStorage.getItem("jana_pinged_routes") || "[]";
      const seen = JSON.parse(seenRaw) as string[];
      if (Array.isArray(seen) && seen.includes(routeKey)) {
        lastPath.current = routeKey;
        return;
      }
      const nextSeen = Array.isArray(seen) ? [...seen.slice(-19), routeKey] : [routeKey];
      window.sessionStorage.setItem("jana_pinged_routes", JSON.stringify(nextSeen));
    } catch {}

    lastPath.current = routeKey;
    sendVisitorPing({
      path: currentPath,
      pageTitle: title,
      referrer,
      utmSource,
      utmMedium,
      utmCampaign,
      fbclid,
      gclid,
      action: "page_view",
    });
  }, [pathname, searchParams]);

  return null;
}

export function LiveVisitorTracker() {
  return (
    <Suspense fallback={null}>
      <VisitorBeaconInner />
    </Suspense>
  );
}
