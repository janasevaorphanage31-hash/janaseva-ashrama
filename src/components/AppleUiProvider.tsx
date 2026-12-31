"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { Toaster } from "sonner";

/**
 * Global Apple-grade motion physics & frosted toast provider.
 * Honors OS-level prefers-reduced-motion automatically.
 */
export function AppleUiProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.85 }}
    >
      {children}
      <Toaster
        position="top-center"
        richColors
        closeButton
        toastOptions={{
          style: {
            background: "rgba(252, 248, 241, 0.88)",
            backdropFilter: "blur(22px) saturate(165%)",
            WebkitBackdropFilter: "blur(22px) saturate(165%)",
            border: "1px solid rgba(5, 47, 44, 0.12)",
            boxShadow:
              "0 12px 32px rgba(5, 47, 44, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.72)",
            color: "#052f2c",
            borderRadius: "1rem",
          },
        }}
      />
    </MotionConfig>
  );
}
