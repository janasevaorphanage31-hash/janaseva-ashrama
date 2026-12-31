"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { ArrowRight, Heart, X } from "lucide-react";
import { useCart } from "./CartProvider";
import { formatINR } from "@/lib/site";
import { track } from "@/lib/track";

const URGENT_PRESETS = [
  { amount: 101, label: "₹101", sublabel: "1 Meal", isPopular: true },
  { amount: 251, label: "₹251", sublabel: "Day Care" },
  { amount: 501, label: "₹501", sublabel: "Arogya" },
  { amount: 1001, label: "₹1,001", sublabel: "Week Ration" },
  { amount: 2501, label: "₹2,501", sublabel: "Feast 25" },
];

export function UrgentDonationBar() {
  const pathname = usePathname();
  const { openBottomDonate, setDedicatedAmount, isBottomDonateOpen, count, total } = useCart();
  const [minimized, setMinimized] = useState(false);
  const [activePreset, setActivePreset] = useState<number>(() => (total > 0 ? total : 2501));
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  // Auto-hide when at the top of the homepage hero on desktop to avoid blocking hero donation deck
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const isPast = window.scrollY > 480;
          setScrolledPastHero((prev) => (prev !== isPast ? isPast : prev));
          ticking = false;
        });
        ticking = true;
      }
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Auto-hide on admin, checkout, donate, give, supporter-form, or when bottom donation drawer is open
  if (
    pathname?.startsWith("/admin") ||
    pathname === "/checkout" ||
    pathname === "/donate" ||
    pathname === "/give" ||
    pathname === "/supporter-form" ||
    isBottomDonateOpen
  ) {
    return null;
  }

  // When basket is empty and user is still at the top hero section, keep desktop/mobile hero unobstructed
  if (total === 0 && !scrolledPastHero) {
    return null;
  }

  const handlePresetClick = (amount: number) => {
    setActivePreset(amount);
    track("urgent_bar_preset_select", { amount });
    setDedicatedAmount(amount);
    openBottomDonate(amount);
  };

  const handleDonateNow = () => {
    const targetAmt = total > 0 ? total : activePreset;
    track("urgent_bar_donate_click", { amount: targetAmt });
    setDedicatedAmount(targetAmt);
    openBottomDonate(targetAmt);
  };

  // If minimized by user on mobile, show an unobtrusive floating badge
  if (minimized) {
    return (
      <aside
        aria-label="Reopen urgent donation bar"
        className={`fixed z-50 no-print bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] md:bottom-5 right-3 ${
          total > 0 ? "block" : "hidden md:block"
        }`}
      >
        <button
          type="button"
          onClick={() => setMinimized(false)}
          className="focus-ring tap-scale flex items-center gap-1.5 rounded-full bg-saffron text-white px-3.5 py-2 text-xs font-black shadow-xl ring-2 ring-white/40 cursor-pointer animate-heartbeat"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-80" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-200" />
          </span>
          <span>{total > 0 ? `🛒 Basket: ${formatINR(total)}` : "⚡ Feed 25 Boys (₹11+)"}</span>
        </button>
      </aside>
    );
  }

  return (
    <aside
      aria-label="Floating Urgent Donation Bar"
      className={`mobile-urgent-bar no-print ${
        total > 0 ? "block" : "hidden md:block"
      }`}
    >
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 400, damping: 32 }}
        className="glass-dock relative overflow-hidden rounded-2xl md:rounded-[1.75rem] text-white p-2 sm:p-3"
      >
        {/* Ambient Glow */}
        <div className="pointer-events-none absolute -top-10 -left-10 h-32 w-32 rounded-full bg-saffron/20 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-amber-400/15 blur-2xl" />

        {/* CONDITION A: If items in basket, show Giving Basket + Checkout on Desktop / Mobile */}
        {total > 0 ? (
          <div className="relative flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-saffron text-xs font-black text-white shrink-0 shadow-md">
                {count}
              </span>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-amber-300 truncate">
                  Giving Basket: {formatINR(total)}
                </p>
                <p className="text-[10px] text-white/70 truncate hidden xs:block">
                  100% Direct Allocation to 25 Resident Children · Form 10AC 80G Tax Exemption
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                href={`/checkout?amount=${total}`}
                rel="nofollow"
                className="focus-ring tap-scale inline-flex items-center gap-1.5 rounded-xl sm:rounded-2xl bg-gradient-to-r from-saffron to-amber-600 px-4 sm:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-black uppercase tracking-wider text-white shadow-lg hover:brightness-110 transition active:scale-95"
              >
                <span>Checkout Now</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={() => setMinimized(true)}
                aria-label="Minimize bar"
                className="text-white/60 hover:text-white p-1 shrink-0 cursor-pointer"
                title="Minimize"
              >
                <X className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          /* CONDITION B: Zero basket items, show Auspicious Shagun Presets + Donate CTA */
          <div className="relative flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-4">
            {/* Urgency Status Indicator */}
            <div className="flex items-center justify-between w-full sm:w-auto gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="relative flex h-2.5 w-2.5 shrink-0">
                  <span className="animate-beacon absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-90"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                </span>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-md bg-red-500/30 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-red-300">
                      LIVE NEED
                    </span>
                    <span className="text-xs font-bold text-white truncate">
                      Feed 25 Resident Children
                    </span>
                  </div>
                  <p className="text-[10px] text-white/70 hidden lg:block truncate">
                    Tonight&apos;s meals · Form 10AC 80G Tax Free
                  </p>
                </div>
              </div>

              {/* Mobile Dismiss/Minimize button */}
              <button
                type="button"
                onClick={() => setMinimized(true)}
                aria-label="Minimize urgent donation bar"
                className="sm:hidden text-white/60 hover:text-white p-1 shrink-0 cursor-pointer"
                title="Minimize"
              >
                <X className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
              </button>
            </div>

            {/* Quick Presets & Pulsing Donate Button */}
            <div className="flex items-center justify-between sm:justify-end gap-1.5 sm:gap-2.5 w-full sm:w-auto min-w-0">
              {/* Amount Presets with Official 5 Tiers */}
              <div className="flex items-center gap-1 min-w-0 flex-1 sm:flex-initial overflow-x-auto no-scrollbar py-0.5">
                <button
                  type="button"
                  onClick={() => openBottomDonate(4500, "food_one_day")}
                  className="focus-ring tap-scale shrink-0 rounded-xl px-2 sm:px-2.5 py-1.5 text-center transition cursor-pointer border bg-amber-500/20 text-amber-300 hover:bg-amber-500/35 border-amber-400/50 shadow-xs"
                  title="Official 5 Support Tiers"
                >
                  <span className="block text-[11px] sm:text-xs leading-none font-black whitespace-nowrap">🏛️ 5 Tiers</span>
                  <span className="hidden sm:block text-[8px] opacity-90 leading-tight mt-0.5 text-amber-200">
                    Official
                  </span>
                </button>
                {URGENT_PRESETS.map((p) => {
                  const isSelected = activePreset === p.amount;
                  return (
                    <button
                      key={p.amount}
                      type="button"
                      onClick={() => handlePresetClick(p.amount)}
                      className={`focus-ring tap-scale shrink-0 rounded-xl px-2 sm:px-2.5 py-1.5 text-center transition cursor-pointer border ${
                        isSelected
                          ? "bg-amber-400 text-teal-950 font-black border-amber-300 shadow-sm"
                          : "bg-white/10 text-white/90 hover:bg-white/20 font-bold border-white/10"
                      }`}
                    >
                      <span className="block text-[11px] sm:text-xs leading-none whitespace-nowrap">{p.label}</span>
                      <span className="hidden sm:block text-[8px] opacity-75 leading-tight mt-0.5">
                        {p.sublabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Pulsing Donate Button */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={handleDonateNow}
                className="focus-ring group flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 via-saffron to-saffron-dark px-3.5 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-black uppercase tracking-wider text-white shadow-[0_6px_20px_rgba(217,121,36,0.4),inset_0_1px_0_rgba(255,255,255,0.3)] hover:brightness-105 transition cursor-pointer whitespace-nowrap shrink-0"
              >
                <Heart className="h-3.5 w-3.5 fill-white/90 text-white shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>DONATE</span>
                <span className="tabular-nums hidden sm:inline text-[10px] opacity-95 font-bold">({formatINR(activePreset)})</span>
              </motion.button>

              {/* Desktop Dismiss/Minimize */}
              <button
                type="button"
                onClick={() => setMinimized(true)}
                aria-label="Minimize bar"
                className="hidden sm:flex h-7 w-7 items-center justify-center rounded-full text-white/55 hover:bg-white/10 hover:text-white transition shrink-0 ml-0.5 cursor-pointer"
                title="Minimize floating banner"
              >
                <X className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </aside>
  );
}
