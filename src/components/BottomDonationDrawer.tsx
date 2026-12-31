"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Drawer } from "vaul";
import { motion } from "motion/react";
import { ArrowRight, Check, ClipboardList, Landmark, X, Zap } from "lucide-react";
import { useCart } from "./CartProvider";
import { formatINR, BANK_DETAILS, SITE } from "@/lib/site";
import { SUPPORTER_CATEGORIES } from "@/lib/supporter-form";
import { numberToIndianWords } from "@/lib/number-words";
import { track } from "@/lib/track";
import { trackInitiateCheckout } from "@/lib/tracking";

const QUICK_AMOUNTS = [
  { amount: 101, label: "₹101 Punya Meal", subtitle: "Full hot lunch for 1 boy", isPopular: false },
  { amount: 251, label: "₹251 Vidya Kit", subtitle: "Full notebooks & school stationery" },
  { amount: 501, label: "₹501 Arogya & Seva", subtitle: "3 days meals & pediatric care for 1 boy" },
  { amount: 1001, label: "₹1,001 Anna Daata", subtitle: "1 week fresh vegetables & groceries" },
  { amount: 1501, label: "₹1,501 Breakfast for 25", subtitle: "Hot idli-sambar & morning milk for all 25 boys" },
  { amount: 2501, label: "₹2,501 Fruit Feast & Milk", subtitle: "Fresh fruits, evening snacks & pure cow milk" },
  { amount: 3501, label: "₹3,501 Festive Special Lunch", subtitle: "Sweet payasam & festive feast for all 25 boys", isPopular: false },
  { amount: 7500, label: "🍗 ₹7,500 Non-Veg Feast", subtitle: "Biryani rice, kababs & eggs for 25 boys", isPopular: true },
  { amount: 7501, label: "₹7,501 Full Day 24-Hr Annadana", subtitle: "All 4 meals (breakfast, lunch, snacks & dinner)" },
  { amount: 15000, label: "₹15,000 Monthly Vidya", subtitle: "1 month schooling, books & tutoring for boys" },
  { amount: 30000, label: "₹30,000 Patron Seva", subtitle: "Comprehensive ashrama sponsorship & care" },
];

