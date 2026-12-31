"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";

export default function GlobalError({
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
    <html lang="en">
      <body
        style={{
          background: "#fcf8f1",
          color: "#052f2c",
          fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
        }}
      >
        <div style={{ maxWidth: 440, textAlign: "center" }}>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 12 }}>
            Janaseva Ashrama — Temporary Error
          </h1>
          <p style={{ fontSize: 14, opacity: 0.78, marginBottom: 20 }}>
            Please refresh or try again in a moment. If you need assistance, call +91 99803 59595.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              background: "#d97924",
              color: "#ffffff",
              border: "none",
              borderRadius: 9999,
              padding: "10px 22px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Reload Page
          </button>
        </div>
      </body>
    </html>
  );
}
