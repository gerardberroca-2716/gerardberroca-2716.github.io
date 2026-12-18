"use client";

import { useEffect } from "react";

export function RegistroSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    const t = window.setTimeout(() => {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        /* sin service worker la app sigue funcionando */
      });
    }, 800);
    return () => window.clearTimeout(t);
  }, []);
  return null;
}
