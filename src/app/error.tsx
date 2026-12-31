"use client";

import { useEffect } from "react";
import Link from "next/link";
import * as Sentry from "@sentry/nextjs";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import { SITE } from "@/lib/site";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
      Sentry.captureException(error);
    }
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-6 py-16 text-center space-y-5">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-saffron/15 text-saffron-dark">
        <AlertTriangle className="h-7 w-7" strokeWidth={2} aria-hidden="true" />
      </div>
      <div className="space-y-2">
        <h1 className="font-display text-2xl font-bold text-teal-950">
          Something went wrong
        </h1>
        <p className="text-sm text-teal-950/75 leading-relaxed">
          We ran into an unexpected hiccup loading this page. Your donation data is safe. Please try
          again or contact us on WhatsApp at +91 {SITE.phone}.
        </p>
        {error.digest && (
          <p className="font-mono text-[11px] text-teal-950/45">Ref: {error.digest}</p>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center gap-2 rounded-full bg-saffron px-5 py-2.5 text-sm font-bold text-white hover:bg-saffron-dark transition cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Try Again
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-teal-900/20 bg-white px-5 py-2.5 text-sm font-bold text-teal-950 hover:bg-sand/40 transition"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          Go Home
        </Link>
      </div>
    </div>
  );
}
