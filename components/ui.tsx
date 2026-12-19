"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X } from "@/components/icons";
import type { ReactNode } from "react";
import { useActiveTrip } from "@/store/useTravelStore";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`glass-card rounded-[24px] ${className}`}>{children}</div>;
}

/** Serif page title; `accent` renders as the italic coral word, e.g. title="Your" accent="trips". */
export function PageHeader({ eyebrow, title, accent, action }: { eyebrow?: string; title: string; accent?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 pb-2">
      <div className="min-w-0">
        {eyebrow && <p className="text-[13px] font-medium text-ink-3">{eyebrow}</p>}
        <h1 className="display mt-0.5 text-[28px] text-ink sm:text-[32px]">
          {title}
          {accent && (
            <>
              {" "}
              <em>{accent}</em>
            </>
          )}
        </h1>
      </div>
      {action}
    </div>
  );
}

export function SectionLabel({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="text-[19px] font-semibold tracking-tight text-ink">{children}</h2>
      {action}
    </div>
  );
}

type Tone = "neutral" | "accent" | "success" | "warn" | "info" | "danger";
const TONES: Record<Tone, string> = {
  neutral: "bg-surface-2 text-ink-2",
  accent: "bg-accent-soft text-accent",
  success: "bg-success-soft text-success",
  warn: "bg-warn-soft text-warn",
  info: "bg-info-soft text-info",
  danger: "bg-danger-soft text-danger",
};

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: Tone }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${TONES[tone]}`}>
      {children}
    </span>
  );
}

export function ProgressBar({ value, max = 100, tone = "accent" }: { value: number; max?: number; tone?: "accent" | "warn" | "danger" }) {
  const pct = Math.min(100, Math.max(0, (value / Math.max(max, 1)) * 100));
  const color = tone === "danger" ? "bg-danger" : tone === "warn" ? "bg-warn" : "bg-accent";
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
      <motion.div
        className={`h-full rounded-full ${color}`}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="safe-bottom max-h-[90dvh] w-full overflow-y-auto rounded-t-[28px] border border-line bg-surface p-6 shadow-float sm:max-w-lg sm:rounded-[28px]"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line sm:hidden" aria-hidden />
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-lg font-bold tracking-tight text-ink">{title}</h3>
              <button onClick={onClose} aria-label="Close" className="rounded-full p-1.5 text-ink-2 hover:bg-surface-2">
                <X size={18} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Calm, helpful empty state with one clear next step. */
export function EmptyState({
  icon: Icon,
  title,
  body,
  action,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="glass-card flex flex-col items-center rounded-[24px] px-6 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent">
        <Icon size={20} />
      </span>
      <p className="mt-4 text-[15px] font-semibold">{title}</p>
      <p className="mt-1 max-w-sm text-sm leading-relaxed text-ink-2">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** Renders children only when a trip exists; otherwise points the user to the AI planner. */
export function RequireTrip({ children, title, body }: { children: ReactNode; title?: string; body?: string }) {
  const trip = useActiveTrip();
  if (trip) return <>{children}</>;
  return (
    <div className="pt-10">
      <EmptyState
        icon={Sparkles}
        title={title ?? "No trip yet"}
        body={body ?? "Tell the AI where you’re going and it will build your itinerary, packing list and travel guide."}
        action={
          <Link href="/plan" className={btnPrimary}>
            <Sparkles size={16} /> Plan a trip with AI
          </Link>
        }
      />
    </div>
  );
}

export const inputCls =
  "w-full rounded-2xl border border-line bg-surface px-4 py-3 text-[15px] text-ink placeholder:text-ink-3 transition focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/10";

export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-bg transition hover:opacity-90 active:scale-[0.98] disabled:opacity-40";

export const btnAccent =
  "inline-flex items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-ink transition hover:opacity-90 active:scale-[0.98] disabled:opacity-40";

export const btnGhost =
  "inline-flex items-center justify-center gap-2 rounded-full bg-surface px-5 py-3 text-sm font-semibold text-ink shadow-card transition hover:bg-surface-2 active:scale-[0.98] disabled:opacity-40";
