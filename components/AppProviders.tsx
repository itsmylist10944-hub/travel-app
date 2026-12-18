"use client";

import { useEffect } from "react";
import { useTravelStore } from "@/store/useTravelStore";

// Rehydrates persisted state after mount (avoids SSR mismatch), applies theme,
// and registers the service worker for offline access.
export function AppProviders({ children }: { children: React.ReactNode }) {
  const theme = useTravelStore((s) => s.theme);

  useEffect(() => {
    useTravelStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  return <>{children}</>;
}
