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

const RECENT_DONATIONS: RecentDonation[] = [
  { id: "1", donorName: "Pooja Gowda", amount: 251, timeAgo: "9 minutes ago", cause: "Annadana Meals" },
  { id: "2", donorName: "Rajesh & Sunita", amount: 4500, timeAgo: "14 minutes ago", cause: "Full Day Food (25 Boys)" },
  { id: "3", donorName: "Karthik K.", amount: 3500, timeAgo: "22 minutes ago", cause: "Birthday Feast" },
  { id: "4", donorName: "Suresh Kumar", amount: 1500, timeAgo: "35 minutes ago", cause: "Morning Breakfast" },
  { id: "5", donorName: "Dr. Sandhya Rao", amount: 9600, timeAgo: "48 minutes ago", cause: "1 Year Education" },
  { id: "6", donorName: "Sneha Reddy", amount: 6000, timeAgo: "1 hour ago", cause: "Monthly Ration Kit" },
  { id: "7", donorName: "Anand B.", amount: 501, timeAgo: "2 hours ago", cause: "School Books & Kit" },
  { id: "8", donorName: "Venkatesh Prasad", amount: 2501, timeAgo: "3 hours ago", cause: "Annadana Seva" },
];

export function LiveDonationToast() {
  const { openBottomDonate, isBottomDonateOpen, total } = useCart();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (dismissed) return;

    // Delay first appearance so page load is calm & uncluttered
    const initialTimer = setTimeout(() => {
      setVisible(true);
    }, 4500);

    const interval = setInterval(() => {
      // Fade out
      setVisible(false);
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % RECENT_DONATIONS.length);
        setVisible(true);
      }, 800);
    }, 9000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [dismissed]);

  const pathname = usePathname();
  if (
    dismissed ||
    isBottomDonateOpen ||
    pathname?.startsWith("/admin") ||
    pathname === "/checkout" ||
    pathname === "/donate" ||
    pathname === "/give"
  ) {
    return null;
  }

  const current = RECENT_DONATIONS[currentIndex];

  const handleClick = () => {
    track("live_donation_toast_click", { donor: current.donorName, amount: current.amount });
    openBottomDonate(current.amount);
  };

  const handleDismiss = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDismissed(true);
    track("live_donation_toast_dismiss", { donor: current.donorName });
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
            {/* Heart Icon Badge */}
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-saffron/15 text-saffron-dark">
              <Heart className="h-3.5 w-3.5 fill-saffron/80 text-saffron-dark" strokeWidth={2} aria-hidden="true" />
            </span>

            {/* Donor Text */}
            <div className="min-w-0 pr-1">
              <p className="font-bold leading-tight truncate text-teal-950">
                <span>{current.donorName}</span>{" "}
                <span className="text-teal-950/65 font-normal">donated</span>{" "}
                <span className="tabular-nums font-extrabold text-saffron-dark">{formatINR(current.amount)}</span>
              </p>
              <p className="text-[10px] text-teal-950/60 leading-tight truncate mt-0.5">
                {current.timeAgo} · <span className="text-teal-900 font-semibold">{current.cause}</span>
              </p>
            </div>

            {/* Close Button */}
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
