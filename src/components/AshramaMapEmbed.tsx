"use client";

import { useEffect, useRef, useState } from "react";
import { SITE, buildMapsDirectionsUrl, getSafeMapsEmbedUrl } from "@/lib/site";
import { track } from "@/lib/track";
import { trackContactAction } from "@/lib/tracking";

interface AshramaMapEmbedProps {
  id?: string;
  embedUrl?: string | null;
  mapsUrl?: string | null;
  address?: string;
  hours?: string;
  originLabel?: string;
  distanceLabel?: string;
  travelTimeLabel?: string;
  variant?: "full" | "compact";
  className?: string;
}

/**
 * Lightweight interactive Ashrama campus map with verified Google Maps Place pin,
 * zero-error Street Map default + optional Google Map toggle, Plus Code copy,
 * Google Reviews & Review-Write bridge, and multi-app GPS directions.
 */
export function AshramaMapEmbed({
  id = "map",
  embedUrl,
  mapsUrl,
  address = SITE.address,
  hours = SITE.visitingHours,
  originLabel,
  distanceLabel,
  travelTimeLabel,
  variant = "full",
  className = "",
}: AshramaMapEmbedProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldLoadMap, setShouldLoadMap] = useState(false);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [mapMode, setMapMode] = useState<"street" | "google">("street");
  const [copiedKey, setCopiedKey] = useState<"plus" | "address" | null>(null);

  const safeGoogleEmbedUrl = getSafeMapsEmbedUrl(embedUrl);
  const activeEmbedUrl = mapMode === "google" ? safeGoogleEmbedUrl : SITE.mapsOsmEmbedUrl;
  const iframeLoaded = loadedSrc === activeEmbedUrl;
  const primaryMapsUrl = mapsUrl?.trim() || SITE.mapsUrl;
  const directionsUrl = buildMapsDirectionsUrl(originLabel ? `${originLabel}, Bengaluru, Karnataka` : undefined);
  const isCompact = variant === "compact";

  useEffect(() => {
    if (shouldLoadMap) return;

    if (typeof window !== "undefined" && window.location.hash === `#${id}`) {
      const t = setTimeout(() => setShouldLoadMap(true), 0);
      return () => clearTimeout(t);
    }

    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      const t = setTimeout(() => setShouldLoadMap(true), 0);
      return () => clearTimeout(t);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadMap(true);
          observer.disconnect();
        }
      },
      { rootMargin: "320px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [id, shouldLoadMap]);

  const handleCopy = async (text: string, key: "plus" | "address") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      track("maps_copy", { field: key, origin: originLabel || "campus" });
      setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 2200);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <div
      id={id}
      ref={containerRef}
      className={`scroll-mt-24 overflow-hidden rounded-3xl border border-teal-900/15 bg-white shadow-sm ${className}`}
    >
      {/* Top Verification, Google Reviews & Map Layer Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-teal-900/10 bg-cream/70 px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-900">
            <span className="h-2 w-2 rounded-full bg-emerald-600" aria-hidden="true" />
            <span>Google Maps Verified Pin</span>
          </span>
          <a
            href={SITE.mapsReviewsUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("maps_interaction", { action: "reviews", origin: originLabel || "campus" })}
            className="focus-ring inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-950 transition hover:bg-amber-200"
          >
            <span aria-hidden="true">★</span>
            <span>
              {SITE.mapsRating.ratingValue} ({SITE.mapsRating.reviewCount} reviews) ↗
            </span>
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-teal-900/15 bg-white p-0.5 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => {
                setMapMode("street");
                setShouldLoadMap(true);
              }}
              className={`rounded-full px-2.5 py-1 transition cursor-pointer ${
                mapMode === "street" ? "bg-teal-900 text-white" : "text-teal-900 hover:bg-sand/40"
              }`}
            >
              Street Map
            </button>
            <button
              type="button"
              onClick={() => {
                setMapMode("google");
                setShouldLoadMap(true);
              }}
              className={`rounded-full px-2.5 py-1 transition cursor-pointer ${
                mapMode === "google" ? "bg-teal-900 text-white" : "text-teal-900 hover:bg-sand/40"
              }`}
            >
              Google Map
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleCopy(SITE.mapsPlusCode, "plus")}
            className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-teal-900/15 bg-white px-3 py-1 text-[11px] font-mono font-bold text-teal-950 transition hover:border-teal-900/35 hover:bg-sand/50 cursor-pointer"
            title="Copy Google Maps Plus Code for Ola, Uber, Rapido & delivery apps"
          >
            <span>Plus Code: {SITE.mapsPlusCodeShort}</span>
            <span className="font-sans text-[10px] text-teal-800">
              {copiedKey === "plus" ? "✓ Copied" : "Copy"}
            </span>
          </button>
        </div>
      </div>

      {/* Optional Origin-to-Ashrama Route Banner on Locality Pages */}
      {originLabel && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-900/10 bg-emerald-50/70 px-4 py-2.5 text-xs text-emerald-950 sm:px-5">
          <div className="font-semibold">
            <span>Route: </span>
            <span className="font-bold">{originLabel}</span>
            <span aria-hidden="true"> → </span>
            <span className="font-bold">Janaseva Ashrama, Turahalli</span>
            {(distanceLabel || travelTimeLabel) && (
              <span className="ml-1.5 font-normal text-emerald-900/80">
                ({[distanceLabel, travelTimeLabel].filter(Boolean).join(" · ")})
              </span>
            )}
          </div>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              track("maps_interaction", { action: "locality_route", origin: originLabel });
              trackContactAction("directions", `locality_${originLabel}`);
            }}
            className="focus-ring inline-flex items-center gap-1 rounded-lg bg-teal-900 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-teal-800"
          >
            Open Live GPS Route ↗
          </a>
        </div>
      )}

      {/* Interactive Map Canvas */}
      <div
        className={`relative w-full bg-sand/40 ${
          isCompact ? "h-[240px] sm:h-[270px]" : "h-[270px] sm:h-[340px] md:h-[380px]"
        }`}
      >
        {!shouldLoadMap || !iframeLoaded ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-teal-950/[0.04] via-cream to-gold/10 p-5 text-center">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-900 text-gold shadow-sm">
              <svg className="h-6 w-6 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
              </svg>
            </div>
            <div>
              <p className="font-display text-base font-bold text-teal-950">
                Janaseva Ashrama · Turahalli, Bengaluru
              </p>
              <p className="mt-1 max-w-md text-xs text-teal-950/75 leading-relaxed">
                {shouldLoadMap
                  ? "Loading interactive campus map…"
                  : "Tap below to load the interactive campus map and turn-by-turn directions."}
              </p>
            </div>
            {!shouldLoadMap && (
              <button
                type="button"
                onClick={() => {
                  setShouldLoadMap(true);
                  track("maps_interaction", { action: "manual_load", origin: originLabel || "campus" });
                }}
                className="focus-ring rounded-xl bg-teal-900 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-teal-800 cursor-pointer"
              >
                Load Interactive Campus Map
              </button>
            )}
          </div>
        ) : null}

        {shouldLoadMap && (
          <iframe
            key={activeEmbedUrl}
            title={`Janaseva Ashrama Interactive ${mapMode === "google" ? "Google" : "Street"} Map - Turahalli, Bengaluru`}
            src={activeEmbedUrl}
            className={`relative z-10 h-full w-full border-0 transition-opacity duration-300 ${
              iframeLoaded ? "opacity-100" : "opacity-0"
            }`}
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            onLoad={() => setLoadedSrc(activeEmbedUrl)}
          />
        )}

        {iframeLoaded && mapMode === "street" && (
          <div className="pointer-events-none absolute left-3 bottom-3 z-20 rounded-xl bg-teal-950/90 px-3 py-1.5 text-[11px] font-bold text-white shadow-md ring-1 ring-white/15">
            📍 Janaseva Ashrama · Turahalli ({SITE.mapsPlusCodeShort})
          </div>
        )}
      </div>

      {/* Bottom Action Bar & Address Details */}
      <div className="space-y-3 border-t border-teal-900/10 bg-white px-4 py-3.5 sm:px-5">
        {!isCompact && (
          <div className="flex flex-col gap-1 text-xs text-teal-950/80 sm:flex-row sm:items-center sm:justify-between">
            <p className="leading-relaxed">
              <strong className="text-teal-950">Address:</strong> {address}
            </p>
            <p className="shrink-0 font-semibold text-teal-900 sm:ml-4">
              {hours}
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              track("maps_interaction", { action: "directions", origin: originLabel || "campus" });
              trackContactAction("directions", originLabel || "campus");
            }}
            className="focus-ring inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-teal-900 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-teal-800"
          >
            <svg className="h-4 w-4 fill-current text-gold shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21.71 11.29l-9-9a1 1 0 0 0-1.42 0l-9 9a1 1 0 0 0 0 1.42l9 9a1 1 0 0 0 1.42 0l9-9a1 1 0 0 0 0-1.42zM14 14.5V12h-4v3H8v-4a1 1 0 0 1 1-1h5V7.5l3.5 3.5-3.5 3.5z" />
            </svg>
            <span>Get Directions (GPS)</span>
          </a>

          <a
            href={primaryMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              track("maps_interaction", { action: "open_place", origin: originLabel || "campus" });
              trackContactAction("directions", `${originLabel || "campus"}_place`);
            }}
            className="focus-ring inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-teal-900/20 bg-cream/60 px-3.5 py-2 text-xs font-bold text-teal-950 transition hover:bg-sand/70"
          >
            <span>Open in Google Maps ↗</span>
          </a>

          <a
            href={SITE.appleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("maps_interaction", { action: "apple_maps", origin: originLabel || "campus" })}
            className="focus-ring inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-teal-900/15 bg-white px-3.5 py-2 text-xs font-semibold text-teal-900 transition hover:bg-cream/60"
          >
            <span>Apple Maps ↗</span>
          </a>

          <a
            href={SITE.mapsWriteReviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("maps_interaction", { action: "write_review", origin: originLabel || "campus" })}
            className="focus-ring inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-950 transition hover:bg-amber-100"
          >
            <span>Leave a Review ★</span>
          </a>

          <button
            type="button"
            onClick={() => handleCopy(address, "address")}
            className="focus-ring inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-teal-900/15 bg-white px-3.5 py-2 text-xs font-semibold text-teal-900 transition hover:bg-cream/60 cursor-pointer"
          >
            <span>{copiedKey === "address" ? "✓ Address Copied" : "Copy Address"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
