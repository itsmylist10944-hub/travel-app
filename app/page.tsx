"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CalendarDays, Luggage, Wallet, LifeBuoy, MapPin, Moon, Sun, Map, X, FileText, Sparkles } from "@/components/icons";
import { Card, SectionLabel, EmptyState, btnPrimary } from "@/components/ui";
import { Avatar, Orb, PhotoCover, PhotoCredit } from "@/components/brand";
import { WorldClock } from "@/components/WorldClock";
import { CountUp } from "@/components/motion";
import { ChatFirst } from "@/components/chat/ChatFirst";
import { useTravelStore, useTrip } from "@/store/useTravelStore";
import { useEffect } from "react";
import { useNow } from "@/hooks/useNow";
import { useRates } from "@/hooks/useRates";
import { daysUntil, addDays, prettyDate, rangeLabel, timeKey } from "@/lib/time";
import { formatINR, toInr } from "@/lib/currency";
import { DESTINATIONS } from "@/lib/destinations";

export default function HomePage() {
  const hasTrips = useTravelStore((s) => s.trips.length > 0);
  // AI chat-first is the starting point for all users now
  return <ChatFirst initialDestinations={DESTINATIONS} />;
}

const DAY_CROPS = ["50% 50%", "15% 40%", "85% 60%", "50% 15%", "30% 80%", "70% 30%", "50% 90%"];

function greeting(now: Date | null) {
  if (!now) return "Hello,";
  const h = now.getHours();
  return h < 12 ? "Good morning," : h < 17 ? "Good afternoon," : "Good evening,";
}

