"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Segmented } from "@/components/motion";
import { ArrowLeft, MapPin, Moon, Mountain, Plane, RotateCcw, Settings, Sun, Sunset, Users } from "@/components/icons";
import { Avatar, Orb, PhotoCover, Wordmark } from "@/components/brand";
import { useChat } from "@/components/chat/useChat";
import { ChatMessages } from "@/components/chat/ChatMessages";
import { Composer } from "@/components/chat/Composer";
import { NEW_CHAT, useTravelStore } from "@/store/useTravelStore";
import { useSpeechRecognition } from "@/hooks/useSpeech";
import { COUNTRIES, DESTINATIONS, type Destination, type Tag } from "@/lib/destinations";

const REGIONS = ["All", "India", "Asia", "Middle East", "Europe"] as const;
type Region = (typeof REGIONS)[number];

const REGION_OF: Record<Destination["country"], Region> = {
  india: "India",
  japan: "Asia",
  thailand: "Asia",
  indonesia: "Asia",
  singapore: "Asia",
  uae: "Middle East",
  france: "Europe",
  uk: "Europe",
};

const TAG_LABEL: Record<Tag, string> = {
  nature: "Nature", culture: "Culture", food: "Food", cafe: "Cafés", adventure: "Adventure",
  shopping: "Shopping", nightlife: "Nightlife", beach: "Beaches", indoor: "Museums", views: "Views",
};

/** Two most common themes among a destination's spots. */
function themes(d: Destination): string[] {
  const count = new Map<Tag, number>();
  d.spots.forEach((s) => s.g.forEach((g) => g !== "indoor" && count.set(g, (count.get(g) ?? 0) + 1)));
  return [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([t]) => TAG_LABEL[t]);
}

const EXPLORE = [
  { icon: Sunset, label: "Weekend getaway", prompt: "Weekend in Goa with 4 friends on a budget" },
  { icon: Users, label: "Family trip", prompt: "3 days in Jaipur with family, culture and food" },
  { icon: Mountain, label: "Into the hills", prompt: "4 days in Manali with my partner, adventure" },
  { icon: Plane, label: "Go abroad", prompt: "5 days in Kyoto in April, temples and food" },
];

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning," : h < 17 ? "Good afternoon," : "Good evening,";
}

