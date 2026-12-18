// Offline-first FX. Rates are cached locally and refreshed when online.
// Values below are a baked-in fallback (units of INR per 1 unit of currency).
export const FALLBACK_RATES_TO_INR: Record<string, number> = {
  INR: 1,
  JPY: 0.56,
  USD: 88,
  EUR: 96,
  THB: 2.6,
  AED: 24,
  GBP: 112,
  SGD: 66,
  IDR: 0.0053,
};

export const RATES_STORAGE_KEY = "apnasafar.fx.v1";

export interface CachedRates {
  updatedAt: string; // ISO
  toInr: Record<string, number>;
}

export function readCachedRates(): CachedRates {
  try {
    const raw = localStorage.getItem(RATES_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as CachedRates;
  } catch {
    /* storage unavailable (private mode) — fall through */
  }
  return { updatedAt: "baked-in", toInr: FALLBACK_RATES_TO_INR };
}

export function writeCachedRates(rates: CachedRates) {
  try {
    localStorage.setItem(RATES_STORAGE_KEY, JSON.stringify(rates));
  } catch {
    /* ignore */
  }
}

export function toInr(amount: number, currency: string, rates: Record<string, number>): number {
  const rate = rates[currency] ?? FALLBACK_RATES_TO_INR[currency] ?? 1;
  return amount * rate;
}

export function formatINR(n: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
}

export function formatCurrency(n: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: currency === "JPY" ? 0 : 2,
    }).format(n);
  } catch {
    return `${currency} ${Math.round(n)}`;
  }
}
