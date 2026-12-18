"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Mic, MicOff, Send, Sparkles, Volume2, VolumeX, X, Check, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useActiveTrip, useTravelStore } from "@/store/useTravelStore";
import { useSpeechRecognition, speak } from "@/hooks/useSpeech";
import type { AiAction, ChatMessage } from "@/types/travel";

const STARTERS = [
  "Build a 3-day itinerary",
  "Generate weather packing list",
  "Estimate daily budget",
  "Local safety & scam tips",
];

/** Floating drawer on every screen (desktop side panel, mobile bottom sheet). */
export function ChatDrawer() {
  const open = useTravelStore((s) => s.chatOpen);
  const setOpen = useTravelStore((s) => s.setChatOpen);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px] md:bg-black/10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />
          <motion.aside
            role="dialog"
            aria-label="AI Travel Companion"
            className="fixed inset-x-0 bottom-0 z-50 flex h-[86dvh] flex-col overflow-hidden rounded-t-3xl border-t border-line bg-surface shadow-card md:inset-y-0 md:left-auto md:right-0 md:h-auto md:w-[440px] md:rounded-none md:border-l md:border-t-0"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 40 }}
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft text-accent">
                  <Sparkles size={16} />
                </span>
                <div>
                  <p className="text-sm font-semibold">AI Travel Companion</p>
                  <p className="text-xs text-ink-3">Talk or type to change your trip</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close" className="rounded-full p-2 text-ink-2 hover:bg-surface-2">
                <X size={18} />
              </button>
            </div>
            <ChatPanel compact />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

