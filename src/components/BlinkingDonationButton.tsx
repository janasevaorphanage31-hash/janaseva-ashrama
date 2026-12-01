"use client";

import { useCart } from "./CartProvider";

/**
 * Reusable Blinking Donate Trigger for inline impact sections and cards.
 * Clicking it immediately triggers the Bottom Donation Drawer with optional pre-filled amount.
 */
export function BlinkingDonateTrigger({
  amount,
  tierId,
  label = "DONATE NOW 💝",
  sublabel,
  className = "",
  size = "md",
}: {
  amount?: number;
  tierId?: string;
  label?: string;
  sublabel?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const { openBottomDonate } = useCart();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openBottomDonate(amount, tierId);
  };

  const sizeClasses =
    size === "sm"
      ? "px-3 py-1.5 text-[11px]"
      : size === "lg"
      ? "px-6 py-3.5 text-sm sm:text-base"
      : "px-4 py-2.5 text-xs sm:text-sm";

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`focus-ring tap-scale inline-flex items-center justify-center gap-2 rounded-xl bg-saffron text-white font-black uppercase tracking-wider shadow-md hover:bg-saffron-dark transition-all cursor-pointer animate-heartbeat ${sizeClasses} ${className}`}
    >
      <span className="relative flex h-2.5 w-2.5 shrink-0">
        <span className="animate-beacon absolute inline-flex h-full w-full rounded-full bg-white opacity-80"></span>
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-200"></span>
      </span>
      <span>{label}</span>
      {sublabel && <span className="text-[10px] opacity-80 font-normal">({sublabel})</span>}
    </button>
  );
}