export function BottomDonationDrawer() {
  const router = useRouter();
  const pathname = usePathname();
  const isCheckoutRoute = pathname === "/checkout" || pathname === "/donate" || pathname === "/give";
  const {
    isBottomDonateOpen,
    closeBottomDonate,
    donateInitialAmount,
    donateInitialTierId,
    donateInitialPurpose,
    donateInitialOccasion,
    setDedicatedAmount,
    total,
  } = useCart();

  const quickAmounts = QUICK_AMOUNTS;

  const [selectedAmount, setSelectedAmount] = useState<number>(() => (total > 0 ? total : 2500));
  const [customInput, setCustomInput] = useState<string>("");
  const [frequency, setFrequency] = useState<"onetime" | "daily" | "weekly" | "monthly" | "yearly">("onetime");
  const [activeTab, setActiveTab] = useState<"quick" | "tiers" | "bank">("quick");
  const [selectedTierOption, setSelectedTierOption] = useState<{ categoryId: string; optionId: string }>({
    categoryId: "food_one_day",
    optionId: "all_children",
  });
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const drawerRef = useRef<HTMLDivElement>(null);

  const [prevInitialAmount, setPrevInitialAmount] = useState(donateInitialAmount);
  const [prevInitialTierId, setPrevInitialTierId] = useState(donateInitialTierId);
  const [prevIsOpen, setPrevIsOpen] = useState(isBottomDonateOpen);

  // Sync initial amount if passed or if drawer is opened fresh
  if (
    isBottomDonateOpen !== prevIsOpen ||
    donateInitialAmount !== prevInitialAmount ||
    donateInitialTierId !== prevInitialTierId
  ) {
    setPrevIsOpen(isBottomDonateOpen);
    setPrevInitialAmount(donateInitialAmount);
    setPrevInitialTierId(donateInitialTierId);

    if (isBottomDonateOpen) {
      const targetAmount =
        donateInitialAmount && donateInitialAmount > 0
          ? donateInitialAmount
          : total > 0
          ? total
          : 2500;
      setSelectedAmount(targetAmount);
      setCustomInput(String(targetAmount));
    }
    if (donateInitialTierId && donateInitialTierId !== "birthday_feast") {
      const cat = SUPPORTER_CATEGORIES.find((c) => c.id === donateInitialTierId);
      if (cat && cat.options.length > 0) {
        const matchingOpt = cat.options.find((o) => o.amount === donateInitialAmount) || cat.options[0];
        setSelectedTierOption({ categoryId: cat.id, optionId: matchingOpt.id });
        if (!donateInitialAmount || donateInitialAmount <= 0) {
          setSelectedAmount(matchingOpt.amount);
          setCustomInput(String(matchingOpt.amount));
        }
        setActiveTab("tiers");
      }
    }
  }

  // Handle ESC key
  useEffect(() => {
    if (isCheckoutRoute) {
      if (isBottomDonateOpen) closeBottomDonate();
      document.body.style.overflow = "";
      return;
    }
    if (!isBottomDonateOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeBottomDonate();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isBottomDonateOpen, closeBottomDonate, isCheckoutRoute]);

  if (isCheckoutRoute) return null;

  const currentAmount = customInput && Number(customInput) > 0 ? Number(customInput) : selectedAmount;
  const amountInWords = numberToIndianWords(currentAmount);

  const handleSelectQuick = (amount: number) => {
    setSelectedAmount(amount);
    setCustomInput(String(amount));
    setDedicatedAmount(amount);
    track("bottom_donate_quick_select", { amount });
  };

  const handleSelectTier = (categoryId: string, optionId: string, amount: number) => {
    setSelectedTierOption({ categoryId, optionId });
    setSelectedAmount(amount);
    setCustomInput(String(amount));
    setDedicatedAmount(amount);
    track("bottom_donate_tier_select", { categoryId, optionId, amount });
  };

  const handleProceedOnline = () => {
    setDedicatedAmount(currentAmount);
    closeBottomDonate();
    track("bottom_donate_proceed_online", { amount: currentAmount, frequency });
    window.trackVisitorAction?.("checkout_start", { amountInr: currentAmount });
    trackInitiateCheckout({
      value: currentAmount,
      currency: "INR",
      content_name: "Bottom Donation Drawer",
      num_items: 1,
    });
    const occasionQuery = donateInitialOccasion ? `&occasion=${encodeURIComponent(donateInitialOccasion)}` : "";
    const purposeQuery = donateInitialPurpose ? `&purpose=${encodeURIComponent(donateInitialPurpose)}` : "";
    let refParam = "";
    if (typeof window !== "undefined") {
      try {
        const storedRef = sessionStorage.getItem("antigravity_caller_ref") || localStorage.getItem("antigravity_caller_ref");
        if (storedRef && storedRef !== "DIRECT") {
          refParam = `&ref=${encodeURIComponent(storedRef)}`;
        }
      } catch {}
    }
    router.push(`/checkout?amount=${currentAmount}${frequency !== "onetime" ? `&freq=${frequency}` : ""}${occasionQuery}${purposeQuery}${refParam}`);
  };

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2500);
  };

  return (
    <Drawer.Root
      open={isBottomDonateOpen}
      onOpenChange={(next) => {
        if (!next) closeBottomDonate();
      }}
    >
      <Drawer.Portal>
        {/* Dark frosted backdrop scrim */}
        <Drawer.Overlay className="fixed inset-0 bg-teal-950/65 backdrop-blur-md no-print" />

        {/* Main iOS Draggable Drawer / Sheet Container */}
        <Drawer.Content
          ref={drawerRef}
          aria-labelledby="bottom-donate-title"
          className="fixed inset-x-0 bottom-0 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:bottom-6 w-full max-w-2xl max-h-[92vh] sm:max-h-[88vh] flex flex-col rounded-t-[2rem] sm:rounded-[2rem] bg-cream/98 backdrop-blur-2xl shadow-2xl border border-white/60 overflow-hidden outline-none no-print"
        >
        {/* Pull Handle & Header */}
        <div className="relative bg-gradient-to-br from-teal-950 via-teal-900 to-teal-950 text-white p-5 sm:p-6 pb-4">
          <div className="flex justify-center -mt-2 pb-3" aria-hidden="true">
            <Drawer.Handle className="h-1.5 w-11 rounded-full bg-white/35" />
          </div>

          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  Direct Sponsorship · 25 Resident Boys
                </span>
              </div>
              <Drawer.Title id="bottom-donate-title" className="font-display text-xl sm:text-2xl font-bold leading-tight">
                Empower a Child&apos;s Life Today
              </Drawer.Title>
              <Drawer.Description className="text-xs text-white/80 mt-1">
                100% Direct Allocation to Janaseva Ashrama (Makkala Ashraya Kendra) · Form 10AC 80G Tax Deductible
              </Drawer.Description>
            </div>

            <button
              type="button"
              onClick={closeBottomDonate}
              aria-label="Close donation panel"
              className="focus-ring flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/12 hover:bg-white/22 text-white transition cursor-pointer backdrop-blur-md"
            >
              <X className="h-4.5 w-4.5" strokeWidth={2.25} aria-hidden="true" />
            </button>
          </div>

          {/* iOS Sliding Segmented Control Tabs */}
          <div className="mt-4 flex rounded-2xl bg-white/10 p-1 border border-white/15 backdrop-blur-md">
            {(
              [
                { id: "quick", label: "Quick Impact", Icon: Zap },
                { id: "tiers", label: "Official 5 Tiers", Icon: ClipboardList },
                { id: "bank", label: "Bank Transfer", Icon: Landmark },
              ] as const
            ).map(({ id, label, Icon }) => {
              const isSelected = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`relative flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition-colors cursor-pointer ${
                    isSelected ? "text-teal-950 font-black" : "text-white/85 hover:text-white"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="drawerTabPill"
                      transition={{ type: "spring", stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-amber-400 shadow-sm"
                      aria-hidden="true"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                  <span className="relative z-10 whitespace-nowrap">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-sand/20">

          {/* Donation Frequency Selector: 5 Cadences */}
          <div className="rounded-2xl bg-white p-1 border border-teal-900/15 grid grid-cols-5 gap-1 shadow-xs">
            <button
              type="button"
              onClick={() => setFrequency("onetime")}
              className={`py-2 px-1 rounded-xl text-center font-bold transition cursor-pointer ${
                frequency === "onetime"
                  ? "bg-teal-900 text-white shadow-xs font-black"
                  : "text-teal-950/70 hover:bg-cream text-xs"
              }`}
            >
              <span className="block text-[11px] leading-tight">Once</span>
              <span className="block text-[8px] opacity-75">Single</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFrequency("daily");
                if (![11, 21, 51, 101].includes(currentAmount)) {
                  setSelectedAmount(21);
                  setCustomInput("21");
                }
              }}
              className={`py-2 px-1 rounded-xl text-center font-bold transition cursor-pointer ${
                frequency === "daily"
                  ? "bg-teal-900 text-white shadow-xs font-black"
                  : "text-teal-950/70 hover:bg-cream text-xs"
              }`}
            >
              <span className="block text-[11px] leading-tight">Daily</span>
              <span className="block text-[8px] text-amber-600 font-bold">₹11/d</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFrequency("weekly");
                if (![101, 251, 501, 1000].includes(currentAmount)) {
                  setSelectedAmount(251);
                  setCustomInput("251");
                }
              }}
              className={`py-2 px-1 rounded-xl text-center font-bold transition cursor-pointer ${
                frequency === "weekly"
                  ? "bg-teal-900 text-white shadow-xs font-black"
                  : "text-teal-950/70 hover:bg-cream text-xs"
              }`}
            >
              <span className="block text-[11px] leading-tight">Weekly</span>
              <span className="block text-[8px] text-amber-600 font-bold">Saptahik</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFrequency("monthly");
                if (![500, 1000, 1500, 2500].includes(currentAmount)) {
                  setSelectedAmount(1000);
                  setCustomInput("1000");
                }
              }}
              className={`py-2 px-1 rounded-xl text-center font-bold transition cursor-pointer relative ${
                frequency === "monthly"
                  ? "bg-gradient-to-r from-saffron to-amber-500 text-white shadow-xs font-black"
                  : "bg-amber-50 text-teal-950 hover:bg-amber-100 text-xs font-black border border-amber-300/60"
              }`}
            >
              <span className="block text-[11px] leading-tight">Monthly</span>
              <span className="block text-[8px] uppercase">★ Popular</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFrequency("yearly");
                if (![9600, 15000, 30000].includes(currentAmount)) {
                  setSelectedAmount(15000);
                  setCustomInput("15000");
                }
              }}
              className={`py-2 px-1 rounded-xl text-center font-bold transition cursor-pointer ${
                frequency === "yearly"
                  ? "bg-teal-900 text-white shadow-xs font-black"
                  : "text-teal-950/70 hover:bg-cream text-xs"
              }`}
            >
              <span className="block text-[11px] leading-tight">Yearly</span>
              <span className="block text-[8px] text-emerald-700 font-bold">80G Max</span>
            </button>
          </div>

          {frequency !== "onetime" && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 space-y-2.5 animate-in fade-in text-xs">
              <div className="flex items-center justify-between text-amber-950">
                <span className="font-bold">
                  {frequency === "daily"
                    ? "Daily Punya Presets:"
                    : frequency === "weekly"
                    ? "Weekly Saptahik Presets:"
                    : frequency === "monthly"
                    ? "Monthly Masa Presets:"
                    : "Annual 80G Presets:"}
                </span>
                <span className="font-display font-black text-sm">
                  {formatINR(currentAmount)} / {frequency === "daily" ? "day" : frequency === "weekly" ? "week" : frequency === "monthly" ? "month" : "year"}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {(frequency === "daily"
                  ? [11, 21, 51, 101]
                  : frequency === "weekly"
                  ? [101, 251, 501, 1000]
                  : frequency === "monthly"
                  ? [501, 1000, 2500, 5000]
                  : [9600, 15000, 30000, 60000]
                ).map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      setSelectedAmount(amt);
                      setCustomInput(String(amt));
                    }}
                    className={`py-2 px-1 rounded-xl text-center font-bold transition border cursor-pointer ${
                      currentAmount === amt
                        ? "bg-saffron text-white border-saffron shadow-xs font-black"
                        : "bg-white text-teal-950 border-amber-200 hover:bg-amber-100/50"
                    }`}
                  >
                    ₹{amt >= 1000 ? `${(amt / 1000).toFixed(amt % 1000 === 0 ? 0 : 1)}k` : amt}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-amber-900/80 leading-tight">
                Mandate debited {frequency} via UPI AutoPay (GPay/PhonePe/Paytm) or Cards. 80G tax receipt on every debit. Cancel anytime in 1 click.
              </p>
            </div>
          )}

          {/* TAB 1: QUICK IMPACT */}
          {activeTab === "quick" && (
            <div className="space-y-4">
              {/* Urgent Need Banner */}
              <div className="rounded-2xl bg-amber-500/15 border border-amber-500/30 p-3 flex items-center gap-2.5 text-xs shadow-2xs">
                <span className="text-xl shrink-0">🔥</span>
                <div className="text-[11px] leading-tight text-teal-950 font-medium">
                  <strong className="text-saffron-dark font-black uppercase tracking-wider block text-[10px]">Live Urgent Need:</strong>
                  6 unassigned evening meals for 25 boys in Bangalore · Even ₹11 gives fresh milk, ₹101 feeds 1 child tonight
                </div>
              </div>

              {/* Official 5 Tiers Quick Bridge */}
              <div className="flex items-center justify-between rounded-2xl bg-teal-900/10 p-2.5 px-3 border border-teal-900/15 text-xs">
                <span className="font-bold text-teal-950 flex items-center gap-1.5">
                  <span>🏛️</span>
                  <span>Sponsoring an Official Tier (₹4,500 - ₹9,600)?</span>
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab("tiers")}
                  className="font-black text-saffron-dark hover:underline cursor-pointer text-xs"
                >
                  View 5 Tiers →
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-teal-950/70 mb-2">
                  Select Impact Tier or Preset:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {quickAmounts.map((item) => {
                    const isSelected = currentAmount === item.amount;
                    return (
                      <button
                        key={item.amount}
                        type="button"
                        onClick={() => handleSelectQuick(item.amount)}
                        className={`p-3 rounded-2xl text-left border transition tap-scale cursor-pointer relative ${
                          isSelected
                            ? "bg-teal-900 text-white border-teal-900 shadow-md ring-2 ring-amber-400"
                            : "bg-white text-teal-950 border-teal-900/15 hover:border-teal-900/40 hover:bg-white"
                        }`}
                      >
                        {item.isPopular && (
                          <span className="absolute -top-2 right-2 rounded-full bg-amber-500 px-2 py-0.5 text-[9px] font-black uppercase text-teal-950 shadow">
                            Popular
                          </span>
                        )}
                        <span className={`block font-display text-base font-black ${isSelected ? "text-amber-300" : "text-teal-900"}`}>
                          {formatINR(item.amount)}
                        </span>
                        <span className="block text-xs font-bold mt-0.5">{item.label}</span>
                        <span className={`block text-[10px] mt-0.5 line-clamp-1 ${isSelected ? "text-white/75" : "text-teal-950/60"}`}>
                          {item.subtitle}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Input */}
              <div className="rounded-2xl bg-white p-4 border border-teal-900/15 shadow-xs">
                <label htmlFor="drawer-custom-amount" className="block text-xs font-bold uppercase tracking-wider text-teal-900/70 mb-1">
                  Or Enter Your Custom Amount (₹10 – ₹5,00,000):
                </label>
                <div className="flex items-center rounded-xl border-2 border-teal-900/20 bg-sand/30 px-3.5 focus-within:border-teal-800 transition">
                  <span className="font-display text-xl font-black text-teal-900">₹</span>
                  <input
                    id="drawer-custom-amount"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="Enter amount"
                    value={customInput}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "");
                      setCustomInput(val);
                      if (val) {
                        const num = Number(val);
                        setSelectedAmount(num);
                        if (num >= 10 && num <= 500000) {
                          setDedicatedAmount(num);
                        }
                      }
                    }}
                    className="w-full bg-transparent px-3 py-2.5 text-lg font-bold text-teal-900 outline-none"
                  />
                  {customInput && (
                    <button
                      type="button"
                      onClick={() => {
                        setCustomInput("");
                        setSelectedAmount(2500);
                        setDedicatedAmount(2500);
                      }}
                      className="text-xs font-bold text-teal-900/50 hover:text-teal-900 cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>

                {/* Quick Increment Chips */}
                <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                  <span className="text-[10px] font-bold text-teal-950/60 uppercase">Quick Add:</span>
                  {[100, 500, 1000, 2500].map((inc) => (
                    <button
                      key={inc}
                      type="button"
                      onClick={() => {
                        const next = currentAmount + inc;
                        setSelectedAmount(next);
                        setCustomInput(String(next));
                        setDedicatedAmount(next);
                      }}
                      className="rounded-lg bg-sand/50 hover:bg-teal-950 hover:text-white border border-teal-900/15 px-2.5 py-1 text-xs font-bold text-teal-950 transition cursor-pointer"
                    >
                      +{formatINR(inc)}
                    </button>
                  ))}
                </div>

                {/* Amount in words & 80G Tax Benefit */}
                {currentAmount > 0 && (
                  <div className="mt-3 space-y-1.5">
                    <p className="text-xs font-semibold text-teal-800 italic">
                      Amount in words: <span className="font-bold">{amountInWords}</span>
                    </p>
                    <div className="rounded-xl bg-emerald-50 p-2.5 border border-emerald-200/60 flex items-center justify-between text-[11px] text-emerald-950">
                      <span className="flex items-center gap-1 font-semibold">
                        <span>📜</span>
                        <span>80G Tax Saving: <strong>~{formatINR(Math.round(currentAmount * 0.15))}</strong></span>
                      </span>
                      <span className="text-[10px] text-emerald-800 font-bold">
                        Effective Net Cost: {formatINR(Math.max(0, currentAmount - Math.round(currentAmount * 0.15)))}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: OFFICIAL 5 SUPPORT TIERS */}
          {activeTab === "tiers" && (
            <div className="space-y-3">
              <p className="text-xs text-teal-950/75">
                Choose a sponsorship tier for our 25 resident boys:
              </p>
              {SUPPORTER_CATEGORIES.map((cat) => {
                const isCatActive = selectedTierOption.categoryId === cat.id;
                return (
                  <div
                    key={cat.id}
                    className={`rounded-2xl border p-4 transition ${
                      isCatActive
                        ? "bg-white border-teal-900 shadow-md ring-1 ring-teal-900/20"
                        : "bg-white/80 border-teal-900/15 hover:bg-white"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl" aria-hidden="true">{cat.icon}</span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="rounded bg-teal-950/10 px-1.5 py-0.5 text-[10px] font-black text-teal-900">
                              Tier {cat.index}
                            </span>
                            <h4 className="font-display text-sm font-bold text-teal-900">
                              {cat.title}
                            </h4>
                          </div>
                          <p className="text-[11px] text-amber-700 font-medium">{cat.kannadaTitle}</p>
                        </div>
                      </div>
                    </div>
                    <p className="mt-1.5 text-xs text-teal-950/70">{cat.desc}</p>

                    {/* Options inside category */}
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {cat.options.map((opt) => {
                        const isOptSelected =
                          selectedTierOption.categoryId === cat.id &&
                          selectedTierOption.optionId === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleSelectTier(cat.id, opt.id, opt.amount)}
                            className={`p-2.5 rounded-xl border text-left text-xs transition cursor-pointer ${
                              isOptSelected
                                ? "bg-teal-900 text-white border-teal-900 font-bold shadow-sm"
                                : "bg-sand/30 text-teal-950 border-teal-900/10 hover:bg-sand/60"
                            }`}
                          >
                            <span className={`block font-display font-black text-sm ${isOptSelected ? "text-amber-300" : "text-teal-900"}`}>
                              {formatINR(opt.amount)}
                            </span>
                            <span className="block font-bold text-[11px] leading-tight mt-0.5">
                              {opt.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 3: DIRECT BANK TRANSFER */}
          {activeTab === "bank" && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-teal-950 text-white p-5 shadow-md border border-amber-400/30">
                <div className="flex items-center justify-between pb-3 border-b border-white/15">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    Official Axis Bank Account
                  </span>
                  <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                    0% Commission
                  </span>
                </div>

                <div className="mt-4 space-y-3 text-xs">
                  <div>
                    <span className="text-[10px] text-white/60 uppercase">Beneficiary Name</span>
                    <p className="font-bold text-sm text-white">{BANK_DETAILS.accountName}</p>
                  </div>

                  {/* Verified Official Axis Bank UPI ID */}
                  <div className="rounded-xl bg-white/10 p-3 flex items-center justify-between gap-2 border border-white/10">
                    <div className="min-w-0">
                      <span className="text-[10px] text-white/60 uppercase block">Official Trust Axis Bank UPI ID</span>
                      <p className="font-mono text-xs sm:text-sm font-black text-amber-300 truncate">
                        {BANK_DETAILS.upiId}
                      </p>
                      <span className="text-[9px] text-emerald-300 font-bold block mt-0.5">
                        {BANK_DETAILS.merchantName} · Verified NGO (MCC 8398)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(BANK_DETAILS.upiId, "upi")}
                      className="shrink-0 px-3 py-1.5 rounded-lg bg-amber-400 text-teal-950 text-xs font-black hover:bg-amber-300 cursor-pointer transition shadow-xs"
                    >
                      {copiedField === "upi" ? "✓ Copied!" : "Copy UPI"}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-white/10 p-3">
                      <span className="text-[10px] text-white/60 uppercase block">Account Number</span>
                      <p className="font-mono text-base font-black text-amber-300 tracking-wider">
                        {BANK_DETAILS.accountNumber}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleCopy(BANK_DETAILS.accountNumber, "acc")}
                        className="mt-2 text-[11px] font-bold text-amber-300 underline hover:text-white cursor-pointer"
                      >
                        {copiedField === "acc" ? "✓ Copied!" : "Copy A/C No"}
                      </button>
                    </div>

                    <div className="rounded-xl bg-white/10 p-3">
                      <span className="text-[10px] text-white/60 uppercase block">IFSC Code</span>
                      <p className="font-mono text-base font-black text-amber-300 tracking-wider">
                        {BANK_DETAILS.ifscCode}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleCopy(BANK_DETAILS.ifscCode, "ifsc")}
                        className="mt-2 text-[11px] font-bold text-amber-300 underline hover:text-white cursor-pointer"
                      >
                        {copiedField === "ifsc" ? "✓ Copied!" : "Copy IFSC"}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-white/80 pt-1">
                    <div>
                      <span className="text-[10px] text-white/60 uppercase block">Bank & Branch</span>
                      <p className="font-medium">{BANK_DETAILS.bankName}, {BANK_DETAILS.branch}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-white/60 uppercase block">Account Type</span>
                      <p className="font-medium">{BANK_DETAILS.accountType}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-amber-50 p-4 border border-amber-200 text-xs text-amber-900 space-y-1">
                <p className="font-bold">After transferring via NetBanking, NEFT or UPI:</p>
                <p>
                  Please WhatsApp your transaction reference / UTR receipt to{" "}
                  <a
                    href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Namaste Janaseva Ashrama, I have made a direct bank transfer of donation.")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold underline text-teal-900"
                  >
                    +91 99803 59595 / 99452 23232
                  </a>{" "}
                  along with your PAN for official 80G tax receipt issuance.
                </p>
              </div>
            </div>
          )}

          {/* Trust Footnote */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-teal-950/70 pt-2 border-t border-teal-900/10">
            <span className="flex items-center gap-1 text-emerald-800">
              <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
              Form 10AC Section 80G Tax Exemption
            </span>
            <span className="flex items-center gap-1 text-teal-800">
              <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
              JJ Act Reg: KA18CH0242
            </span>
            <span className="flex items-center gap-1 text-teal-800">
              <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
              100% Direct Allocation to 25 Boys
            </span>
          </div>
        </div>

        {/* Footer Action Bar */}
        <div className="bg-white/95 backdrop-blur-xl p-4 sm:p-5 border-t border-teal-900/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-center sm:text-left">
            <span className="text-[10px] font-bold uppercase tracking-wider text-teal-950/60 block">
              Total Contribution Amount
            </span>
            <span className="tabular-nums font-display text-2xl font-black text-teal-950">
              {formatINR(currentAmount)}
            </span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={closeBottomDonate}
              className="flex-1 sm:flex-none px-4 py-3 rounded-full border border-teal-900/15 text-xs font-bold text-teal-950 hover:bg-sand/40 transition cursor-pointer tap-scale"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleProceedOnline}
              className="flex-2 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 via-saffron to-saffron-dark px-6 py-3 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white cursor-pointer shadow-[0_8px_22px_rgba(217,121,36,0.36)] hover:brightness-105 transition tap-scale"
            >
              <span>
                {frequency === "onetime"
                  ? "Donate Online (UPI / Cards)"
                  : `Set Up ${frequency.toUpperCase()} Auto-Pay`}
              </span>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
            </button>
          </div>
        </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
