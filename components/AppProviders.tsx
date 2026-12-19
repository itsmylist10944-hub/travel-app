"use client";

import { AnimatePresence } from "framer-motion";
import { useEffect } from "react";
import { useTravelStore } from "@/store/useTravelStore";
import { Onboarding, Splash } from "@/components/Onboarding";
import { Toaster } from "@/components/Toaster";

// Loads saved data after mount (avoids SSR mismatch), applies the theme,
// registers the service worker, and gates first-run users through onboarding.
export function AppProviders({ children }: { children: React.ReactNode }) {
  const hydrated = useTravelStore((s) => s.hydrated);
  const onboarded = useTravelStore((s) => s.onboarded);
  const theme = useTravelStore((s) => s.theme);

  useEffect(() => {
    Promise.resolve(useTravelStore.persist.rehydrate()).finally(() => useTravelStore.setState({ hydrated: true }));
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  return (
    <>
      <AnimatePresence mode="wait">
        {!hydrated ? (
          <Splash key="splash" />
        ) : !onboarded ? (
          <Onboarding key="onboarding" />
        ) : (
          <div key="app">{children}</div>
        )}
      </AnimatePresence>
      <Toaster />
    </>
  );
}
