"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "@/components/icons";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useActiveTrip, useTravelStore } from "@/store/useTravelStore";
import { Orb } from "@/components/brand";
import { AdvancedChatSystem } from "@/components/chat/AdvancedChatSystem";
import { useChat } from "@/components/chat/useChat";
import { ChatMessages } from "@/components/chat/ChatMessages";
import { Composer } from "@/components/chat/Composer";

/** Floating companion on every screen: side panel on desktop, bottom sheet on mobile. */
export function ChatDrawer() {
  const open = useTravelStore((s) => s.chatOpen);
  const setOpen = useTravelStore((s) => s.setChatOpen);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  // Don't render anything if not explicitly opened
  if (!open) return null;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />
          <motion.aside
            role="dialog"
            aria-label="AI travel companion"
            className="fixed inset-x-0 bottom-0 z-50 flex h-[88dvh] flex-col overflow-hidden rounded-t-[28px] border-t border-line bg-bg shadow-float md:inset-y-3 md:left-auto md:right-3 md:h-[90dvh] md:w-[520px] md:rounded-[28px] md:border"
            initial={{ y: "100%", opacity: 0.6 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0.6 }}
            transition={{ type: "spring", stiffness: 380, damping: 40 }}
          >
            <div className="flex items-center justify-between px-5 pb-3 pt-4 border-b border-line/50">
              <div className="flex items-center gap-3">
                <Orb size={28} />
                <div>
                  <p className="text-sm font-bold tracking-tight">AI Travel Companion</p>
                  <p className="text-xs text-ink-3">Plan your trip with AI</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close" className="rounded-full p-2 text-ink-2 hover:bg-surface-2">
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-hidden flex flex-col">
              <AdvancedChatSystem compact />
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

const TRIP_STARTERS = ["Ideas for day 2", "It'll rain on day 1", "Packing list for this weather", "Local safety tips"];

/** Chat panel for dedicated planner page */
export function ChatPanel() {
  const trip = useActiveTrip();
  const router = useRouter();
  const setOpen = useTravelStore((s) => s.setChatOpen);
  const { messages, busy, send, apply, applyAll } = useChat("trip");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div ref={scrollRef} className="no-scrollbar flex-1 overflow-y-auto px-5 py-4">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center py-8 text-center">
            <Orb size={64} />
            <p className="mt-5 text-lg font-bold tracking-tight">How can I help with {trip?.destination ?? "your trip"}?</p>
            <p className="mt-1 max-w-xs text-sm text-ink-2">Move plans, swap a rainy day, set budgets or pack for the weather.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {TRIP_STARTERS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-[13px] font-medium text-ink-2 transition hover:border-accent hover:text-ink"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <ChatMessages
            messages={messages}
            busy={busy}
            onApply={(id, i) => {
              const created = apply(id, i);
              if (created) {
                setOpen(false);
                router.push("/");
              }
            }}
            onApplyAll={applyAll}
            onSuggestion={send}
          />
        )}
      </div>
      <div className="safe-bottom border-t border-line/60 px-4 pb-4 pt-3">
        <Composer onSend={send} busy={busy} placeholder="e.g. Move dinner on day 1 to 8 PM" />
      </div>
    </div>
  );
}
