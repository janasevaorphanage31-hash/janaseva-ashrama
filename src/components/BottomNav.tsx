"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Drawer } from "vaul";
import { motion } from "motion/react";
import {
  Cake,
  ChevronRight,
  Heart,
  Home,
  Landmark,
  Menu,
  MessageCircle,
  Phone,
  X,
} from "lucide-react";
import { useCart } from "./CartProvider";
import { SITE } from "@/lib/site";
import { track } from "@/lib/track";

interface MoreItem {
  href: string;
  label: string;
  sub?: string;
  icon: string;
  badge?: string;
}

interface MoreSection {
  title: string;
  items: MoreItem[];
}

const MORE_SECTIONS: MoreSection[] = [
  {
    title: "🌟 Direct Seva & Sponsorship",
    items: [
      { href: "/#official-tiers", label: "Sponsor 25 Boys (Official Tiers)", sub: "Form 28 JJ Act registered 5 official sponsorship tiers", icon: "🏛️", badge: "90% Priority" },
      { href: "/celebrate-birthday", label: "Celebrate Birthday", sub: "Feast with boys + WhatsApp video blessing", icon: "🎂", badge: "Trending" },
      { href: "/make-a-day-matter", label: "Make a Day Matter", sub: "Sponsor 1 day meals for all 25 boys", icon: "🍲", badge: "Popular" },
      { href: "/gift-impact", label: "Gift an Impact", sub: "Dedicate meals in honor of someone", icon: "🎁" },
      { href: "/recurring-giving", label: "Regular Monthly Giving", sub: "Automated monthly recurring seva", icon: "🔄" },
      { href: "/campaigns", label: "Start a Fundraiser", sub: "Create a community giving drive", icon: "📢" },
    ],
  },
  {
    title: "📸 Campus Life & Our 25 Boys",
    items: [
      { href: "/#boys-gallery", label: "Real Boys Visual Gallery", sub: "39 authentic Bangalore ground moments", icon: "👦", badge: "Photos & Videos" },
      { href: "/impact-wall", label: "Live Impact Wall", sub: "Real-time donor wall & community wishes", icon: "🏆" },
      { href: "/#documentary", label: "Documentary Video Chapters", sub: "Real daily life, prayer, school & play", icon: "🎥" },
      { href: "/stories", label: "Stories & Caregiver Voices", sub: "Reflections from ashrama caretakers", icon: "📖" },
    ],
  },
  {
    title: "🛡️ Trust, Legal & Tax Exemption",
    items: [
      { href: "/transparency", label: "Govt Accreditations", sub: "Form 10AC 80G, JJ Act KA18CH0242, CSR-1", icon: "📜", badge: "100% Tax Free" },
      { href: "/my-impact", label: "My Impact / 80G Receipts", sub: "Instant 80G tax certificate download", icon: "🧾" },
      { href: "/#trust", label: "Axis Bank Direct Wire", sub: "Official Banashankari account details", icon: "🏦" },
      { href: "/future", label: "Proposed Future Campus", sub: "Blueprint for expanded boys facility", icon: "🏛️" },
    ],
  },
  {
    title: "🤝 Get Involved & Visit Us",
    items: [
      { href: "/contact", label: "Visit Campus in Bangalore", sub: "#27 Gundu Thopu, Thurahalli, Bangalore", icon: "📍" },
      { href: "/janaseva-crew", label: "Janaseva Crew (Volunteer)", sub: "Weekend teaching, art & meals seva", icon: "🤝" },
      { href: "/corporate", label: "Corporate CSR Partnerships", sub: "Form CSR-1 verified partner drives", icon: "💼" },
    ],
  },
];

const LEGAL_LINKS = [
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-and-conditions", label: "Terms & Conditions" },
  { href: "/refund-policy", label: "Refund Policy" },
];

interface NavItem {
  href: string;
  label: string;
  sectionKey: "home" | "tiers" | "celebrate" | "volunteer";
  icon: React.ReactNode;
}

function HomeIcon() {
  return <Home className="h-[20px] w-[20px]" strokeWidth={1.9} aria-hidden="true" />;
}
function TiersNavIcon() {
  return <Landmark className="h-[20px] w-[20px]" strokeWidth={1.9} aria-hidden="true" />;
}
function BirthdayNavIcon() {
  return <Cake className="h-[20px] w-[20px]" strokeWidth={1.9} aria-hidden="true" />;
}
function ImpactHeartIcon() {
  return <Heart className="h-[22px] w-[22px] fill-white/90 text-white" strokeWidth={1.85} aria-hidden="true" />;
}
function MenuIcon() {
  return <Menu className="h-[20px] w-[20px]" strokeWidth={1.9} aria-hidden="true" />;
}

