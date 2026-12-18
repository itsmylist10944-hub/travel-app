"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, RotateCcw, Settings, WifiOff } from "lucide-react";
import { Orb, Wordmark } from "@/components/brand";
import { useChat } from "@/components/chat/useChat";
import { ChatMessages } from "@/components/chat/ChatMessages";
import { Composer } from "@/components/chat/Composer";
import { NEW_CHAT, useTravelStore } from "@/store/useTravelStore";
import { useSpeechRecognition } from "@/hooks/useSpeech";
import { DESTINATIONS } from "@/lib/destinations";

const STARTERS = [
  { title: "Coorg", text: "4 days in Coorg for 2, nature and cafés" },
  { title: "Goa", text: "Weekend in Goa with 4 friends on a budget" },
  { title: "Kyoto", text: "5 days in Kyoto in April, temples and food" },
  { title: "Jaipur", text: "3 days in Jaipur with family, culture and food" },
];

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? "Up late" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

/** The starting point: plan a new trip by talking to the AI. */
export function ChatHome() {
  const router = useRouter();
  const profile = useTravelStore((s) => s.profile);
  const hasTrips = useTravelStore((s) => s.trips.length > 0);
  const setChat = useTravelStore((s) => s.setChat);
  const { messages, busy, send, apply, applyAll } = useChat("new");
  const orb = useSpeechRecognition((text) => send(text));

  // Scroll to the true bottom so the sticky composer never covers the latest card.
  useEffect(() => {
    if (messages.length) window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
  }, [messages]);

  function onApply(id: string, idx: number) {
    const created = apply(id, idx);
    if (created) router.push("/");
  }

  const name = profile?.name?.split(" ")[0];
  const started = messages.length > 0;

  return (
    <div className="glow flex min-h-dvh flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-20 bg-bg/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
          {hasTrips ? (
            <Link href="/" className="flex items-center gap-1.5 rounded-full px-2 py-1.5 text-sm font-semibold text-ink-2 hover:text-ink">
              <ArrowLeft size={16} /> My trips
            </Link>
          ) : (
            <Wordmark />
          )}
          <div className="flex items-center gap-1">
            {started && (
              <button
                onClick={() => setChat(NEW_CHAT, () => [])}
                className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-ink-2 hover:bg-surface-2 hover:text-ink"
              >
                <RotateCcw size={14} /> Start over
              </button>
            )}
            <Link href="/settings" aria-label="Settings" className="rounded-full p-2 text-ink-2 hover:bg-surface-2 hover:text-ink">
              <Settings size={18} />
            </Link>
          </div>
        </div>
      </header>

      {!started ? (
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-5 pb-10 pt-4 text-center">
          <motion.button
            onClick={() => (orb.listening ? orb.stop() : orb.start())}
            aria-label={orb.listening ? "Stop listening" : "Tap to talk"}
            className="rounded-full focus-visible:outline-offset-8"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            whileTap={{ scale: 0.94 }}
          >
            <Orb size={112} active={orb.listening} />
          </motion.button>
          <p className="mt-4 h-5 text-xs font-medium text-ink-3">
            {orb.listening ? orb.interim || "Listening…" : orb.supported ? "Tap the orb to talk" : ""}
          </p>

          <motion.h1
            className="mt-6 text-[34px] font-bold leading-[1.1] tracking-tight sm:text-[44px]"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
          >
            {greeting()}
            {name ? `, ${name}` : ""}.
            <br />
            <span className="text-ink-3">Where to next?</span>
          </motion.h1>
          <motion.p
            className="mt-4 max-w-md text-[15px] leading-relaxed text-ink-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            Describe your trip in a sentence. I’ll plan the days, pack for the weather and set a budget.
          </motion.p>

          <motion.div className="mt-8 w-full" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.5 }}>
            <Composer large onSend={send} busy={busy} placeholder="e.g. 4 days in Coorg for 2, nature and cafés" />
          </motion.div>
          {orb.error && <p className="mt-3 text-xs text-danger">{orb.error}</p>}

          <motion.div
            className="mt-5 grid w-full grid-cols-1 gap-2 sm:grid-cols-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
          >
            {STARTERS.map((s) => (
              <button
                key={s.title}
                onClick={() => send(s.text)}
                className="group rounded-2xl border border-line bg-surface/70 px-4 py-3 text-left transition hover:border-accent hover:bg-surface"
              >
                <p className="text-[13px] font-semibold text-ink">{s.title}</p>
                <p className="mt-0.5 text-[13px] text-ink-2">{s.text}</p>
              </button>
            ))}
          </motion.div>

          <p className="mt-8 flex items-center gap-1.5 text-xs text-ink-3">
            <WifiOff size={12} /> Works offline · built-in guide to {DESTINATIONS.length} destinations
          </p>
        </main>
      ) : (
        <>
          <main className="mx-auto w-full max-w-2xl flex-1 px-5 pb-6 pt-4">
            <ChatMessages messages={messages} busy={busy} onApply={onApply} onApplyAll={applyAll} onSuggestion={send} />
          </main>
          <div className="safe-bottom sticky bottom-0 bg-gradient-to-t from-bg via-bg to-bg/0 pt-6">
            <div className="mx-auto max-w-2xl px-4 pb-4">
              <Composer onSend={send} busy={busy} placeholder="Refine it: dates, days, people, interests…" />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
