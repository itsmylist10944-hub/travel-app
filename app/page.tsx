"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Coins, FileText, LifeBuoy, MapPin, BookOpen, Sparkles, X, CalendarDays } from "lucide-react";
import { Card, Badge, ProgressBar, SectionLabel, EmptyState, btnPrimary } from "@/components/ui";
import { TripCover } from "@/components/brand";
import { WorldClock } from "@/components/WorldClock";
import { ChatHome } from "@/components/chat/ChatHome";
import { useTravelStore, useTrip } from "@/store/useTravelStore";
import { useNow } from "@/hooks/useNow";
import { useRates } from "@/hooks/useRates";
import { daysUntil, addDays, prettyDate, rangeLabel, timeKey } from "@/lib/time";
import { formatINR, toInr } from "@/lib/currency";

export default function HomePage() {
  const hasTrips = useTravelStore((s) => s.trips.length > 0);
  // AI chat is the starting point until the first trip exists.
  return hasTrips ? <Dashboard /> : <ChatHome />;
}

function Dashboard() {
  const trip = useTrip();
  const now = useNow();
  const setChatOpen = useTravelStore((s) => s.setChatOpen);
  const removeTip = useTravelStore((s) => s.removeTip);
  const { toInr: rates } = useRates();

  const countdown = now ? daysUntil(trip.startDate, now) : null;
  // Domestic trips share the home time zone — a second clock adds nothing.
  const sameZone = trip.timezone === trip.homeTimezone;
  const status =
    countdown === null ? "" : countdown > 1 ? `In ${countdown} days` : countdown === 1 ? "Tomorrow" : countdown === 0 ? "Today" : countdown > -trip.days ? `Day ${1 - countdown} of ${trip.days}` : "Completed";

  const packPct = trip.packing.length ? (trip.packing.filter((p) => p.packed).length / trip.packing.length) * 100 : 0;
  const bookedPct = trip.items.length ? (trip.items.filter((i) => i.status !== "planned").length / trip.items.length) * 100 : 0;
  const docsPct = trip.documents.length ? (trip.documents.filter((d) => d.offlineReady).length / trip.documents.length) * 100 : 0;
  const readiness = Math.round((packPct + bookedPct + docsPct) / 3);

  const next = [...trip.items].filter((i) => i.status !== "completed").sort((a, b) => a.day - b.day || timeKey(a.time) - timeKey(b.time))[0];
  const spent = trip.expenses.reduce((sum, e) => sum + toInr(e.amount, e.currency, rates), 0);
  const budgetTotal = trip.dailyBudget * trip.days;

  return (
    <div className="space-y-8">
      {/* Hero */}
      <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
        <TripCover name={trip.destination} className="rounded-[32px] shadow-float">
          <div className="flex min-h-[260px] flex-col justify-between gap-8 p-6 text-white sm:min-h-[300px] sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              {status && <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-md">{status}</span>}
              <span className="rounded-full bg-black/20 px-3 py-1 text-xs font-semibold backdrop-blur-md">{rangeLabel(trip.startDate, trip.days)}</span>
            </div>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="flex items-center gap-1.5 text-sm font-medium text-white/80">
                  <MapPin size={14} /> {trip.country}
                </p>
                <h1 className="mt-1 text-[44px] font-bold leading-none tracking-tight sm:text-[60px]">{trip.destination}</h1>
                <p className="mt-3 text-sm font-medium text-white/85">
                  {trip.days} days · {trip.travelers} {trip.travelers === 1 ? "traveller" : "travellers"}
                </p>
              </div>
              <Ring value={readiness} />
            </div>
          </div>
        </TripCover>
      </motion.section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Next up */}
        <section className={sameZone ? "lg:col-span-3" : "lg:col-span-2"}>
          <SectionLabel action={<Link href="/itinerary" className="flex items-center gap-1 text-xs font-semibold text-ink-2 hover:text-ink">Full itinerary <ArrowUpRight size={13} /></Link>}>
            Next up
          </SectionLabel>
          {next ? (
            <Card className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-3">
                    Day {next.day} · {prettyDate(addDays(trip.startDate, next.day - 1))} · {next.time}
                  </p>
                  <p className="mt-2 text-xl font-bold leading-snug tracking-tight">{next.title}</p>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${next.title}, ${next.location}`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-ink-2 hover:text-accent"
                  >
                    <MapPin size={14} /> {next.location}
                  </a>
                  {next.notes && <p className="mt-2 text-sm text-ink-3">{next.notes}</p>}
                </div>
                <Badge tone={next.status === "booked" ? "info" : "neutral"}>{next.status}</Badge>
              </div>
            </Card>
          ) : (
            <EmptyState
              icon={CalendarDays}
              title="Nothing planned yet"
              body={`Ask your companion for ideas in ${trip.destination}, or add plans yourself.`}
              action={
                <button onClick={() => setChatOpen(true)} className={btnPrimary}>
                  <Sparkles size={16} /> Suggest plans
                </button>
              }
            />
          )}

          {/* Quick tools */}
          <div className="mt-4 grid grid-cols-4 gap-2">
            <Tool href="/expenses" icon={Coins} label="Currency" />
            <Tool href="/utilities?tab=sheet" icon={BookOpen} label="Guide" />
            <Tool href="/utilities?tab=vault" icon={FileText} label="Docs" />
            <Tool href="/utilities?tab=sos" icon={LifeBuoy} label="SOS" danger />
          </div>
        </section>

        {!sameZone && (
          <section>
            <SectionLabel>Clocks</SectionLabel>
            <WorldClock home={trip.homeTimezone} dest={trip.timezone} destLabel={trip.destination} />
          </section>
        )}
      </div>

      {/* Stats */}
      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Budget left"
          value={formatINR(Math.max(0, budgetTotal - spent))}
          sub={`of ${formatINR(budgetTotal)} · ${formatINR(trip.dailyBudget)}/day`}
          progress={(spent / Math.max(budgetTotal, 1)) * 100}
          href="/expenses"
        />
        <StatCard
          label="Packed"
          value={`${trip.packing.filter((p) => p.packed).length} of ${trip.packing.length}`}
          sub={`For ${trip.climate} weather`}
          progress={packPct}
          href="/packing"
        />
        <StatCard
          label="Booked"
          value={`${trip.items.filter((i) => i.status !== "planned").length} of ${trip.items.length}`}
          sub="Plans confirmed"
          progress={bookedPct}
          href="/itinerary"
        />
      </section>

      {/* Days */}
      <section>
        <SectionLabel>Your days</SectionLabel>
        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          {Array.from({ length: trip.days }, (_, i) => i + 1).map((d) => {
            const dayItems = trip.items.filter((i) => i.day === d).sort((a, b) => timeKey(a.time) - timeKey(b.time));
            return (
              <Link key={d} href={`/itinerary?day=${d}`} className="w-[200px] shrink-0 rounded-3xl border border-line bg-surface p-4 transition hover:border-accent">
                <div className="flex items-baseline justify-between">
                  <p className="text-sm font-bold">Day {d}</p>
                  <p className="text-xs text-ink-3">{prettyDate(addDays(trip.startDate, d - 1))}</p>
                </div>
                <ul className="mt-3 space-y-1.5">
                  {dayItems.slice(0, 3).map((it) => (
                    <li key={it.id} className="truncate text-[13px] text-ink-2">
                      <span className="tabular-nums text-ink-3">{it.time}</span> {it.title}
                    </li>
                  ))}
                  {dayItems.length === 0 && <li className="text-[13px] text-ink-3">Free day</li>}
                </ul>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Pinned tips */}
      {trip.tips.length > 0 && (
        <section>
          <SectionLabel>Good to know</SectionLabel>
          <Card className="divide-y divide-line">
            {trip.tips.map((t) => (
              <div key={t} className="flex items-start gap-3 px-5 py-3.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                <p className="flex-1 text-sm leading-relaxed text-ink-2">{t}</p>
                <button onClick={() => removeTip(t)} aria-label="Dismiss tip" className="rounded-full p-1 text-ink-3 hover:bg-surface-2 hover:text-ink">
                  <X size={14} />
                </button>
              </div>
            ))}
          </Card>
        </section>
      )}
    </div>
  );
}

function Ring({ value }: { value: number }) {
  const r = 30;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-black/20 py-2 pl-2 pr-4 backdrop-blur-md">
      <div className="relative h-[72px] w-[72px]">
        <svg viewBox="0 0 72 72" className="-rotate-90" aria-hidden>
          <circle cx="36" cy="36" r={r} fill="none" stroke="rgb(255 255 255 / 0.25)" strokeWidth="6" />
          <motion.circle
            cx="36"
            cy="36"
            r={r}
            fill="none"
            stroke="#fff"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            animate={{ strokeDashoffset: c - (value / 100) * c }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-base font-bold tabular-nums">{value}%</span>
      </div>
      <div className="text-xs">
        <p className="font-bold">Trip ready</p>
        <p className="text-white/75">Packing · bookings · docs</p>
      </div>
    </div>
  );
}

function Tool({ href, icon: Icon, label, danger }: { href: string; icon: React.ComponentType<{ size?: number; className?: string }>; label: string; danger?: boolean }) {
  return (
    <Link href={href} className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-surface py-3.5 text-xs font-semibold text-ink transition hover:border-accent active:scale-[0.97]">
      <Icon size={19} className={danger ? "text-danger" : "text-accent"} />
      {label}
    </Link>
  );
}

function StatCard({ label, value, sub, progress, href }: { label: string; value: string; sub: string; progress: number; href: string }) {
  return (
    <Link href={href} className="block rounded-3xl border border-line bg-surface p-5 shadow-card transition hover:border-accent">
      <p className="text-xs font-semibold text-ink-3">{label}</p>
      <p className="mt-1.5 text-2xl font-bold tabular-nums tracking-tight">{value}</p>
      <p className="mt-0.5 text-xs text-ink-2">{sub}</p>
      <div className="mt-4">
        <ProgressBar value={Math.min(progress, 100)} tone={progress > 100 ? "danger" : "accent"} />
      </div>
    </Link>
  );
}
