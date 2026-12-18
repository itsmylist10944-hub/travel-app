"use client";

import { useSyncExternalStore } from "react";

// Tiny subscribe-able localStorage bridge. Components read the raw string via
// useSyncExternalStore (no setState-in-effect, no SSR mismatch) and writes
// notify every subscriber in this tab.

const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => e.storageArea === localStorage && cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** Raw stored string for `key`, or `fallback` on the server / when storage is blocked. */
export function useStoredString(key: string, fallback: string): string {
  return useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(key) ?? fallback;
      } catch {
        return fallback;
      }
    },
    () => fallback,
  );
}

/** Writes to localStorage (ignored if blocked) and notifies subscribers. */
export function writeStored(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable — keep working in memory */
  }
  listeners.forEach((l) => l());
}
