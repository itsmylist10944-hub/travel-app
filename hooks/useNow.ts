"use client";

import { useSyncExternalStore } from "react";

// One shared clock ticking every 30s for all subscribers (cheap, no per-component timers).
let current = 0;
const subs = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;

function subscribe(cb: () => void) {
  subs.add(cb);
  if (!timer) {
    current = Date.now();
    timer = setInterval(() => {
      current = Date.now();
      subs.forEach((s) => s());
    }, 30_000);
  }
  return () => {
    subs.delete(cb);
  };
}

/** Current time, refreshed every 30s. Null during SSR and first paint to avoid hydration drift. */
export function useNow(): Date | null {
  const ts = useSyncExternalStore(subscribe, () => current, () => 0);
  return ts ? new Date(ts) : null;
}
