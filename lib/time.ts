/** Formats the wall-clock time in an IANA zone, e.g. "14:05". */
export function clockIn(tz: string, date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: tz,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

/** True between 06:00 and 18:00 local time in the zone. */
export function isDaytime(tz: string, date: Date): boolean {
  const h = Number(
    new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", hour12: false }).format(date),
  );
  return h >= 6 && h < 18;
}

/** Hour difference between destination and home, e.g. +3.5. */
export function hourOffset(home: string, dest: string, date: Date): number {
  const offsetOf = (tz: string) => {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      timeZoneName: "longOffset",
    }).formatToParts(date);
    const v = parts.find((p) => p.type === "timeZoneName")?.value ?? "GMT+0";
    const m = v.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
    if (!m) return 0;
    const sign = m[1] === "-" ? -1 : 1;
    return sign * (Number(m[2]) + Number(m[3] ?? 0) / 60);
  };
  return offsetOf(dest) - offsetOf(home);
}

/** Days from today (local) to the given YYYY-MM-DD date. */
export function daysUntil(isoDate: string, now = new Date()): number {
  const [y, m, d] = isoDate.split("-").map(Number);
  const target = new Date(y, m - 1, d).getTime();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.round((target - today) / 86_400_000);
}

export function addDays(isoDate: string, n: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(y, m - 1, d + n);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

export function prettyDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

/** Compact trip range: "2–5 Jan", "30 Dec – 2 Jan", or "28 Dec 2026 – 3 Jan 2027" across years. */
export function rangeLabel(startIso: string, days: number): string {
  const [y, m, d] = startIso.split("-").map(Number);
  const a = new Date(y, m - 1, d);
  const b = new Date(y, m - 1, d + Math.max(days, 1) - 1);
  const mon = (x: Date) => x.toLocaleDateString("en-IN", { month: "short" });
  if (days <= 1) return `${a.getDate()} ${mon(a)}`;
  if (a.getFullYear() !== b.getFullYear()) return `${a.getDate()} ${mon(a)} ${a.getFullYear()} – ${b.getDate()} ${mon(b)} ${b.getFullYear()}`;
  if (a.getMonth() === b.getMonth()) return `${a.getDate()}–${b.getDate()} ${mon(a)}`;
  return `${a.getDate()} ${mon(a)} – ${b.getDate()} ${mon(b)}`;
}

/** Sorts "HH:MM" strings safely. */
export function timeKey(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}
