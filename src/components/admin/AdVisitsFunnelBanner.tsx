"use client";

import { useEffect, useState } from "react";
import { formatINR } from "@/lib/site";

interface CampaignVisitRow {
  source: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  visits: number;
  uniqueVisitors: number;
  todayVisits: number;
  todayVisitors: number;
  lastSeenAt: string;
}

interface LiveAdAnalyticsResponse {
  today?: {
    adVisits?: number;
    adUniqueVisitors?: number;
    checkouts?: number;
    donationsCount?: number;
    donationsRaised?: number;
  };
  adSummary?: {
    todayAdVisits?: number;
    todayAdSessions?: number;
    metaAdsVisitsToday?: number;
    sevenDayAdVisits?: number;
    sevenDayAdSessions?: number;
    lastAdVisitAt?: string | null;
    campaigns?: CampaignVisitRow[];
  };
  trackingConfig?: {
    metaPixelId?: string;
    hasMetaCapiToken?: boolean;
    metaAdAccountId?: string;
    facebookPageId?: string;
    instagramAccountId?: string;
    googleAnalyticsId?: string;
    hasClarityId?: boolean;
  };
}

const LIVE_REEL_DONATE_URL =
  "https://www.janasevaashrama.org/donate?utm_source=instagram&utm_medium=paid_reel&utm_campaign=reel_dhnbk6db0gf";

const WHATSAPP_BROCHURES = [
  {
    label: "1. Birthday & Celebrations",
    size: "820 KB",
    href: "/brochures/Janaseva-Birthday-Celebration-Brochure.pdf",
  },
  {
    label: "2. Annadana & Meals",
    size: "864 KB",
    href: "/brochures/Janaseva-Annadana-Food-Sponsorship-Brochure.pdf",
  },
  {
    label: "3. Education & Clothes",
    size: "828 KB",
    href: "/brochures/Janaseva-Education-Clothing-Care-Brochure.pdf",
  },
  {
    label: "4. CSR & 80G Profile",
    size: "1.1 MB",
    href: "/brochures/Janaseva-CSR-80G-Transparency-Profile.pdf",
  },
  {
    label: "5. Complete 2026 Master",
    size: "1.3 MB",
    href: "/brochures/Janaseva-Ashrama-Complete-Donor-Brochure-2026.pdf",
  },
] as const;

