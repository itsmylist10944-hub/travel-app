"use client";

import { animate, motion, type HTMLMotionProps, type Variants } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";

// Shared micro-animation primitives. All respect prefers-reduced-motion via globals.css
// (durations collapse to ~0) and framer-motion's own reduced-motion handling.

export const EASE = [0.22, 1, 0.36, 1] as const;

/** Fades and lifts content in, optionally after a delay. */
export function FadeIn({ children, delay = 0, y = 10, className = "", ...rest }: { children: ReactNode; delay?: number; y?: number; className?: string } & HTMLMotionProps<"div">) {
  return (
    <motion.div initial={{ opacity: 0, y }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay, ease: EASE }} className={className} {...rest}>
      {children}
    </motion.div>
  );
}

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.04 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 12, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.45, ease: EASE } },
};

/** Children wrapped in <StaggerItem> enter one after another. */
export function Stagger({ children, className = "", as = "div" }: { children: ReactNode; className?: string; as?: "div" | "ul" | "ol" | "section" }) {
  const M = motion[as];
  return (
    <M variants={container} initial="hidden" animate="show" className={className}>
      {children}
    </M>
  );
}

export function StaggerItem({ children, className = "", as = "div" }: { children: ReactNode; className?: string; as?: "div" | "li" | "section" }) {
  const M = motion[as];
  return (
    <M variants={item} className={className}>
      {children}
    </M>
  );
}

/** Animates a number from its previous value (0 on first render). */
export function CountUp({ value, format = (n: number) => String(Math.round(n)), duration = 0.9 }: { value: number; format?: (n: number) => string; duration?: number }) {
  const [display, setDisplay] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const controls = animate(from.current, value, { duration, ease: EASE, onUpdate: (v) => setDisplay(v) });
    from.current = value;
    return () => controls.stop();
  }, [value, duration]);
  return <span className="tabular-nums">{format(display)}</span>;
}

/** A tick that draws itself — used for packing and confirmations. */
export function DrawCheck({ size = 14, checked, strokeWidth = 3 }: { size?: number; checked: boolean; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <motion.path
        d="M5 12.5l4.5 4.5L19 7.5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={false}
        animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
        transition={{ duration: 0.35, ease: EASE }}
      />
    </svg>
  );
}

/** Pill-style segmented selector with a sliding highlight. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  id,
  dark = true,
  className = "",
  size = "md",
}: {
  options: readonly T[] | { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  id: string;
  dark?: boolean;
  className?: string;
  size?: "sm" | "md";
}) {
  const opts = (options as (T | { value: T; label: string })[]).map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  return (
    <div className={`no-scrollbar flex gap-1.5 overflow-x-auto ${className}`} role="tablist">
      {opts.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={`relative shrink-0 rounded-full font-semibold transition-colors ${size === "sm" ? "px-3.5 py-1.5 text-[12.5px]" : "px-4 py-2 text-[13px]"} ${
              active ? (dark ? "text-bg" : "text-ink") : "bg-surface text-ink-2 shadow-card hover:text-ink"
            }`}
          >
            {active && (
              <motion.span
                layoutId={`seg-${id}`}
                className={`absolute inset-0 rounded-full ${dark ? "bg-ink" : "bg-surface shadow-card"}`}
                transition={{ type: "spring", stiffness: 480, damping: 36 }}
              />
            )}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Circular progress ring with a spring. */
export function Ring({ value, size = 64, stroke = 7, children, track = "var(--surface-2)", color = "var(--accent)" }: { value: number; size?: number; stroke?: number; children?: ReactNode; track?: string; color?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (pct / 100) * c }}
          transition={{ type: "spring", stiffness: 70, damping: 18 }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}
