"use client";

import { useEffect } from "react";

export function PWARegister() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    const hadController = Boolean(navigator.serviceWorker.controller);
    const timer = window.setTimeout(() => {
      navigator.serviceWorker
        .getRegistrations()
        .then((registrations) => {
          if (registrations.length === 0) return;
          for (const registration of registrations) {
            registration.unregister();
          }
          if ("caches" in window) {
            caches.keys().then((names) => {
              for (const name of names) caches.delete(name);
            }).catch(() => {});
          }
          if (hadController && !sessionStorage.getItem("js_v2_cache_cleared")) {
            sessionStorage.setItem("js_v2_cache_cleared", "true");
            window.location.reload();
          }
        })
        .catch(() => {});
    }, 2500);
    return () => window.clearTimeout(timer);
  }, []);

  return null;
}