/** Chat + voice UI, used in the drawer and the full AI Planner page. */
export function ChatPanel({ compact = false }: { compact?: boolean }) {
  const trip = useActiveTrip();
  const applyAction = useTravelStore((s) => s.applyAction);
  const voiceReplies = useTravelStore((s) => s.voiceReplies);
  const setVoiceReplies = useTravelStore((s) => s.setVoiceReplies);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: `Hi! I’m your travel companion for ${trip.destination}. Ask me to build a day, move plans, change your budget or prep your packing list.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { supported, listening, interim, error, start, stop } = useSpeechRecognition((text) => {
    setInput("");
    send(text);
  });

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  async function send(raw: string) {
    const text = raw.trim();
    if (!text || busy) return;
    const userMsg: ChatMessage = { id: crypto.randomUUID(), role: "user", text };
    const botId = crypto.randomUUID();
    setMessages((m) => [...m, userMsg, { id: botId, role: "assistant", text: "" }]);
    setInput("");
    setBusy(true);

    const context = {
      destination: trip.destination,
      days: trip.days,
      dailyBudget: trip.dailyBudget,
      climate: trip.climate,
      activities: trip.activities,
      items: trip.items.map((i) => ({ id: i.id, day: i.day, time: i.time, title: i.title })),
    };

    try {
      const res = await fetch("/api/ai-planner", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message: text, context }),
      });
      if (!res.ok || !res.body) throw new Error("Request failed");

      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      let reply = "";
      let actions: AiAction[] | undefined;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const evt = JSON.parse(line) as { t: string; v?: string; actions?: AiAction[] };
          if (evt.t === "delta" && evt.v) {
            reply += evt.v;
            setMessages((m) => m.map((x) => (x.id === botId ? { ...x, text: reply } : x)));
          }
          if (evt.t === "actions") actions = evt.actions;
        }
      }

      setMessages((m) => m.map((x) => (x.id === botId ? { ...x, text: reply, actions } : x)));
      if (voiceReplies) speak(reply);
    } catch {
      setMessages((m) =>
        m.map((x) => (x.id === botId ? { ...x, text: "Sorry, I couldn’t reach the planner. Your saved trip is still available offline." } : x)),
      );
    } finally {
      setBusy(false);
    }
  }

  function applyOne(msgId: string, action: AiAction) {
    applyAction(action);
    // A single-action reply is fully applied once its card is used.
    setMessages((m) =>
      m.map((x) => (x.id === msgId && x.actions?.length === 1 ? { ...x, applied: true } : x)),
    );
  }

  function applyAll(msg: ChatMessage) {
    msg.actions?.forEach((a) => applyAction(a));
    setMessages((m) => m.map((x) => (x.id === msg.id ? { ...x, applied: true } : x)));
  }

  return (
    <div className={`flex min-h-0 flex-1 flex-col ${compact ? "" : "rounded-2xl border border-line bg-surface"}`}>
      <div ref={scrollRef} className="no-scrollbar flex-1 space-y-4 overflow-y-auto px-5 py-5">
        {messages.map((m) => (
          <Bubble key={m.id} msg={m} onApplyOne={(a) => applyOne(m.id, a)} onApplyAll={() => applyAll(m)} />
        ))}
        {busy && messages[messages.length - 1]?.text === "" && <Typing />}
      </div>

      {messages.length <= 1 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 pb-3">
          {STARTERS.map((s) => (
            <button
              key={s}
              onClick={() => send(s)}
              className="shrink-0 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs text-ink-2 transition hover:border-accent hover:text-ink"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {listening && (
        <div className="mx-5 mb-2 flex items-center gap-3 rounded-xl bg-accent-soft px-4 py-2.5 text-sm text-accent">
          <Waveform />
          <span className="truncate">{interim || "Listening… say your request"}</span>
        </div>
      )}
      {error && <p className="mx-5 mb-2 text-xs text-danger">{error}</p>}

      <div className="border-t border-line px-4 py-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex items-center gap-2"
        >
          <button
            type="button"
            onClick={() => (listening ? stop() : start())}
            disabled={!supported && !error}
            aria-label={listening ? "Stop listening" : "Start voice input"}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition active:scale-95 ${
              listening ? "bg-danger text-white" : "bg-accent text-accent-ink"
            }`}
          >
            {listening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. Move lunch on Day 1 to 2:30 PM"
            aria-label="Message the travel companion"
            className="min-w-0 flex-1 rounded-full border border-line bg-surface-2 px-4 py-2.5 text-[15px] placeholder:text-ink-3 focus:border-accent focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setVoiceReplies(!voiceReplies)}
            aria-label={voiceReplies ? "Turn off spoken replies" : "Turn on spoken replies"}
            className="hidden rounded-full p-2.5 text-ink-2 hover:bg-surface-2 sm:block"
          >
            {voiceReplies ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
          <button
            type="submit"
            disabled={!input.trim() || busy}
            aria-label="Send"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink text-bg transition disabled:opacity-30"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}

function Bubble({
  msg,
  onApplyOne,
  onApplyAll,
}: {
  msg: ChatMessage;
  onApplyOne: (a: AiAction) => void;
  onApplyAll: () => void;
}) {
  const isUser = msg.role === "user";
  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
      {msg.text && (
        <div
          className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${
            isUser ? "rounded-br-md bg-ink text-bg" : "rounded-bl-md bg-surface-2 text-ink"
          }`}
        >
          {msg.text}
        </div>
      )}
      {msg.actions && msg.actions.length > 0 && (
        <div className="mt-2 w-full max-w-[92%] space-y-2">
          {msg.actions.map((a, i) => (
            <ActionCard key={i} action={a} onApply={() => onApplyOne(a)} applied={!!msg.applied} />
          ))}
          {msg.actions.length > 1 && !msg.applied && (
            <button onClick={onApplyAll} className="w-full rounded-full bg-accent py-2.5 text-sm font-medium text-accent-ink active:scale-[0.99]">
              Add all to itinerary
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
}

function ActionCard({ action, onApply, applied }: { action: AiAction; onApply: () => void; applied: boolean }) {
  const [done, setDone] = useState(false);
  const meta: Record<AiAction["type"], string> = {
    add_itinerary_item: "Itinerary",
    move_item: "Timeline",
    remove_item: "Itinerary",
    update_budget: "Budget",
    generate_packing_list: "Packing",
    add_destination_tip: "Tips",
  };
  const isDone = done || applied;
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3.5 shadow-card">
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-medium uppercase tracking-wider text-ink-3">{meta[action.type]}</p>
        <p className="mt-0.5 text-sm font-medium text-ink">{action.label}</p>
      </div>
      <button
        onClick={() => {
          onApply();
          setDone(true);
        }}
        disabled={isDone}
        className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
          isDone ? "bg-success-soft text-success" : "bg-ink text-bg active:scale-95"
        }`}
      >
        {isDone ? <Check size={14} /> : <Plus size={14} />}
        {isDone ? "Applied" : "Apply to trip"}
      </button>
    </div>
  );
}

function Typing() {
  return (
    <div className="flex w-fit items-center gap-1 rounded-2xl bg-surface-2 px-4 py-3">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-ink-3"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  );
}

function Waveform() {
  return (
    <div className="flex h-5 items-center gap-[3px]" aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.span
          key={i}
          className="w-[3px] rounded-full bg-accent"
          animate={{ height: ["30%", "100%", "40%"] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.12, ease: "easeInOut" }}
          style={{ height: "40%" }}
        />
      ))}
    </div>
  );
}
