"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { FALLBACK_RATES_TO_INR, RATES_STORAGE_KEY, type CachedRates } from "@/lib/currency";
import { useStoredString, writeStored } from "@/lib/storage-sync";

const SOURCE = "https://open.er-api.com/v6/latest/INR"; // public, no key, returns units-per-INR

const BAKED: CachedRates = { updatedAt: "baked-in", toInr: FALLBACK_RATES_TO_INR };
const BAKED_RAW = JSON.stringify(BAKED);

function parseRates(raw: string): CachedRates {
  try {
    const v = JSON.parse(raw) as CachedRates;
    if (v && v.toInr) return v;
  } catch {
    /* corrupt cache — use baked-in */
  }
  return BAKED;
}

/** Cached FX rates (INR per unit). Shared across screens; refreshes when online and stale. */
export function useRates() {
  const raw = useStoredString(RATES_STORAGE_KEY, BAKED_RAW);
  const data = useMemo(() => parseRates(raw), [raw]);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setError("Offline — using cached rates.");
      return;
    }
    setRefreshing(true);
    setError(null);
    try {
      const res = await fetch(SOURCE);
      if (!res.ok) throw new Error(String(res.status));
      const json = (await res.json()) as { rates?: Record<string, number> };
      if (!json.rates) throw new Error("no rates");
      const toInr: Record<string, number> = { ...FALLBACK_RATES_TO_INR };
      for (const code of Object.keys(FALLBACK_RATES_TO_INR)) {
        const perInr = json.rates[code];
        if (perInr) toInr[code] = 1 / perInr;
      }
      const next: CachedRates = { updatedAt: new Date().toISOString(), toInr };
      writeStored(RATES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      setError("Couldn’t refresh rates. Showing last known values.");
    } finally {
      setRefreshing(false);
    }
  }, []);

  // Auto-refresh once per session when the cache is older than 6 hours.
  const updatedAt = data.updatedAt;
  useEffect(() => {
    const t = setTimeout(() => {
      const age = updatedAt === "baked-in" ? Infinity : Date.now() - new Date(updatedAt).getTime();
      if (age > 6 * 3600_000) refresh();
    }, 800);
    return () => clearTimeout(t);
  }, [updatedAt, refresh]);

  return { ...data, refreshing, error, refresh };
}