function Dashboard() {
  const trip = useTrip();
  const now = useNow();
  const profile = useTravelStore((s) => s.profile);
  const theme = useTravelStore((s) => s.theme);
  const setTheme = useTravelStore((s) => s.setTheme);
  const setChatOpen = useTravelStore((s) => s.setChatOpen);
  const removeTip = useTravelStore((s) => s.removeTip);
  const { toInr: rates } = useRates();

  // Open at the top (and cancel any smooth scroll still running from the planning chat).
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const countdown = now ? daysUntil(trip.startDate, now) : null;
  const sameZone = trip.timezone === trip.homeTimezone;
  const currentDay = countdown !== null && countdown <= 0 && countdown > -trip.days ? 1 - countdown : null;

  const packed = trip.packing.filter((p) => p.packed).length;
  const booked = trip.items.filter((i) => i.status !== "planned").length;
  const spent = trip.expenses.reduce((sum, e) => sum + toInr(e.amount, e.currency, rates), 0);
  const budgetTotal = trip.dailyBudget * trip.days;
  const next = [...trip.items].filter((i) => i.status !== "completed").sort((a, b) => a.day - b.day || timeKey(a.time) - timeKey(b.time))[0];
  const highlightDay = currentDay ?? next?.day ?? 1;

  const when =
    countdown === null
      ? ""
      : currentDay
        ? `You’re on day ${currentDay} of ${trip.days} in ${trip.destination}.`
        : countdown > 1
          ? `Your ${trip.destination} trip starts in ${countdown} days.`
          : countdown === 1
            ? `Your ${trip.destination} trip starts tomorrow.`
            : countdown === 0
              ? `Your ${trip.destination} trip starts today.`
              : `Your ${trip.destination} trip is complete.`;

  return (
    <div className="stagger space-y-8">
      {/* Greeting (reference: avatar, "Good morning," + name, round icon buttons) */}
      <section className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar name={profile?.name} size={46} />
          <div className="leading-tight">
            <p className="text-[13px] text-ink-3">{greeting(now)}</p>
            <p className="text-[18px] font-semibold">{profile?.name?.split(" ")[0] || "Traveller"} 👋</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/trips" aria-label="All trips" className="flex h-11 w-11 items-center justify-center rounded-full bg-surface shadow-card">
            <Map size={18} />
          </Link>
          <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label="Toggle theme" className="flex h-11 w-11 items-center justify-center rounded-full bg-surface shadow-card">
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </section>

      {/* AI Insight */}
      <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-[26px] p-5">
        <div className="flex items-start gap-3">
          <Orb size={40} />
          <div className="min-w-0">
            <p className="text-[16px] font-semibold">AI Insight</p>
            <p className="mt-1 text-[13.5px] leading-relaxed text-ink-2">
              {when} You’ve packed{" "}
              <span className="font-semibold text-ink">
                <CountUp value={packed} /> of {trip.packing.length}
              </span>{" "}
              items and booked{" "}
              <span className="font-semibold text-ink">
                <CountUp value={booked} /> of {trip.items.length}
              </span>{" "}
              plans.
            </p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Link href="/itinerary" className="rounded-full bg-ink py-3 text-center text-sm font-semibold text-bg active:scale-[0.98]">
            View itinerary
          </Link>
          <button onClick={() => setChatOpen(true)} className="rounded-full bg-surface py-3 text-sm font-semibold shadow-card ring-1 ring-line/60 active:scale-[0.98]">
            Ask AI
          </button>
        </div>
      </motion.section>

      {/* Trip card */}
      <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <PhotoCover name={trip.destination} className="h-[300px] rounded-[28px] shadow-float sm:h-[360px]" priority sizes="(max-width: 768px) 100vw, 1000px">
          <div className="flex h-full flex-col justify-between p-5 text-white">
            <div className="flex flex-wrap gap-2">
              <span className="glass rounded-full px-3 py-1.5 text-xs font-semibold">{rangeLabel(trip.startDate, trip.days)}</span>
              <span className="glass rounded-full px-3 py-1.5 text-xs font-semibold">
                {trip.travelers} {trip.travelers === 1 ? "traveller" : "travellers"}
              </span>
            </div>
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="flex items-center gap-1 text-[13px] font-medium text-white/85">
                  <MapPin size={13} /> {trip.country}
                </p>
                <p className="display text-[40px] text-white sm:text-[48px]">{trip.destination}</p>
              </div>
              <div className="glass rounded-[18px] px-3.5 py-2 text-right">
                <p className="text-[11px] font-medium text-white/80">Per day</p>
                <p className="text-[15px] font-semibold">
                  <CountUp value={trip.dailyBudget} format={formatINR} />
                </p>
              </div>
            </div>
          </div>
        </PhotoCover>
        <PhotoCredit name={trip.destination} dark className="mt-2 block text-right" />
      </motion.section>

      {/* Tools (reference: "What to Explore?" tiles) */}
      <section>
        <SectionLabel>Trip tools</SectionLabel>
        <div className="grid grid-cols-4 gap-2">
          <Tool href="/itinerary" icon={CalendarDays} label="Itinerary" sub={`${trip.items.length} plans`} active />
          <Tool href="/packing" icon={Luggage} label="Packing" sub={`${packed}/${trip.packing.length}`} />
          <Tool href="/expenses" icon={Wallet} label="Money" sub={`${formatINR(Math.max(0, budgetTotal - spent))} left`} />
          <Tool href="/utilities?tab=sos" icon={LifeBuoy} label="SOS" sub="Offline" />
        </div>
      </section>

      {/* Up next (reference: list row with photo, location, small blue pill) */}
      <section>
        <SectionLabel action={<Link href="/itinerary" className="text-[13px] font-medium text-ink-3 hover:text-ink">View all</Link>}>Up next</SectionLabel>
        {next ? (
          <Card className="flex items-center gap-4 p-2.5 pr-4">
            <PhotoCover name={trip.destination} className="h-[96px] w-[96px] shrink-0 rounded-[18px]" shade="none" sizes="100px" position={DAY_CROPS[(next.day - 1) % DAY_CROPS.length]} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[16px] font-semibold">{next.title}</p>
              <p className="mt-0.5 flex items-center gap-1 truncate text-[12.5px] text-ink-3">
                <MapPin size={12} /> {next.location}
              </p>
              <p className="mt-1 text-[12.5px] text-ink-2">
                Day {next.day} · <span className="font-semibold text-accent">{next.time}</span> · {prettyDate(addDays(trip.startDate, next.day - 1))}
              </p>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${next.title}, ${next.location}`)}`}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block rounded-full bg-accent-soft px-3 py-1 text-[12px] font-semibold text-accent hover:bg-accent hover:text-white"
              >
                Directions
              </a>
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
      </section>

      {/* Days (reference: family-tree cards, the focused one in soft blue) */}
      <section>
        <SectionLabel action={<Link href="/itinerary" className="text-[13px] font-medium text-ink-3 hover:text-ink">View all</Link>}>Your days</SectionLabel>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: trip.days }, (_, i) => i + 1).map((d) => {
            const count = trip.items.filter((i) => i.day === d).length;
            const focus = d === highlightDay;
            return (
              <Link
                key={d}
                href={`/itinerary?day=${d}`}
                className={`lift rounded-[20px] p-3.5 ${focus ? "bg-accent-soft ring-1 ring-accent/40" : "glass-card"}`}
              >
                <div className="flex items-center gap-2.5">
                  <PhotoCover name={trip.destination} className="h-10 w-10 shrink-0 rounded-full ring-2 ring-white" shade="none" sizes="48px" position={DAY_CROPS[(d - 1) % DAY_CROPS.length]} />
                  <div className="min-w-0 leading-tight">
                    <p className="text-[14px] font-semibold">Day {d}</p>
                    <p className="truncate text-[12px] text-ink-3">{prettyDate(addDays(trip.startDate, d - 1))}</p>
                  </div>
                </div>
                <p className={`mt-3 flex items-center gap-1.5 text-[12px] font-medium ${focus ? "text-accent" : "text-ink-2"}`}>
                  <FileText size={13} /> {count ? `${count} ${count === 1 ? "plan" : "plans"}` : "Free day"}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {!sameZone && (
        <section>
          <SectionLabel>Clocks</SectionLabel>
          <WorldClock home={trip.homeTimezone} dest={trip.timezone} destLabel={trip.destination} />
        </section>
      )}

      {trip.tips.length > 0 && (
        <section>
          <SectionLabel>Good to know</SectionLabel>
          <Card className="divide-y divide-line/70">
            {trip.tips.map((t) => (
              <div key={t} className="flex items-start gap-3 px-5 py-4">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                <p className="flex-1 text-[14px] leading-relaxed text-ink-2">{t}</p>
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

function Tool({
  href,
  icon: Icon,
  label,
  sub,
  active,
}: {
  href: string;
  icon: React.ComponentType<{ size?: number }>;
  label: string;
  sub: string;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`lift flex flex-col items-center gap-2 rounded-[20px] px-1 py-3.5 text-center ${active ? "bg-accent-soft ring-1 ring-accent/40" : "glass-card"}`}
    >
      <span className={`flex h-9 w-9 items-center justify-center rounded-full ${active ? "bg-white text-accent" : "bg-surface-2 text-ink-2"}`}>
        <Icon size={17} />
      </span>
      <span className="leading-tight">
        <span className={`block text-[12px] font-semibold ${active ? "text-accent" : "text-ink"}`}>{label}</span>
        <span className="block truncate text-[10.5px] text-ink-3">{sub}</span>
      </span>
    </Link>
  );
}
