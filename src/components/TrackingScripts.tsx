"use client";

import { useEffect, useRef, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Script from "next/script";

import { normalizeGoogleTagId, normalizeGtmId } from "@/lib/tracking";
import { normalizeClarityId } from "@/lib/visitor-tracker";

export interface TrackingScriptsProps {
  metaPixelId?: string;
  googleAdsId?: string;
  googleAnalyticsId?: string;
  googleAdsConversionLabel?: string;
  googleAdsCallLabel?: string;
  googleAdsDirectionsLabel?: string;
  googleTagManagerId?: string;
  clarityProjectId?: string;
}

/**
 * Inner component to track SPA route transitions across Next.js client-side navigation.
 * Wrapped in Suspense to satisfy static prerender constraints.
 */
function SpaRouteTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isFirstRender = useRef(true);

  useEffect(() => {
    // Avoid double firing on initial page load (handled by base script)
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    // 1. Meta Pixel SPA route tracking
    if (typeof window !== "undefined" && typeof window.fbq === "function") {
      try {
        window.fbq("track", "PageView");
      } catch (err) {
        if (process.env.NODE_ENV === "development") {
          console.warn("[Tracking] SPA fbq PageView error:", err);
        }
      }
    }

    // 2. Google Tag / GA4 SPA route tracking
    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      try {
        window.gtag("event", "page_view", {
          page_path: pathname,
          page_location: window.location.href,
        });
      } catch (err) {
        if (process.env.NODE_ENV === "development") {
          console.warn("[Tracking] SPA gtag page_view error:", err);
        }
      }
    }
  }, [pathname, searchParams]);

  return null;
}

export function TrackingScripts({
  metaPixelId: propPixelId,
  googleAdsId: propGoogleAdsId,
  googleAnalyticsId: propGaId,
  googleAdsConversionLabel: propConversionLabel,
  googleAdsCallLabel: propCallLabel,
  googleAdsDirectionsLabel: propDirectionsLabel,
  googleTagManagerId: propGtmId,
  clarityProjectId: propClarityId,
}: TrackingScriptsProps) {
  // Resolve configuration from props or public environment variables (strictly validated)
  const metaPixelId =
    (propPixelId || process.env.NEXT_PUBLIC_META_PIXEL_ID || "1048447887552556").trim();
  const googleAdsId = normalizeGoogleTagId(
    propGoogleAdsId || process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || process.env.NEXT_PUBLIC_GTAG_ID || "",
  );
  const googleAnalyticsId = normalizeGoogleTagId(
    propGaId || process.env.NEXT_PUBLIC_GA4_ID || "G-1NL1Q7RPNJ",
  );
  const googleAdsConversionLabel = (
    propConversionLabel || process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL || ""
  ).trim();
  const googleAdsCallLabel = (
    propCallLabel || process.env.NEXT_PUBLIC_GOOGLE_ADS_CALL_LABEL || ""
  ).trim();
  const googleAdsDirectionsLabel = (
    propDirectionsLabel || process.env.NEXT_PUBLIC_GOOGLE_ADS_DIRECTIONS_LABEL || ""
  ).trim();
  const primaryGoogleTagId = googleAdsId || googleAnalyticsId;
  const secondaryGoogleTagId =
    googleAdsId && googleAnalyticsId && googleAdsId !== googleAnalyticsId ? googleAnalyticsId : "";
  const googleTagManagerId = normalizeGtmId(
    propGtmId || process.env.NEXT_PUBLIC_GOOGLE_TAG_MANAGER_ID || "",
  );
  const clarityProjectId = normalizeClarityId(
    propClarityId || process.env.NEXT_PUBLIC_CLARITY_ID || "",
  );
  const runtimeTrackingPayload = JSON.stringify({
    googleAdsId,
    googleAnalyticsId,
    googleAdsConversionLabel,
    googleAdsCallLabel,
    googleAdsDirectionsLabel,
  });

  return (
    <>
      {/* ── Client-side SPA Route Navigation Tracker ── */}
      <Suspense fallback={null}>
        <SpaRouteTracker />
      </Suspense>

      {/* ── Global Defensive Shims, Runtime DB Config Sync & Google Consent Mode v2 ── */}
      <Script id="tracking-defensive-shims" strategy="afterInteractive">
        {`
          window.__JANASEVA_TRACKING__ = ${runtimeTrackingPayload};
          window.dataLayer = window.dataLayer || [];
          if (typeof window.gtag !== 'function') {
            window.gtag = function() { window.dataLayer.push(arguments); };
          }
          // Google Consent Mode v2 Default Settings
          window.gtag('consent', 'default', {
            'ad_storage': 'granted',
            'ad_user_data': 'granted',
            'ad_personalization': 'granted',
            'analytics_storage': 'granted'
          });
          if (typeof window.fbq !== 'function') {
            var n = function() {
              if (n.callMethod) {
                n.callMethod.apply(n, arguments);
              } else {
                n.queue.push(arguments);
              }
            };
            n.queue = [];
            n.loaded = true;
            n.version = '2.0';
            window.fbq = n;
            window._fbq = n;
          }
        `}
      </Script>

      {/* ── 1. Official Meta Pixel (Facebook & Instagram Ads) Base Snippet ── */}
      {metaPixelId && (
        <>
          <Script id="meta-pixel-init" strategy="afterInteractive">
            {`
              !function(f,b,e,v,n,t,s)
              {if(f.fbq && f.fbq.callMethod)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${metaPixelId}');
              fbq('track', 'PageView');
            `}
          </Script>
          <noscript>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              height="1"
              width="1"
              style={{ display: "none" }}
              src={`https://www.facebook.com/tr?id=${encodeURIComponent(
                metaPixelId,
              )}&ev=PageView&noscript=1`}
              alt="facebook pixel"
            />
          </noscript>
        </>
      )}

      {/* ── 2. Official Google Tag (gtag.js) for Google Ads (AW-) & GA4 (G-) with Enhanced Conversions ── */}
      {primaryGoogleTagId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
              primaryGoogleTagId,
            )}`}
            strategy="afterInteractive"
          />
          <Script id="google-ads-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('js', new Date());
              gtag('config', '${primaryGoogleTagId}', {
                page_path: window.location.pathname,
                send_page_view: true,
                allow_enhanced_conversions: true
              });
              ${
                secondaryGoogleTagId
                  ? `gtag('config', '${secondaryGoogleTagId}', { page_path: window.location.pathname, send_page_view: true });`
                  : ""
              }
            `}
          </Script>
        </>
      )}

      {/* ── 3. Google Tag Manager (GTM) Container Snippet (Optional) ── */}
      {googleTagManagerId && (
        <>
          <Script id="gtm-container-init" strategy="afterInteractive">
            {`
              (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','${googleTagManagerId}');
            `}
          </Script>
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${encodeURIComponent(
                googleTagManagerId,
              )}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
              title="gtm-fallback"
            />
          </noscript>
        </>
      )}

      {/* ── 4. Optional Microsoft Clarity Session Heatmaps ── */}
      {clarityProjectId && (
        <Script id="clarity-init" strategy="afterInteractive">
          {`
            (function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "${clarityProjectId}");
          `}
        </Script>
      )}
    </>
  );
}