export function AdVisitsFunnelBanner() {
  const [data, setData] = useState<LiveAdAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedBrochure, setCopiedBrochure] = useState<string | null>(null);

  async function refreshStats() {
    try {
      const res = await fetch("/api/admin/analytics/live", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as LiveAdAnalyticsResponse;
        setData(json);
      }
    } catch {
      // ignore transient network errors
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/analytics/live", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: LiveAdAnalyticsResponse | null) => {
        if (!cancelled && json) setData(json);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const cfg = data?.trackingConfig;
  const adSummary = data?.adSummary;
  const today = data?.today;
  const metaPixelId = cfg?.metaPixelId || "1048447887552556";
  const metaAdAccountId = cfg?.metaAdAccountId || "1754721552415681";
  const campaigns = adSummary?.campaigns || [];

  function handleCopyLiveUrl() {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(LIVE_REEL_DONATE_URL).catch(() => {});
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2500);
    }
  }

  function handleCopyBrochureLink(href: string) {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      const fullUrl = `https://www.janasevaashrama.org${href}`;
      navigator.clipboard.writeText(fullUrl).catch(() => {});
      setCopiedBrochure(href);
      setTimeout(() => setCopiedBrochure(null), 2500);
    }
  }

  return (
    <div className="rounded-3xl bg-white p-5 sm:p-6 shadow-sm ring-1 ring-teal-900/10 space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-teal-900/10 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-base sm:text-lg font-bold text-teal-950">
              Meta Pixel, Ad Account &amp; Paid Ad Website Visits
            </h3>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
              Pixel {metaPixelId} · {cfg?.hasMetaCapiToken === false ? "Browser Only" : "CAPI Active"}
            </span>
          </div>
          <p className="text-xs text-teal-950/65 mt-1">
            Tracks ad-attributed website landings (`utm_*` / `fbclid` / `gclid`), checkout starts, and paid donations in Neon PostgreSQL.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void refreshStats()}
            className="rounded-xl bg-cream px-3 py-1.5 text-xs font-bold text-teal-950 ring-1 ring-teal-900/15 hover:bg-sand/50 transition cursor-pointer"
          >
            🔄 Refresh Ad Stats
          </button>
          <button
            type="button"
            onClick={handleCopyLiveUrl}
            className="rounded-xl bg-teal-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-800 transition cursor-pointer"
          >
            {copiedUrl ? "✓ Copied /donate UTM URL" : "🔗 Copy IG Ad /donate URL"}
          </button>
          <a
            href={`https://adsmanager.facebook.com/adsmanager/manage/campaigns?act=${encodeURIComponent(metaAdAccountId)}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700 transition"
          >
            📊 Ads Manager ({metaAdAccountId}) ↗
          </a>
          <a
            href={`https://eventsmanager.facebook.com/events_manager2/list/pixel/${encodeURIComponent(metaPixelId)}/overview`}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-800 ring-1 ring-indigo-200 hover:bg-indigo-100 transition"
          >
            ⚡ Events Manager ↗
          </a>
        </div>
      </div>

      {/* Connected Asset Badges */}
      <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
        <span className="rounded-lg bg-cream px-2.5 py-1 text-teal-950 ring-1 ring-teal-900/10 font-mono">
          Meta Pixel: {metaPixelId}
        </span>
        <span className="rounded-lg bg-cream px-2.5 py-1 text-teal-950 ring-1 ring-teal-900/10 font-mono">
          Ad Account: {metaAdAccountId}
        </span>
        <span className="rounded-lg bg-cream px-2.5 py-1 text-teal-950 ring-1 ring-teal-900/10 font-mono">
          FB Page: {cfg?.facebookPageId || "1268843029655843"}
        </span>
        <span className="rounded-lg bg-cream px-2.5 py-1 text-teal-950 ring-1 ring-teal-900/10 font-mono">
          IG ID: {cfg?.instagramAccountId || "17841447860663383"}
        </span>
        <span className="rounded-lg bg-cream px-2.5 py-1 text-teal-950 ring-1 ring-teal-900/10 font-mono">
          GA4: {cfg?.googleAnalyticsId || "G-1NL1Q7RPNJ"}
        </span>
        <span
          className={`rounded-lg px-2.5 py-1 ring-1 font-mono ${
            cfg?.hasClarityId
              ? "bg-emerald-50 text-emerald-800 ring-emerald-200"
              : "bg-amber-50 text-amber-800 ring-amber-200"
          }`}
        >
          Clarity Heatmap: {cfg?.hasClarityId ? "Active" : "Ready (set NEXT_PUBLIC_CLARITY_ID)"}
        </span>
      </div>

      {/* Ad Funnel KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-cream/60 p-3.5 ring-1 ring-teal-900/10">
          <p className="text-[11px] font-bold uppercase tracking-wider text-teal-900/65">
            Today&apos;s Ad Visits
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold text-teal-950">
            {loading ? "..." : adSummary?.todayAdVisits ?? today?.adVisits ?? 0}
          </p>
          <p className="text-[11px] text-teal-950/60">
            {adSummary?.todayAdSessions ?? today?.adUniqueVisitors ?? 0} unique ad visitors today
          </p>
        </div>

        <div className="rounded-2xl bg-cream/60 p-3.5 ring-1 ring-teal-900/10">
          <p className="text-[11px] font-bold uppercase tracking-wider text-teal-900/65">
            7-Day Ad Visits
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold text-teal-950">
            {loading ? "..." : adSummary?.sevenDayAdVisits ?? 0}
          </p>
          <p className="text-[11px] text-teal-950/60">
            {adSummary?.sevenDayAdSessions ?? 0} unique visitors (last 7d)
          </p>
        </div>

        <div className="rounded-2xl bg-cream/60 p-3.5 ring-1 ring-teal-900/10">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
            Checkout Starts Today
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold text-teal-950">
            {loading ? "..." : today?.checkouts ?? 0}
          </p>
          <p className="text-[11px] text-teal-950/60">
            Razorpay / Donate button clicks
          </p>
        </div>

        <div className="rounded-2xl bg-cream/60 p-3.5 ring-1 ring-teal-900/10">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
            Paid Donations Today
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold text-emerald-800">
            {loading ? "..." : formatINR(today?.donationsRaised ?? 0)}
          </p>
          <p className="text-[11px] text-teal-950/60">
            {today?.donationsCount ?? 0} verified receipts today
          </p>
        </div>
      </div>

      {/* Campaign UTM Breakdown */}
      {campaigns.length > 0 ? (
        <div className="overflow-x-auto rounded-2xl ring-1 ring-teal-900/10">
          <table className="w-full text-left text-xs">
            <thead className="bg-cream text-teal-900/75">
              <tr>
                <th className="px-3 py-2 font-bold">Channel</th>
                <th className="px-3 py-2 font-bold">Campaign (`utm_campaign`)</th>
                <th className="px-3 py-2 font-bold">Source / Medium</th>
                <th className="px-3 py-2 font-bold text-right">Today</th>
                <th className="px-3 py-2 font-bold text-right">7d Visits</th>
                <th className="px-3 py-2 font-bold text-right">Last Seen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-teal-900/10 bg-white">
              {campaigns.map((c, idx) => (
                <tr key={`${c.source}-${c.utmCampaign}-${idx}`} className="hover:bg-cream/40">
                  <td className="px-3 py-2 font-bold text-teal-950">{c.source}</td>
                  <td className="px-3 py-2 font-mono text-teal-900">{c.utmCampaign}</td>
                  <td className="px-3 py-2 font-mono text-teal-950/70">
                    {c.utmSource || "-"} / {c.utmMedium || "-"}
                  </td>
                  <td className="px-3 py-2 text-right font-bold text-teal-950">
                    {c.todayVisits} ({c.todayVisitors} uniq)
                  </td>
                  <td className="px-3 py-2 text-right font-bold text-teal-900">
                    {c.visits} ({c.uniqueVisitors} uniq)
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-[11px] text-teal-950/60">
                    {c.lastSeenAt
                      ? new Date(c.lastSeenAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })
                      : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-2xl bg-amber-50/70 px-4 py-3 text-xs text-amber-950 ring-1 ring-amber-200">
          PostgreSQL ad-visit tracking (`ad_visit`) starts recording new paid clicks automatically once live. Prior Dec 22–23 clicks before this update are recorded inside Meta Ads Manager (`act={metaAdAccountId}`) and GA4 (`{cfg?.googleAnalyticsId || "G-1NL1Q7RPNJ"}`).
        </div>
      )}

      {/* WhatsApp Donor Brochures (5 PDFs) */}
      <div className="rounded-2xl bg-cream/60 p-3.5 ring-1 ring-teal-900/10 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-teal-950">
            WhatsApp Donor Brochures (5 Ready PDFs)
          </span>
          <span className="text-[11px] text-teal-950/60">
            Download PDF to send in WhatsApp or copy direct link
          </span>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {WHATSAPP_BROCHURES.map((b) => (
            <div
              key={b.href}
              className="rounded-xl bg-white p-2.5 ring-1 ring-teal-900/10 flex flex-col justify-between gap-2"
            >
              <div>
                <div className="text-xs font-bold text-teal-950">{b.label}</div>
                <div className="text-[10px] font-mono text-teal-950/55">PDF · {b.size}</div>
              </div>
              <div className="flex items-center gap-1.5">
                <a
                  href={b.href}
                  download
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 text-center rounded-lg bg-teal-900 px-2 py-1 text-[10px] font-bold text-white hover:bg-teal-800 transition"
                >
                  Download
                </a>
                <button
                  type="button"
                  onClick={() => handleCopyBrochureLink(b.href)}
                  className="rounded-lg bg-cream px-2 py-1 text-[10px] font-bold text-teal-950 ring-1 ring-teal-900/15 hover:bg-sand/50 cursor-pointer"
                >
                  {copiedBrochure === b.href ? "✓" : "Copy"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
