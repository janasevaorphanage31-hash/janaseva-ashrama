"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { SiteContentMap } from "@/lib/site-content";
import { track } from "@/lib/track";
import { useCart } from "./CartProvider";
import { formatINR } from "@/lib/site";

export interface ShagunTier {
  amount: number;
  name: string;
  kannada: string;
  meaning: string;
  icon: string;
  isPopular?: boolean;
}

export interface HeroSchemeTier {
  amt: number;
  label: string;
  sub: string;
  badge?: string;
  image: string;
  impact: string;
  categoryId?: string;
  optionId?: string;
}

const HERO_SHAGUN_TIERS: HeroSchemeTier[] = [
  {
    amt: 1800,
    label: "Clothes · 3 Boys",
    sub: "Festive & daily cotton sets",
    image: "/media/real-clothes-uniforms-gift.jpg",
    impact: "Complete cotton clothing sets and festival wear for 3 resident boys",
    categoryId: "cloth_one_set",
    optionId: "3_children",
  },
  {
    amt: 2500,
    label: "1 Meal · 25 Boys",
    sub: "Hot lunch with sweet payasam",
    image: "/media/real-warm-milk-mugs.jpg",
    impact: "Steaming hot lunch feast with rice, sambar, fresh curd & sweet payasam for all 25 boys",
    categoryId: "food_one_day",
    optionId: "one_time",
  },
  {
    amt: 3000,
    label: "2 Meals · 25 Boys",
    sub: "Lunch & dinner for all 25 boys",
    image: "/media/real-tiffin-bottles-kit.jpg",
    impact: "2 full hot meals (lunch and dinner) for all 25 resident boys",
    categoryId: "food_one_day",
    optionId: "two_times",
  },
  {
    amt: 4500,
    label: "Full Day · 25 Boys",
    sub: "All 4 meals (Breakfast to Dinner)",
    badge: "Most Chosen ⭐",
    image: "/media/hero-star-hearts.jpg",
    impact: "Wholesome 4-meal Annadana (breakfast, lunch, evening snacks & dinner) for all 25 boys",
    categoryId: "food_one_day",
    optionId: "all_children",
  },
  {
    amt: 6000,
    label: "Month Ration · 4 Boys",
    sub: "Rice, dal, milk & vegetables",
    badge: "Monthly Care",
    image: "/media/real-ration-groceries.jpg",
    impact: "Essential 1-month kitchen groceries, toor dal, fresh vegetables & milk for 4 resident boys",
    categoryId: "food_one_month",
    optionId: "4_children",
  },
  {
    amt: 7500,
    label: "Non-Veg Feast · 25 Boys",
    sub: "Biryani Rice, Kabab & Egg",
    badge: "Special Feast 🍗",
    image: "/media/non-veg-biryani-feast.jpg?v=2",
    impact: "Special 1-time feast for all 25 boys with aromatic chicken Biryani rice, crispy chicken Kababs, and boiled eggs",
    categoryId: "food_one_day",
    optionId: "non_veg_feast",
  },
];

const HERO_QUICK_PRESETS = [11, 21, 51, 101, 251, 501, 1001, 2501, 5001, 7500];

function getCustomImpact(amt: number): string {
  if (amt <= 0) {
    return "Choose any amount to sponsor food, education, and daily care for 25 resident boys.";
  }
  if (amt < 20) {
    return `Your sacred contribution of ${formatINR(amt)} provides 1 warm glass of pure morning cow milk for 1 growing boy.`;
  }
  if (amt < 50) {
    return `Your sacred contribution of ${formatINR(amt)} provides fresh bananas & seasonal orchard fruits for the boys.`;
  }
  if (amt < 100) {
    return `Your sacred contribution of ${formatINR(amt)} covers hot breakfast (idlis, sambar & chutney) for the boys.`;
  }
  if (amt < 250) {
    return `Your sacred contribution of ${formatINR(amt)} provides a wholesome hot lunch for resident boys.`;
  }
  if (amt < 1000) {
    return `Your sacred contribution of ${formatINR(amt)} covers fresh kitchen vegetables, toor dal & pediatric care for the boys.`;
  }
  if (amt < 2500) {
    return `Your generous sponsorship of ${formatINR(amt)} covers hot breakfast and evening nutrition for all 25 resident boys.`;
  }
  if (amt < 4500) {
    return `Your generous sponsorship of ${formatINR(amt)} covers steaming hot lunch or dinner feasts with sambar, rice & sweet payasam for 25 boys.`;
  }
  if (amt < 7500) {
    return `Your noble sponsorship of ${formatINR(amt)} covers complete 4-meal Annadana, grocery support & care for all 25 resident boys.`;
  }
  return `Your royal sponsorship of ${formatINR(amt)} provides a grand Non-Veg Feast (Chicken Biryani Rice, Crispy Kababs & Boiled Eggs) or comprehensive care for all 25 resident boys.`;
}

