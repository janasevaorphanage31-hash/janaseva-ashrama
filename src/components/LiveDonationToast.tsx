"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Heart, X } from "lucide-react";
import { formatINR } from "@/lib/site";
import { useCart } from "./CartProvider";
import { track } from "@/lib/track";

interface RecentDonation {
  id: string;
  donorName: string;
  amount: number;
  timeAgo: string;
  cause: string;
}

/**
 * Displays real, verified, anonymized donations fetched from /api/donations/recent-public.
 * Never fabricates donor names; hides gracefully when empty or while viewing the footer.
 */
export function LiveDonationToast() {
  const { openBottomDonate, isBottomDonateOpen, total } = useCart();
  const pathname = usePathname();
  const [items, setItems] = useState<RecentDonation[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);

  const suppressedRoute =
    Boolean(pathname?.startsWith("/admin")) ||
    pathname === "/checkout" ||
    pathname === "/donate" ||
    pathname === "/give";

  // Fetch only real verified paid donations
  useEffect(() => {
    if (dismissed || suppressedRoute) return;
    let cancelled = false;
    fetch("/api/donations/recent-public")
      .then((res) => (res.ok ? res.json() : { donations: [] }))
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data?.donations) ? data.donations : [];
        setItems(list);
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      });
    return () => {
      cancelled = true;
    };
  }, [dismissed, suppressedRoute]);

  // Hide toast cleanly whenever footer intersects the viewport (zero overlap)
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const footer = document.querySelector("footer");
    if (!footer) return;
    const obs = new IntersectionObserver(
      ([entry]) => setFooterVisible(entry.isIntersecting),
      { threshold: 0.05 }
    );
    obs.observe(footer);
    return () => obs.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (dismissed || items.length === 0) return;

    const initialTimer = setTimeout(() => setVisible(true), 4500);
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % items.length);
        setVisible(true);
      }, 650);
    }, 9500);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [dismissed, items.length]);

  if (dismissed || isBottomDonateOpen || suppressedRoute || items.length === 0 || footerVisible) {
    return null;
  }

  const current = items[currentIndex % items.length];

  const handleClick = () => {
    track("live_donation_toast_click", { amount: current.amount });
    openBottomDonate(current.amount);
  };

  const handleDismiss = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDismissed(true);
    track("live_donation_toast_dismiss");
  };

  return (
    <div
      className={`fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] left-3 right-auto z-35 max-w-[calc(100vw-4.75rem)] sm:max-w-xs md:bottom-24 md:left-6 md:z-30 no-print ${
        total > 0 ? "hidden md:block" : ""
      }`}
    >
      <AnimatePresence mode="wait">
        {visible && (
          <motion.div
            key={current.id}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.94 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleClick}
            className="glass-toast pointer-events-auto group flex items-center gap-2.5 rounded-2xl px-3 sm:px-3.5 py-2 sm:py-2.5 text-xs text-teal-950 cursor-pointer"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-saffron/15 text-saffron-dark">
              <Heart className="h-3.5 w-3.5 fill-saffron/80 text-saffron-dark" strokeWidth={2} aria-hidden="true" />
            </span>
            <div className="min-w-0 pr-1">
              <p className="font-bold leading-tight truncate text-teal-950">
                <span>{current.donorName}</span>{" "}
                <span className="text-teal-950/65 font-normal">supported</span>{" "}
                <span className="tabular-nums font-extrabold text-saffron-dark">{formatINR(current.amount)}</span>
              </p>
              <p className="text-[10px] text-teal-950/60 leading-tight truncate mt-0.5">
                {current.timeAgo} · <span className="text-teal-900 font-semibold">{current.cause}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss recent donation notification"
              className="ml-1 -mr-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-teal-950/40 hover:bg-teal-950/8 hover:text-teal-950 transition cursor-pointer"
            >
              <X className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