/** The starting point: plan a new trip by talking to the AI. */
export function ChatHome() {
  const router = useRouter();
  const profile = useTravelStore((s) => s.profile);
  const hasTrips = useTravelStore((s) => s.trips.length > 0);
  const setChat = useTravelStore((s) => s.setChat);
  const theme = useTravelStore((s) => s.theme);
  const setTheme = useTravelStore((s) => s.setTheme);
  const { messages, busy, send, apply, applyAll } = useChat("new");
  const voice = useSpeechRecognition((text) => send(text));
  const [region, setRegion] = useState<Region>("All");

  // Scroll to the true bottom so the sticky composer never covers the latest card.
  useEffect(() => {
    if (messages.length) window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const shown = useMemo(() => DESTINATIONS.filter((d) => region === "All" || REGION_OF[d.country] === region), [region]);

  function onApply(id: string, idx: number) {
    const created = apply(id, idx);
    if (created) {
      // The overview replaces this screen in place, so reset the scroll explicitly.
      window.scrollTo({ top: 0 });
      router.push("/");
    }
  }

  const name = profile?.name?.split(" ")[0];
  const started = messages.length > 0;

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-2xl items-center justify-between px-5">
          {hasTrips ? (
            <Link href="/" className="flex items-center gap-2 rounded-full bg-surface px-4 py-2.5 text-sm font-semibold shadow-card">
              <ArrowLeft size={16} /> My trips
            </Link>
          ) : started ? (
            <Wordmark />
          ) : (
            <div className="flex items-center gap-3">
              <Avatar name={name} size={46} />
              <div className="leading-tight">
                <p className="text-[13px] text-ink-3">{greeting()}</p>
                <p className="text-[18px] font-semibold">{name || "Traveller"} 👋</p>
              </div>
            </div>
          )}
          <div className="flex items-center gap-2">
            {started ? (
              <button onClick={() => setChat(NEW_CHAT, () => [])} className="flex h-11 items-center gap-1.5 rounded-full bg-surface px-4 text-sm font-semibold text-ink-2 shadow-card hover:text-ink">
                <RotateCcw size={15} /> Start over
              </button>
            ) : (
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                aria-label="Toggle theme"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-ink shadow-card"
              >
                {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            )}
            <Link href="/settings" aria-label="Settings" className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-ink shadow-card">
              <Settings size={18} />
            </Link>
          </div>
        </div>
      </header>

      {!started ? (
        <main className="stagger mx-auto w-full max-w-2xl flex-1 space-y-8 px-5 pb-14 pt-2">
          <section>
            <h1 className="display text-[28px]">Where to next?</h1>
            <div className="mt-4">
              <Composer large onSend={send} busy={busy} placeholder="Ask me to plan a trip…" />
            </div>
          </section>

          {/* AI Insight style card */}
          <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-[26px] p-5 blur-enter">
            <div className="flex items-start gap-3">
              <Orb size={40} active={voice.listening} />
              <div className="min-w-0">
                <p className="text-[16px] font-semibold">AI Trip Planner</p>
                <p className="mt-1 text-[13px] leading-relaxed text-ink-2">
                  {voice.listening
                    ? voice.interim || "Listening… tell me where, when and who’s coming."
                    : <>Tell me where, when and who’s coming. I’ll plan <span className="font-semibold text-ink">every day</span>, pack for the weather and set a budget.</>}
                </p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button onClick={() => send("Plan 3 days in Coorg for 2, nature and cafés")} className="lift rounded-full bg-ink py-3 text-sm font-semibold text-bg active:scale-[0.98]">
                Try an example
              </button>
              <button
                onClick={() => (voice.listening ? voice.stop() : voice.start())}
                disabled={!voice.supported}
                className="lift rounded-full bg-surface py-3 text-sm font-semibold text-ink shadow-card ring-1 ring-line/60 active:scale-[0.98] disabled:opacity-40"
              >
                {voice.listening ? "Stop" : "Ask by voice"}
              </button>
            </div>
            {voice.error && <p className="mt-3 text-xs text-danger">{voice.error}</p>}
          </motion.section>

          {/* What to explore */}
          <section>
            <h2 className="text-[19px] font-semibold tracking-tight">What to explore?</h2>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {EXPLORE.map(({ icon: Icon, label, prompt }, i) => (
                <button
                  key={label}
                  onClick={() => send(prompt)}
                  className={`lift blur-enter flex flex-col items-center gap-2 rounded-[20px] px-1 py-3.5 text-center transition-all ${
                    i === 0 ? "bg-accent-soft ring-1 ring-accent/40" : "glass-card"
                  }`}
                  style={{ animationDelay: `${i * 0.08}s` }}
                >
                  <span className={`flex h-9 w-9 items-center justify-center rounded-full ${i === 0 ? "bg-white text-accent" : "bg-surface-2 text-ink-2"}`}>
                    <Icon size={17} />
                  </span>
                  <span className={`text-[11.5px] font-semibold leading-tight ${i === 0 ? "text-accent" : "text-ink-2"}`}>{label}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Destinations list */}
          <section>
            <div className="flex items-center justify-between">
              <h2 className="text-[19px] font-semibold tracking-tight">Popular destinations</h2>
              <span className="text-[13px] text-ink-3">{shown.length} places</span>
            </div>
            <Segmented id="regions" options={REGIONS} value={region} onChange={setRegion} className="-mx-5 mt-3 px-5" />
            <ul className="mt-4 space-y-3">
              <AnimatePresence mode="popLayout" initial={false}>
              {shown.map((d, i) => (
                <motion.li
                  key={d.key}
                  layout
                  initial={{ opacity: 0, y: 12, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 380, damping: 32, delay: Math.min(i, 6) * 0.035 }}
                >
                  <div className="glass-card lift depth-enter flex items-center gap-4 rounded-[22px] p-2.5 pr-4">
                    <PhotoCover name={d.name} className="h-[92px] w-[92px] shrink-0 rounded-[18px]" shade="none" sizes="100px" priority={i < 3} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[16px] font-semibold">{d.name}</p>
                      <p className="mt-0.5 flex items-center gap-1 truncate text-[12.5px] text-ink-3">
                        <MapPin size={12} /> {d.region === d.name ? COUNTRIES[d.country].name : d.region}
                      </p>
                      <p className="mt-1 truncate text-[12.5px] text-ink-2">
                        Best for <span className="font-semibold text-accent">{themes(d).join(" & ")}</span>
                      </p>
                      <button
                        onClick={() => send(`Plan 3 days in ${d.name}`)}
                        className="mt-2 rounded-full bg-accent-soft px-3 py-1 text-[12px] font-semibold text-accent transition hover:bg-accent hover:text-white"
                      >
                        Plan 3 days
                      </button>
                    </div>
                  </div>
                </motion.li>
              ))}
              </AnimatePresence>
            </ul>
            <p className="mt-6 text-center text-[11px] text-ink-3">Photos: Wikimedia Commons contributors · see Settings for credits</p>
          </section>
        </main>
      ) : (
        <>
          <main className="mx-auto w-full max-w-2xl flex-1 px-5 pb-6 pt-4">
            <ChatMessages messages={messages} busy={busy} onApply={onApply} onApplyAll={applyAll} onSuggestion={send} />
          </main>
          <div className="safe-bottom sticky bottom-0 bg-gradient-to-t from-bg via-bg/95 to-bg/0 pt-6">
            <div className="mx-auto max-w-2xl px-4 pb-4">
              <Composer onSend={send} busy={busy} placeholder="Refine it: dates, days, people, interests…" />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
