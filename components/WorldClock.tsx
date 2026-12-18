"use client";

import { Moon, Sun } from "lucide-react";
import { Card } from "@/components/ui";
import { useNow } from "@/hooks/useNow";
import { clockIn, hourOffset, isDaytime } from "@/lib/time";

const LABELS: Record<string, string> = {
  "Asia/Kolkata": "Home",
  "Asia/Tokyo": "Tokyo",
};

/** Home vs destination clock with day/night indicators and the hour gap. */
export function WorldClock({ home, dest, destLabel }: { home: string; dest: string; destLabel: string }) {
  const now = useNow();
  const offset = now ? hourOffset(home, dest, now) : 0;
  const gap = `${offset >= 0 ? "+" : "−"}${Math.abs(offset) % 1 === 0 ? Math.abs(offset) : Math.abs(offset).toFixed(1)}h`;

  const rows = [
    { tz: home, label: "Home", city: "India" },
    { tz: dest, label: destLabel, city: "Local" },
  ];

  return (
    <Card className="divide-y divide-line">
      {rows.map((r) => {
        const day = now ? isDaytime(r.tz, now) : true;
        return (
          <div key={r.tz} className="flex items-center justify-between gap-4 px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-2 text-ink-2">
                {day ? <Sun size={16} className="text-warn" /> : <Moon size={16} className="text-info" />}
              </span>
              <div>
                <p className="text-sm font-medium">{r.label}</p>
                <p className="text-xs text-ink-3">{r.city}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xl font-semibold tabular-nums tracking-tight">
                {now ? clockIn(r.tz, now) : "--:--"}
              </p>
              <p className="text-[11px] text-ink-3">{day ? "Day" : "Night"}</p>
            </div>
          </div>
        );
      })}
      <div className="px-5 py-2.5 text-center text-[11px] font-medium text-ink-3">
        {gap} from home · {LABELS[dest] ?? destLabel}
      </div>
    </Card>
  );
}
