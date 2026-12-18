"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Coins, LifeBuoy, Plus, Sparkles, MapPin, Clock } from "lucide-react";
import { useState } from "react";
import { Card, Badge, ProgressBar, SectionLabel, PageHeader, btnPrimary, btnGhost } from "@/components/ui";
import { NewTripModal } from "@/components/NewTripModal";
import { WorldClock } from "@/components/WorldClock";
import { useActiveTrip, useTravelStore } from "@/store/useTravelStore";
import { useNow } from "@/hooks/useNow";
import { useRates } from "@/hooks/useRates";
import { daysUntil, addDays, prettyDate, timeKey } from "@/lib/time";
import { formatINR, toInr } from "@/lib/currency";

export default function DashboardPage() {
  const trip = useActiveTrip();
  const now = useNow();
  const setChatOpen = useTravelStore((s) => s.setChatOpen);
  const { toInr: rates } = useRates();
  const [newOpen, setNewOpen] = useState(false);

  const countdown = now ? daysUntil(trip.startDate, now) : null;
  const endDate = addDays(trip.startDate, trip.days - 1);

  // Trip readiness = average of packing, bookings and offline-ready documents.
  const packPct = trip.packing.length ? (trip.packing.filter((p) => p.packed).length / trip.packing.length) * 100 : 0;
  const bookedPct = trip.items.length
    ? (trip.items.filter((i) => i.status !== "planned").length / trip.items.length) * 100
    : 0;
  const docsPct = trip.documents.length
    ? (trip.documents.filter((d) => d.offlineReady).length / trip.documents.length) * 100
    : 0;
  const readiness = Math.round((packPct + bookedPct + docsPct) / 3);

  // "Happening next" = earliest item not yet completed.
  const next = [...trip.items]
    .filter((i) => i.status !== "completed")
    .sort((a, b) => a.day - b.day || timeKey(a.time) - timeKey(b.time))[0];

  const spent = trip.expenses.reduce((sum, e) => sum + toInr(e.amount, e.currency, rates), 0);
  const budgetTotal = trip.dailyBudget * trip.days;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={`${trip.days} days · ${trip.travelers} travellers`}
        title={`${trip.days} Days in ${trip.destination}`}
        action={
          <button onClick={() => setNewOpen(true)} className={btnGhost}>
            <Plus size={16} /> New trip
          </button>
        }
      />

      {/* Active trip hero */}
      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <Card className="relative overflow-hidden p-6 sm:p-8">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent-soft opacity-70 blur-3xl" aria-hidden />
          <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="accent">{countdown === null ? "—" : countdown > 0 ? `Starts in ${countdown} days` : countdown === 0 ? "Departs today" : "In progress"}</Badge>
                <Badge>{prettyDate(trip.startDate)} – {prettyDate(endDate)}</Badge>
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-sm text-ink-2">
                  <MapPin size={14} /> {trip.destination}, {trip.country}
                </p>
                <p className="mt-1 text-4xl font-semibold tracking-tight sm:text-5xl">
                  {countdown !== null && countdown > 0 ? (
                    <>
                      {countdown}
                      <span className="ml-2 text-xl font-medium text-ink-3">days to go</span>
                    </>
                  ) : (
                    "Enjoy the trip"
                  )}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => setChatOpen(true)} className={btnPrimary}>
                  <Sparkles size={16} /> Ask AI to adjust
                </button>
                <Link href="/itinerary" className={btnGhost}>
                  View itinerary <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>

            {/* Readiness ring */}
            <div className="flex items-center gap-5 md:flex-col md:items-center md:gap-3">
              <Ring value={readiness} />
              <div className="space-y-1 text-sm md:text-center">
                <p className="font-medium text-ink">Trip readiness</p>
                <p className="text-ink-3">Packing · Bookings · Docs</p>
              </div>
            </div>
          </div>
        </Card>
      </motion.section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Happening next */}
        <section className="lg:col-span-2">
          <SectionLabel>Happening next</SectionLabel>
          <Card className="p-6">
            {next ? (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wider text-ink-3">
                      Day {next.day} · {next.slot} · {next.time}
                    </p>
                    <p className="mt-1.5 text-xl font-semibold leading-snug">{next.title}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-2">
                      <MapPin size={14} /> {next.location}
                    </p>
                    {next.notes && <p className="mt-2 text-sm text-ink-3">{next.notes}</p>}
                  </div>
                  <Badge tone={next.status === "booked" ? "success" : "neutral"}>{next.status}</Badge>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <QuickToggle href="/expenses" icon={Coins} label="Currency" />
                  <QuickToggle href="/utilities" icon={LifeBuoy} label="SOS" tone="danger" />
                  <button
                    onClick={() => setChatOpen(true)}
                    className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-surface-2 p-3.5 text-xs font-medium text-ink transition hover:border-accent active:scale-[0.98]"
                  >
                    <Sparkles size={18} className="text-accent" /> Assistant
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-ink-2">Nothing scheduled. Ask the AI Companion to plan a day.</p>
            )}
          </Card>
        </section>

        <section>
          <SectionLabel>World clock</SectionLabel>
          <WorldClock home={trip.homeTimezone} dest={trip.timezone} destLabel={trip.destination} />
        </section>
      </div>

      {/* Stats */}
      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Budget left" value={formatINR(Math.max(0, budgetTotal - spent))} sub={`of ${formatINR(budgetTotal)} total`} progress={(spent / Math.max(budgetTotal, 1)) * 100} />
        <StatCard label="Packed" value={`${trip.packing.filter((p) => p.packed).length}/${trip.packing.length}`} sub="items ready" progress={packPct} />
        <StatCard label="Plans booked" value={`${trip.items.filter((i) => i.status !== "planned").length}/${trip.items.length}`} sub="confirmed" progress={bookedPct} />
      </section>

      {/* Day strip */}
      <section>
        <SectionLabel>Your days</SectionLabel>
        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          {Array.from({ length: trip.days }, (_, i) => i + 1).map((d) => {
            const dayItems = trip.items.filter((i) => i.day === d);
            return (
              <Link
                key={d}
                href={`/itinerary?day=${d}`}
                className="min-w-[160px] rounded-2xl border border-line bg-surface p-4 transition hover:border-accent"
              >
                <p className="text-xs font-medium text-ink-3">Day {d}</p>
                <p className="mt-1 text-sm font-semibold">{prettyDate(addDays(trip.startDate, d - 1))}</p>
                <p className="mt-3 text-xs text-ink-2">{dayItems.length} plans</p>
                <div className="mt-2">
                  <ProgressBar value={dayItems.filter((i) => i.status !== "planned").length} max={Math.max(dayItems.length, 1)} />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <p className="flex items-center gap-1.5 text-xs text-ink-3">
        <Clock size={12} /> Everything here works offline. Trips are saved on this device.
      </p>

      <NewTripModal open={newOpen} onClose={() => setNewOpen(false)} />
    </div>
  );
}

function Ring({ value }: { value: number }) {
  const r = 46;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-28 w-28 shrink-0">
      <svg viewBox="0 0 110 110" className="-rotate-90" aria-hidden>
        <circle cx="55" cy="55" r={r} className="fill-none stroke-surface-2" strokeWidth="9" />
        <motion.circle
          cx="55"
          cy="55"
          r={r}
          className="fill-none stroke-accent"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (value / 100) * c }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-2xl font-semibold tabular-nums">{value}%</span>
      </div>
    </div>
  );
}

function QuickToggle({
  href,
  icon: Icon,
  label,
  tone,
}: {
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  tone?: "danger";
}) {
  return (
    <Link
      href={href}
      className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-surface-2 p-3.5 text-xs font-medium text-ink transition hover:border-accent active:scale-[0.98]"
    >
      <Icon size={18} className={tone === "danger" ? "text-danger" : "text-accent"} />
      {label}
    </Link>
  );
}

function StatCard({ label, value, sub, progress }: { label: string; value: string; sub: string; progress: number }) {
  return (
    <Card className="p-5">
      <p className="text-xs font-medium text-ink-3">{label}</p>
      <p className="mt-1.5 text-2xl font-semibold tabular-nums tracking-tight">{value}</p>
      <p className="mt-0.5 text-xs text-ink-2">{sub}</p>
      <div className="mt-4">
        <ProgressBar value={Math.min(progress, 100)} tone={progress > 100 ? "danger" : "accent"} />
      </div>
    </Card>
  );
}