export function BottomNav() {
  const path = usePathname();
  const { count, openBottomDonate, total } = useCart();
  const [open, setOpen] = useState(false);
  const [prevPath, setPrevPath] = useState(path);

  // Close drawer if path changed
  if (path !== prevPath) {
    setPrevPath(path);
    setOpen(false);
  }

  // Keyboard ESC
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const [activeSection, setActiveSection] = useState<"home" | "tiers" | "celebrate" | "volunteer">("home");

  // Synchronize active section with HomeSectionsHub custom event
  useEffect(() => {
    const handleModeChanged = (e: any) => {
      const mode = e.detail?.mode;
      if (mode === "tiers") {
        setActiveSection("tiers");
      } else if (mode === "celebrate") {
        setActiveSection("celebrate");
      } else if (mode === "community" || mode === "volunteer") {
        setActiveSection("volunteer");
      } else {
        setActiveSection("home");
      }
    };
    window.addEventListener("janaseva:home-mode-changed", handleModeChanged);
    return () => window.removeEventListener("janaseva:home-mode-changed", handleModeChanged);
  }, []);

  // Track active section on the homepage based on user scroll position (fallback for continuous scroll)
  useEffect(() => {
    if (path !== "/") return;

    let ticking = false;
    const updateActiveSection = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const triggerY = 180;
          const trustEl = document.getElementById("section-trust") || document.getElementById("transparency");
          const volEl = document.getElementById("section-community") || document.getElementById("volunteer") || document.getElementById("community");
          const celEl = document.getElementById("section-celebrate") || document.getElementById("celebrate");
          const tiersEl = document.getElementById("section-tiers") || document.getElementById("official-tiers");

          let nextSec: "home" | "tiers" | "celebrate" | "volunteer" = "home";
          if (trustEl && trustEl.getBoundingClientRect().top <= triggerY) {
            nextSec = "home";
          } else if (volEl && volEl.getBoundingClientRect().top <= triggerY) {
            nextSec = "volunteer";
          } else if (celEl && celEl.getBoundingClientRect().top <= triggerY) {
            nextSec = "celebrate";
          } else if (tiersEl && tiersEl.getBoundingClientRect().top <= triggerY) {
            nextSec = "tiers";
          } else {
            nextSec = "home";
          }
          setActiveSection((prev) => (prev !== nextSec ? nextSec : prev));
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", updateActiveSection, { passive: true });
    updateActiveSection();
    window.addEventListener("hashchange", updateActiveSection);

    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("hashchange", updateActiveSection);
    };
  }, [path]);

  if (
    path?.startsWith("/admin") ||
    path === "/checkout" ||
    path === "/donate" ||
    path === "/give"
  ) {
    return null;
  }

  const active = (href: string) =>
    href === "/" ? path === "/" : path.startsWith(href);

  const isItemActive = (item: NavItem) => {
    if (path === "/") {
      return activeSection === item.sectionKey;
    }
    if (item.sectionKey === "tiers") {
      return path.startsWith("/supporter-form");
    }
    if (item.sectionKey === "celebrate") {
      return path.startsWith("/celebrate");
    }
    if (item.sectionKey === "volunteer") {
      return path.startsWith("/volunteer") || path.startsWith("/janaseva-crew");
    }
    if (item.sectionKey === "home") {
      return path === "/";
    }
    return false;
  };

  const handleItemClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: NavItem
  ) => {
    if (path === "/") {
      e.preventDefault();
      if (item.sectionKey === "home") {
        window.dispatchEvent(new CustomEvent("janaseva:set-home-mode", { detail: { mode: "all" } }));
        window.scrollTo({ top: 0, behavior: "smooth" });
        setActiveSection("home");
        return;
      }
      if (item.sectionKey === "tiers") {
        window.dispatchEvent(new CustomEvent("janaseva:set-home-mode", { detail: { mode: "tiers" } }));
        const el = document.getElementById("section-tiers") || document.getElementById("official-tiers");
        if (el) {
          const y = el.getBoundingClientRect().top + window.pageYOffset - 115;
          window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
        }
        setActiveSection("tiers");
        return;
      }
      if (item.sectionKey === "celebrate") {
        window.dispatchEvent(new CustomEvent("janaseva:set-home-mode", { detail: { mode: "celebrate" } }));
        const el = document.getElementById("section-celebrate") || document.getElementById("celebrate");
        if (el) {
          const y = el.getBoundingClientRect().top + window.pageYOffset - 115;
          window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
        }
        setActiveSection("celebrate");
        return;
      }
      if (item.sectionKey === "volunteer") {
        window.dispatchEvent(new CustomEvent("janaseva:set-home-mode", { detail: { mode: "community" } }));
        const el = document.getElementById("section-community") || document.getElementById("volunteer");
        if (el) {
          const y = el.getBoundingClientRect().top + window.pageYOffset - 115;
          window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
        }
        setActiveSection("volunteer");
        return;
      }
    }
  };

  const moreActive = MORE_SECTIONS.some((sec) =>
    sec.items.some((m) => path.startsWith(m.href.split("#")[0]))
  );

  const leftNavItems: NavItem[] = [
    { href: "/", label: "HOME", sectionKey: "home", icon: <HomeIcon /> },
    { href: "/#official-tiers", label: "SPONSOR 25", sectionKey: "tiers", icon: <TiersNavIcon /> },
  ];
  const rightNavItems: NavItem[] = [
    { href: "/#celebrate", label: "BIRTHDAYS", sectionKey: "celebrate", icon: <BirthdayNavIcon /> },
  ];

  return (
    <>
      {/* ── MORE SHEET (iOS Draggable Vaul Sheet) ── */}
      <Drawer.Root open={open} onOpenChange={setOpen}>
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 bg-teal-950/60 backdrop-blur-sm md:hidden no-print" />
          <Drawer.Content
            aria-label="Explore Janaseva Ashrama"
            className="glass-sheet fixed inset-x-0 bottom-0 rounded-t-[2rem] max-h-[88vh] flex flex-col outline-none md:hidden no-print"
          >
            {/* Draggable iOS grabber handle */}
            <div className="flex justify-center pt-3 pb-1">
              <Drawer.Handle className="h-1.5 w-11 rounded-full bg-teal-950/20" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 pb-3 pt-1 border-b border-teal-900/10">
              <div>
                <Drawer.Title className="font-display text-base font-bold text-teal-950">
                  Explore Janaseva Ashrama
                </Drawer.Title>
                <Drawer.Description className="text-[11px] text-teal-950/60 font-medium">
                  25 Resident Boys · Thurahalli, South Bangalore
                </Drawer.Description>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-950/8 text-teal-950 hover:bg-teal-950/15 transition cursor-pointer"
              >
                <X className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
              </button>
            </div>

            {/* Categorized List */}
            <div className="p-4 space-y-4 overflow-y-auto no-scrollbar pb-10">
              {/* Caretaker & Social Channels Fast Banner */}
              <div className="p-3.5 rounded-2xl bg-teal-950 text-white border border-amber-400/25 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-80" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                    </span>
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                      Live Caretaker Line
                    </span>
                  </div>
                  <span className="text-[10px] text-white/60">Sri Janardhana</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-center text-xs font-bold">
                  <a
                    href={`tel:${SITE.phoneIntl}`}
                    onClick={() => track("menu_call_click")}
                    className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center gap-1.5 tap-scale"
                  >
                    <Phone className="h-3.5 w-3.5 shrink-0" strokeWidth={2.25} aria-hidden="true" />
                    <span>Call Ashrama</span>
                  </a>
                  <a
                    href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Hello Janaseva Ashrama, I would like to visit and support the 25 boys.")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => track("menu_wa_click")}
                    className="py-2.5 px-3 rounded-xl bg-[#25D366] text-teal-950 flex items-center justify-center gap-1.5 font-black tap-scale"
                  >
                    <MessageCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={2.25} aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>

              {MORE_SECTIONS.map((sec) => (
                <div key={sec.title} className="space-y-2">
                  <span className="block text-[11px] font-black uppercase tracking-wider text-teal-950/55 px-1">
                    {sec.title}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {sec.items.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-between p-3 rounded-2xl bg-white/90 border border-teal-900/8 shadow-[0_2px_10px_rgba(5,47,44,0.04)] hover:border-teal-900/20 transition tap-scale group"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-xl shrink-0 select-none">{item.icon}</span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-teal-950 group-hover:text-teal-900 truncate">
                                {item.label}
                              </span>
                              {item.badge && (
                                <span className="rounded-md bg-saffron/15 text-saffron-dark px-1.5 py-0.5 text-[9px] font-black uppercase">
                                  {item.badge}
                                </span>
                              )}
                            </div>
                            {item.sub && (
                              <p className="text-[10px] text-teal-950/60 truncate mt-0.5">
                                {item.sub}
                              </p>
                            )}
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-teal-900/30 group-hover:text-teal-900 transition ml-2 shrink-0" strokeWidth={2} aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                </div>
              ))}

              {/* Legal Links Footer */}
              <div className="pt-4 border-t border-teal-900/10 flex flex-wrap items-center justify-center gap-4 text-[11px] font-medium text-teal-900/60">
                {LEGAL_LINKS.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="hover:underline"
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>

      {/* ── FLOATING LIQUID GLASS BOTTOM PILL TAB BAR (iOS 26 Style) ── */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="mobile-bottom-nav-floating glass-pill-bar md:hidden no-print"
      >
        <ul className="mx-auto flex h-16 max-w-md items-center justify-around px-1.5">

          {/* LEFT NAV ITEMS (HOME, SPONSOR 25) */}
          {leftNavItems.map((item) => {
            const isActive = isItemActive(item);
            return (
              <li key={item.href} className="flex-1 text-center">
                <Link
                  href={item.href}
                  onClick={(e) => handleItemClick(e, item)}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative focus-ring tap-scale flex min-h-[48px] w-full flex-col items-center justify-center gap-0.5 rounded-2xl py-1 transition-colors duration-200 ${
                    isActive ? "text-teal-950" : "text-teal-950/50 hover:text-teal-950/75"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="bottomNavActivePill"
                      transition={{ type: "spring", stiffness: 460, damping: 34 }}
                      className="absolute inset-x-1 inset-y-0.5 rounded-2xl bg-teal-950/8 ring-1 ring-teal-950/6"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={`relative z-10 transition-transform duration-200 ${
                      isActive ? "scale-105 text-saffron-dark" : "scale-100"
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span className={`relative z-10 text-[9px] font-bold tracking-wide ${isActive ? "text-teal-950" : ""}`}>
                    {item.label}
                  </span>
                </Link>
              </li>
            );
          })}

          {/* CENTER IMPACT BUTTON (DONATE) */}
          <li className="flex-1 text-center">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                track("cta_make_impact", { where: "bottom_nav" });
                openBottomDonate(total > 0 ? total : 2500, "meal");
              }}
              aria-label="Open donation options for 25 boys"
              className="focus-ring -mt-5 relative flex flex-col items-center justify-center group cursor-pointer mx-auto"
            >
              <div
                className={`relative flex h-13 w-13 items-center justify-center rounded-full text-white shadow-[0_10px_24px_rgba(217,121,36,0.42),inset_0_1px_0_rgba(255,255,255,0.4)] ring-[3px] ring-cream transition ${
                  active("/impact")
                    ? "bg-saffron-dark"
                    : "bg-gradient-to-br from-amber-500 via-saffron to-saffron-dark"
                }`}
              >
                <ImpactHeartIcon />
                {count > 0 && (
                  <span className="tabular-nums absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-teal-950 px-1 text-[10px] font-extrabold text-gold shadow ring-2 ring-cream">
                    {count}
                  </span>
                )}
              </div>
              <span className="mt-0.5 text-[9px] font-extrabold tracking-wide text-saffron-dark">
                DONATE
              </span>
            </motion.button>
          </li>

          {/* RIGHT NAV ITEMS (BIRTHDAYS) */}
          {rightNavItems.map((item) => {
            const isActive = isItemActive(item);
            return (
              <li key={item.href} className="flex-1 text-center">
                <Link
                  href={item.href}
                  onClick={(e) => handleItemClick(e, item)}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative focus-ring tap-scale flex min-h-[48px] w-full flex-col items-center justify-center gap-0.5 rounded-2xl py-1 transition-colors duration-200 ${
                    isActive ? "text-teal-950" : "text-teal-950/50 hover:text-teal-950/75"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="bottomNavActivePill"
                      transition={{ type: "spring", stiffness: 460, damping: 34 }}
                      className="absolute inset-x-1 inset-y-0.5 rounded-2xl bg-teal-950/8 ring-1 ring-teal-950/6"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={`relative z-10 transition-transform duration-200 ${
                      isActive ? "scale-105 text-saffron-dark" : "scale-100"
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span className={`relative z-10 text-[9px] font-bold tracking-wide ${isActive ? "text-teal-950" : ""}`}>
                    {item.label}
                  </span>
                </Link>
              </li>
            );
          })}

          {/* MORE */}
          <li className="flex-1 text-center">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open more navigation options"
              aria-expanded={open}
              className={`relative focus-ring tap-scale flex min-h-[48px] w-full flex-col items-center justify-center gap-0.5 rounded-2xl py-1 transition-colors duration-200 cursor-pointer ${
                open || moreActive ? "text-teal-950" : "text-teal-950/50 hover:text-teal-950/75"
              }`}
            >
              {(open || moreActive) && (
                <motion.span
                  layoutId="bottomNavActivePill"
                  transition={{ type: "spring", stiffness: 460, damping: 34 }}
                  className="absolute inset-x-1 inset-y-0.5 rounded-2xl bg-teal-950/8 ring-1 ring-teal-950/6"
                  aria-hidden="true"
                />
              )}
              <span className={`relative z-10 transition-transform duration-200 ${open || moreActive ? "scale-105 text-saffron-dark" : "scale-100"}`}>
                <MenuIcon />
              </span>
              <span className="relative z-10 text-[9px] font-bold tracking-wide">MORE</span>
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}