export function CinematicHero({ content }: { content?: Partial<SiteContentMap> }) {
  const router = useRouter();
  const { openBottomDonate, setDedicatedAmount, hydrated, total } = useCart();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [videoEnabled, setVideoEnabled] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [fitMode, setFitMode] = useState<"cover" | "contain">("cover");

  // Dynamically derive 5 Scheme Cards from Admin CMS content.supportTiers
  const heroTiers: HeroSchemeTier[] = useMemo(() => {
    const tiers = content?.supportTiers;
    if (!tiers || tiers.length === 0) return HERO_SHAGUN_TIERS;

    const foodDay = tiers.find((t) => t.id === "food_one_day");
    const foodMonth = tiers.find((t) => t.id === "food_one_month");
    const cloth = tiers.find((t) => t.id === "cloth_one_set");

    const optCloth3 = cloth?.options?.find((o) => o.id === "3_children") || cloth?.options?.[2] || cloth?.options?.[0];
    const optFood1 = foodDay?.options?.find((o) => o.id === "one_time") || foodDay?.options?.[2];
    const optFood2 = foodDay?.options?.find((o) => o.id === "two_times") || foodDay?.options?.[1];
    const optFoodFull = foodDay?.options?.find((o) => o.id === "all_children") || foodDay?.options?.[0];
    const optRation4 = foodMonth?.options?.find((o) => o.id === "4_children") || foodMonth?.options?.[0];
    const optNonVeg = foodDay?.options?.find((o) => o.id === "non_veg_feast");

    return [
      {
        amt: optCloth3?.amount || 1800,
        label: optCloth3?.label ? `Clothes · ${optCloth3.label.replace(" (1 Set Cloth)", "")}` : "Clothes · 3 Boys",
        sub: optCloth3?.subLabel || "Festive & daily cotton sets",
        image: cloth?.imageUrl || "/media/real-clothes-uniforms-gift.jpg",
        impact: cloth?.desc || "Complete cotton clothing sets and festival wear for resident boys",
        categoryId: "cloth_one_set",
        optionId: optCloth3?.id || "3_children",
      },
      {
        amt: optFood1?.amount || 2500,
        label: optFood1?.label || "1 Meal · 25 Boys",
        sub: optFood1?.subLabel || "Hot lunch with sweet payasam",
        image: foodDay?.imageUrl || "/media/real-warm-milk-mugs.jpg",
        impact: "Steaming hot lunch feast with rice, sambar, fresh curd & sweet payasam for all 25 boys",
        categoryId: "food_one_day",
        optionId: optFood1?.id || "one_time",
      },
      {
        amt: optFood2?.amount || 3000,
        label: optFood2?.label || "2 Meals · 25 Boys",
        sub: optFood2?.subLabel || "Lunch & dinner for all 25 boys",
        image: "/media/real-tiffin-bottles-kit.jpg",
        impact: "2 full hot meals (lunch and dinner) for all 25 resident boys",
        categoryId: "food_one_day",
        optionId: optFood2?.id || "two_times",
      },
      {
        amt: optFoodFull?.amount || 4500,
        label: optFoodFull?.label ? optFoodFull.label.replace(" (All Children)", " · 25 Boys") : "Full Day · 25 Boys",
        sub: optFoodFull?.subLabel || "All 4 meals (Breakfast to Dinner)",
        badge: "Most Chosen ⭐",
        image: "/media/hero-star-hearts.jpg",
        impact: foodDay?.desc || "Wholesome 4-meal Annadana (breakfast, lunch, evening snacks & dinner) for all 25 boys",
        categoryId: "food_one_day",
        optionId: optFoodFull?.id || "all_children",
      },
      {
        amt: optRation4?.amount || 6000,
        label: optRation4?.label ? `Month Ration · ${optRation4.label.replace(" (1 Month)", "")}` : "Month Ration · 4 Boys",
        sub: optRation4?.subLabel || "Rice, dal, milk & vegetables",
        badge: "Monthly Care",
        image: foodMonth?.imageUrl || "/media/real-ration-groceries.jpg",
        impact: foodMonth?.desc || "Essential 1-month kitchen groceries, toor dal, fresh vegetables & milk for resident boys",
        categoryId: "food_one_month",
        optionId: optRation4?.id || "4_children",
      },
      {
        amt: optNonVeg?.amount || 7500,
        label: "Non-Veg Feast · 25 Boys",
        sub: optNonVeg?.subLabel || "Biryani Rice, Kabab & Egg",
        badge: "Special Feast 🍗",
        image: "/media/non-veg-biryani-feast.jpg?v=2",
        impact: "Special 1-time feast for all 25 boys with aromatic chicken Biryani rice, crispy chicken Kababs, and boiled eggs",
        categoryId: "food_one_day",
        optionId: optNonVeg?.id || "non_veg_feast",
      },
    ];
  }, [content?.supportTiers]);

  // Sponsor 25 Boys Scheme State (Anchored at ₹4,500 flagship Full Day Food)
  const defaultAmt = heroTiers.find((t) => t.badge?.includes("⭐"))?.amt || 4500;
  const [selectedAmt, setSelectedAmt] = useState<number>(defaultAmt);
  const [customAmt, setCustomAmt] = useState<string>("");
  const [hasSyncedCartOnce, setHasSyncedCartOnce] = useState(false);

  const rawPoster = content?.heroPosterUrl;
  const basePoster = rawPoster?.split("?")[0];
  const isCustomPoster = Boolean(
    basePoster &&
      basePoster !== "/media/poster-desktop.webp" &&
      basePoster !== "/media/poster-mobile.webp"
  );
  const desktopPoster = isCustomPoster ? rawPoster! : "/media/poster-desktop.webp?v=2";
  const mobilePoster = isCustomPoster ? rawPoster! : "/media/poster-mobile.webp?v=2";
  const videoSrc = content?.heroVideoUrl || "/media/ashrama_video.mp4";

  const [prevVideoSrc, setPrevVideoSrc] = useState(videoSrc);
  if (prevVideoSrc !== videoSrc) {
    setPrevVideoSrc(videoSrc);
    setVideoReady(false);
  }

  // Synchronize Hero selected scheme with global cart amount ONCE on initial hydration
  // Decoupled from continuous input typing to prevent erasing custom numbers
  if (hydrated && !hasSyncedCartOnce) {
    setHasSyncedCartOnce(true);
    if (total >= 10) {
      setSelectedAmt(total);
      if (!heroTiers.some((t) => t.amt === total)) {
        setCustomAmt(String(total));
      }
    }
  }

  useEffect(() => {
    track("hero_view", { type: "cinematic_video_hero" });
  }, []);

  // Poster-first on mobile (<768px) and Data Saver connections to eliminate 1.98 MB eager video download;
  // auto-enable smoothly on desktop after LCP poster paints.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const navConn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (navConn?.saveData) return;
    const isDesktop = window.matchMedia("(min-width: 768px)").matches;
    if (!isDesktop) return;
    const timer = window.setTimeout(() => {
      setVideoEnabled(true);
    }, 450);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!videoEnabled) return;
    const timer = window.setTimeout(() => {
      if (videoRef.current) {
        if (videoRef.current.readyState >= 2) {
          setVideoReady(true);
        }
        videoRef.current.play().catch(() => {});
      }
    }, 150);
    return () => window.clearTimeout(timer);
  }, [videoSrc, videoEnabled]);

  const toggleSound = () => {
    if (!videoEnabled) {
      setVideoEnabled(true);
      setIsMuted(false);
      return;
    }
    if (!videoRef.current) return;
    const nextMuted = !isMuted;
    videoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const effectiveAmount = customAmt && Number(customAmt) > 0 ? Number(customAmt) : selectedAmt;
  const activeTier = !customAmt ? heroTiers.find((t) => t.amt === effectiveAmount) : undefined;

  const handleHeroDonate = () => {
    const finalAmt = customAmt && Number(customAmt) >= 10 ? Number(customAmt) : (selectedAmt >= 10 ? selectedAmt : 2500);
    setDedicatedAmount(finalAmt);
    track("hero_quick_donate_click", {
      amount: finalAmt,
      tier: activeTier?.label || "Custom",
    });
    router.push(`/checkout?amount=${finalAmt}`);
  };

  return (
    <section
      aria-label="Janaseva Ashrama Introduction and Video"
      className="relative w-full max-w-full overflow-hidden bg-teal-950 flex flex-col text-white"
    >
      {/* ── 1. FULL-WIDTH 100% UNOBSTRUCTED CINEMATIC VIDEO VIEWPORT ── */}
      <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] md:h-[50svh] lg:h-[54svh] min-h-[250px] max-h-[580px] overflow-hidden bg-black select-none flex items-center justify-center">
        {/* Ambient looping video (deferred until after LCP on desktop; tap-to-play on mobile, always in DOM for crawlers) */}
        <video
          id="hero-video-player"
          key={videoSrc}
          ref={videoRef}
          src={videoSrc}
          poster={mobilePoster}
          title="Daily Annadana Prayers and Meals for 25 Boys at Janaseva Ashrama Bangalore"
          autoPlay={videoEnabled}
          muted={isMuted}
          loop
          playsInline
          preload={videoEnabled ? "metadata" : "none"}
          onLoadedData={() => setVideoReady(true)}
          onCanPlay={() => setVideoReady(true)}
          onPlaying={() => setVideoReady(true)}
          className={`absolute inset-0 z-0 h-full w-full ${
            fitMode === "contain" ? "object-contain" : "object-cover object-center"
          }`}
        />

        {/* Responsive srcset picks 72KB poster-mobile.webp on <768px without downloading desktop poster */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={mobilePoster}
          srcSet={isCustomPoster ? undefined : `${mobilePoster} 800w, ${desktopPoster} 1280w`}
          sizes={isCustomPoster ? undefined : "100vw"}
          alt="Authentic Annadana food preparation and prayers for 25 boys at Janaseva Ashrama Bangalore"
          fetchPriority="high"
          loading="eager"
          decoding="async"
          className={`absolute inset-0 z-[1] h-full w-full ${
            fitMode === "contain" ? "object-contain" : "object-cover object-center"
          } transition-opacity duration-700 ${
            videoReady ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
        />

        {/* Vignette Gradients */}
        <div className="absolute inset-x-0 top-0 z-10 h-20 sm:h-24 bg-gradient-to-b from-black/70 via-black/30 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 z-10 h-20 sm:h-24 bg-gradient-to-t from-teal-950 via-teal-950/60 to-transparent pointer-events-none" />

        {/* Top Floating Controls */}
        <div className="absolute inset-x-0 top-2.5 sm:top-4 z-20 mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 pointer-events-auto">
          {/* Live Kitchen Beacon */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 rounded-full bg-black/65 px-2.5 sm:px-4 py-1.5 text-[10px] sm:text-xs font-bold text-white backdrop-blur border border-white/20 shadow-lg">
            <span className="relative flex h-2 w-2 sm:h-2.5 sm:w-2.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-80"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 sm:h-2.5 sm:w-2.5 bg-red-500"></span>
            </span>
            <span className="uppercase tracking-wider truncate sm:hidden">Live Feed · 25 Boys</span>
            <span className="hidden sm:inline uppercase tracking-wider truncate">Live Ashrama Feed · 25 Resident Boys</span>
          </div>

          {/* Action Controls: Video Play (Mobile), Fit Mode & Sound Toggle */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {!videoEnabled && (
              <button
                type="button"
                onClick={() => setVideoEnabled(true)}
                className="focus-ring tap-scale md:hidden flex items-center gap-1 whitespace-nowrap shrink-0 rounded-full border border-amber-300/60 bg-teal-950/85 px-2.5 py-1.5 text-[11px] font-bold text-amber-200 shadow-lg transition cursor-pointer"
              >
                <span>▶ Live Video</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setFitMode((m) => (m === "cover" ? "contain" : "cover"))}
              title={fitMode === "cover" ? "Fit entire hall without cropping" : "Fill screen"}
              className="focus-ring tap-scale flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full border border-white/25 bg-black/75 px-2.5 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-bold text-white shadow-lg transition cursor-pointer"
            >
              <span>{fitMode === "cover" ? "🔍 Fit View" : "⛶ Fill"}</span>
            </button>

            <button
              type="button"
              onClick={toggleSound}
              aria-label={isMuted ? "Sound Off — unmute video" : "Sound On — mute video"}
              className="focus-ring tap-scale flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full border border-white/25 bg-black/75 px-2.5 sm:px-4 py-1.5 text-[11px] sm:text-xs font-bold text-white shadow-lg transition cursor-pointer"
            >
              {isMuted ? (
                <svg className="h-4 w-4 fill-current text-white/80" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27l4.73 4.73H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
                </svg>
              ) : (
                <svg className="h-4 w-4 fill-current text-amber-400" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
                </svg>
              )}
              <span className="hidden sm:inline">{isMuted ? "Sound Off" : "Sound On"}</span>
            </button>
          </div>
        </div>

        {/* Minimal Bottom Location Tag */}
        <div className="absolute inset-x-0 bottom-2.5 sm:bottom-3 z-20 mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 flex items-center justify-between text-[10px] sm:text-xs text-white/80 pointer-events-none">
          <span className="rounded-lg bg-black/60 px-2.5 py-1 backdrop-blur border border-white/10 font-medium truncate max-w-[70%] sm:max-w-none">
            📍 Turahalli, Bangalore · Chanting, Prayer &amp; Pure Annadana
          </span>
          <span className="hidden sm:inline-block rounded-lg bg-black/60 px-2.5 py-1 backdrop-blur border border-white/10 font-bold text-amber-300">
            Form 10AC 80G Tax Deductible
          </span>
        </div>
      </div>

      {/* ── 2. DYNAMIC MISSION HEADLINE STRIP ── */}
      <div id="hero-story" className="speakable-summary w-full bg-gradient-to-r from-teal-950 via-teal-900 to-teal-950 border-b border-teal-800/60 py-3 sm:py-3.5 px-4 text-center">
        <div className="mx-auto max-w-5xl">
          <h1 className="font-display text-base sm:text-lg md:text-xl font-bold tracking-normal text-white leading-snug">
            {content?.heroHeadline || "Pure Love, Wholesome Food & Education for 25 Boys"}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-teal-100/85 max-w-3xl mx-auto leading-relaxed">
            {content?.heroSubheadline ||
              "Janaseva Ashrama (ಜನಸೇವಾ ಅನಾಥಾಶ್ರಮ) — Govt JJ Act registered orphanage & Anathashrama in Turahalli, Bengaluru with Form 10AC 80G tax relief."}
          </p>
        </div>
      </div>

      {/* ── 3. ECOMMERCE DONATION SALES DECK: SPONSOR 25 BOYS SCHEME AMOUNTS WITH PHOTO BACKGROUNDS ── */}
      <div className="w-full bg-gradient-to-b from-teal-900 via-teal-950 to-teal-950 py-4 sm:py-6 px-3 sm:px-6 lg:px-8 border-b border-white/10">
        <div className="mx-auto max-w-4xl rounded-3xl bg-teal-900/60 p-3.5 sm:p-5 border border-white/20 shadow-2xl">
          {/* Interactive Sponsor 25 Boys Scheme Cards with Photo Backgrounds */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-amber-200 flex items-center gap-1.5">
                <span>🏛️</span>
                <span>Select Sponsorship Scheme &amp; Amount:</span>
              </label>
              <span className="text-[11px] font-semibold text-emerald-300">
                100% Direct Allocation to 25 Boys
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-2.5">
              {heroTiers.map((tier, idx) => {
                const isSelected = effectiveAmount === tier.amt && !customAmt;
                const isLastOnMobile = idx === heroTiers.length - 1;
                return (
                  <button
                    key={tier.amt}
                    type="button"
                    onClick={() => {
                      setSelectedAmt(tier.amt);
                      setCustomAmt("");
                      setDedicatedAmount(tier.amt);
                    }}
                    className={`group relative overflow-hidden p-2.5 sm:p-3 rounded-2xl text-left transition-all border cursor-pointer tap-scale flex flex-col justify-between min-h-[92px] sm:min-h-[108px] ${
                      isLastOnMobile ? "col-span-2 sm:col-span-1" : "col-span-1"
                    } ${
                      isSelected
                        ? "border-amber-300 ring-2 ring-amber-300 shadow-xl shadow-orange-500/30 scale-[1.02]"
                        : "border-white/20 hover:border-amber-300/60"
                    }`}
                  >
                    {/* Authentic photo background */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={tier.image}
                      alt={tier.label}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                    {/* High-contrast gradient overlay so text is 100% legible */}
                    <div
                      className={`absolute inset-0 transition-colors ${
                        isSelected
                          ? "bg-gradient-to-t from-teal-950/95 via-teal-950/75 to-teal-950/40"
                          : "bg-gradient-to-t from-black/90 via-black/70 to-black/35 group-hover:from-black/85 group-hover:via-black/60"
                      }`}
                    />

                    {/* Optional Top Badge */}
                    <div className="relative z-10 flex justify-end w-full">
                      {tier.badge && (
                        <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[9px] font-black uppercase text-teal-950 shadow leading-none">
                          {tier.badge}
                        </span>
                      )}
                    </div>

                    <div className="relative z-10 mt-auto">
                      <span className="font-display text-base sm:text-lg font-black block text-amber-300 drop-shadow-sm leading-none">
                        {formatINR(tier.amt)}
                      </span>
                      <span className="text-xs font-bold block leading-tight text-white drop-shadow-sm mt-1">
                        {tier.label}
                      </span>
                      <span className="text-[10px] block line-clamp-1 text-white/80 mt-0.5 leading-tight">
                        {tier.sub}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* ── QUICK IMPACT PRESETS & DONOR-FRIENDLY CARD (Image 1 UI/UX in Image 2) ── */}
            <div className="mt-4 rounded-3xl bg-white p-4 sm:p-5 md:p-6 shadow-2xl ring-1 ring-teal-900/10 space-y-3.5 text-teal-950">
              {/* Header with Title and Instant Donate Button from Image 1 */}
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-base sm:text-lg md:text-xl font-black text-teal-950 flex items-center gap-1.5">
                    <span>⚡</span>
                    <span>Quick Impact Presets</span>
                  </h3>
                  <p className="text-[11px] sm:text-xs text-teal-950/70 mt-0.5 font-medium">
                    Fast 1-tap contribution chips ideal for mobile donors.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleHeroDonate}
                  className="animate-heartbeat focus-ring px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-2xl bg-gradient-celebrate text-white text-[11px] sm:text-xs font-black uppercase tracking-wider shadow-lg glow-saffron hover:opacity-95 cursor-pointer flex items-center gap-1.5 tap-scale shrink-0"
                >
                  <span className="relative flex h-2 w-2">
                    <span className="animate-beacon absolute inline-flex h-full w-full rounded-full bg-white opacity-80" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-200" />
                  </span>
                  <span>Instant Donate 💝</span>
                </button>
              </div>

              {/* 1-Tap Preset Chips Grid from Image 1 */}
              <div className="flex flex-wrap gap-1.5 sm:gap-2 pt-0.5">
                {HERO_QUICK_PRESETS.map((amt) => {
                  const isChipActive = customAmt ? Number(customAmt) === amt : (!customAmt && effectiveAmount === amt);
                  return (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => {
                        setCustomAmt(String(amt));
                        setSelectedAmt(amt);
                        setDedicatedAmount(amt);
                      }}
                      className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-2xl text-xs font-black transition focus-ring active:scale-95 cursor-pointer ${
                        isChipActive
                          ? "bg-gradient-celebrate text-white shadow-md glow-saffron font-black scale-105 ring-2 ring-amber-400"
                          : "bg-cream text-teal-950 border border-teal-900/15 hover:bg-sand font-bold"
                      }`}
                    >
                      {formatINR(amt)}
                    </button>
                  );
                })}
              </div>

              {/* Custom Numeric Input with prominent ₹ and Clear button from Image 1 */}
              <div className="pt-1">
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="hero-custom-amount"
                    className="block text-[11px] sm:text-xs font-bold uppercase tracking-wider text-teal-900/70"
                  >
                    Or enter your own custom amount (₹10 to ₹5,00,000)
                  </label>
                  {customAmt && (
                    <button
                      type="button"
                      onClick={() => {
                        setCustomAmt("");
                        setSelectedAmt(defaultAmt);
                        setDedicatedAmount(defaultAmt);
                      }}
                      className="text-xs font-bold text-amber-700 hover:text-amber-900 underline cursor-pointer"
                    >
                      Reset to Tier
                    </button>
                  )}
                </div>
                <div className="flex items-center rounded-2xl border-2 border-teal-900/15 bg-cream px-3.5 sm:px-4 py-1.5 sm:py-2 focus-within:border-teal-800 transition">
                  <span className="font-display text-lg sm:text-xl font-black text-teal-900 mr-2 select-none">
                    ₹
                  </span>
                  <input
                    id="hero-custom-amount"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="Enter custom amount"
                    value={customAmt}
                    onChange={(e) => {
                      const cleaned = e.target.value.replace(/\D/g, "");
                      setCustomAmt(cleaned);
                      const num = Number(cleaned);
                      if (cleaned && num >= 10 && num <= 500000) {
                        setSelectedAmt(num);
                        setDedicatedAmount(num);
                      }
                    }}
                    className="w-full bg-transparent text-base sm:text-lg font-black text-teal-950 placeholder:text-teal-950/40 placeholder:font-normal outline-none"
                  />
                  {customAmt && (
                    <button
                      type="button"
                      onClick={() => {
                        setCustomAmt("");
                        setSelectedAmt(defaultAmt);
                        setDedicatedAmount(defaultAmt);
                      }}
                      className="shrink-0 text-xs font-bold text-teal-900/60 hover:text-teal-900 p-1 cursor-pointer"
                      title="Clear amount"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {/* High-Contrast Emotional Impact & 80G Tax Exemption Strip */}
              <div className="rounded-2xl bg-amber-50/90 p-3 sm:p-3.5 border border-amber-300/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-2xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xl select-none shrink-0">🌸</span>
                  <div className="min-w-0">
                    <span className="text-[11px] font-black uppercase tracking-wider text-amber-900 block">
                      Direct Impact for 25 Resident Boys:
                    </span>
                    <p className="text-xs text-teal-950 font-bold leading-snug">
                      {activeTier && !customAmt
                        ? activeTier.impact
                        : getCustomImpact(effectiveAmount)}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 self-start sm:self-auto rounded-lg bg-emerald-100 border border-emerald-300 px-2.5 py-1 text-[10px] font-black text-emerald-900 shadow-2xs">
                  Form 10AC · 100% Tax Deductible (80G)
                </div>
              </div>

              {/* Finger-First Primary Donation CTA & Secondary Links */}
              <div className="pt-1 flex flex-col sm:flex-row items-center gap-2 sm:gap-2.5">
                <button
                  type="button"
                  onClick={handleHeroDonate}
                  className="focus-ring tap-scale w-full sm:flex-1 py-3.5 sm:py-4 px-5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 hover:from-amber-500 hover:to-orange-600 text-teal-950 font-black text-xs sm:text-sm uppercase tracking-wider shadow-xl shadow-orange-500/25 transition active:scale-95 cursor-pointer flex items-center justify-center gap-2 animate-heartbeat"
                >
                  <span>FEED 25 BOYS · {formatINR(effectiveAmount)}</span>
                  <span>💝 →</span>
                </button>

                <a
                  href="#official-tiers"
                  className="focus-ring tap-scale w-full sm:w-auto py-3 sm:py-4 px-4 rounded-2xl bg-teal-950 hover:bg-teal-900 text-white font-black text-xs sm:text-sm text-center transition flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
                >
                  <span>🏛️ Sponsor 25 Boys</span>
                  <span className="rounded bg-amber-400 text-teal-950 text-[9px] px-1 py-0.2 font-black uppercase">90% Focus</span>
                </a>

                <Link
                  href="/celebrate-birthday"
                  className="focus-ring tap-scale w-full sm:w-auto py-3 sm:py-4 px-4 rounded-2xl bg-sand/60 hover:bg-sand border border-teal-900/15 text-teal-950 font-black text-xs sm:text-sm text-center transition flex items-center justify-center gap-1.5"
                >
                  <span>Celebrate Birthday</span>
                  <span>🎂</span>
                </Link>
              </div>

              {/* Trust Guarantees Footer */}
              <div className="pt-2 border-t border-teal-900/10 grid grid-cols-3 gap-2 text-center text-[10px] sm:text-xs text-teal-950/80 font-bold">
                <span className="flex items-center justify-center gap-1">
                  <span className="text-emerald-600 font-black">✓</span> Instant WhatsApp Receipt
                </span>
                <span className="flex items-center justify-center gap-1">
                  <span className="text-emerald-600 font-black">✓</span> Govt Reg: KA18CH0242
                </span>
                <span className="flex items-center justify-center gap-1">
                  <span className="text-emerald-600 font-black">✓</span> 100% Tax Free 80G
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

