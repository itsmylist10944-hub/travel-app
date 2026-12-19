"use client";

import { useState } from "react";
import { NEW_CHAT, useActiveTrip, useTravelStore } from "@/store/useTravelStore";
import { speak } from "@/hooks/useSpeech";
import { toast } from "@/components/Toaster";
import type { AiAction, ChatMessage, TripDraft } from "@/types/travel";

const EMPTY: ChatMessage[] = [];

/** Short confirmation shown after an action is applied. */
const CONFIRM: Record<AiAction["type"], (a: AiAction) => string> = {
  create_trip: (a) => `${(a as Extract<AiAction, { type: "create_trip" }>).trip.destination} trip created`,
  update_trip: () => "Trip updated",
  add_itinerary_item: () => "Added to itinerary",
  move_item: (a) => `Moved to ${(a as Extract<AiAction, { type: "move_item" }>).time}`,
  remove_item: () => "Removed from itinerary",
  update_budget: () => "Budget updated",
  generate_packing_list: () => "Packing list refreshed",
  add_destination_tip: () => "Tip pinned to your trip",
};

function localToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/**
 * Conversation engine shared by the new-trip chat home and the in-trip drawer.
 * "new" mode plans a trip that doesn't exist yet; "trip" mode edits the active trip.
 * Messages are persisted per trip so the conversation survives reloads.
 */
export function useChat(mode: "new" | "trip") {
  const trip = useActiveTrip();
  const key = mode === "new" || !trip ? NEW_CHAT : trip.id;
  const messages = useTravelStore((s) => s.chats[key]) ?? EMPTY;
  const setChat = useTravelStore((s) => s.setChat);
  const applyAction = useTravelStore((s) => s.applyAction);
  const profile = useTravelStore((s) => s.profile);
  const voiceReplies = useTravelStore((s) => s.voiceReplies);
  const [busy, setBusy] = useState(false);

  /** The latest proposal not yet created — lets the user refine it in chat. */
  function pendingDraft(): TripDraft | null {
    for (let i = messages.length - 1; i >= 0; i--) {
      const m = messages[i];
      const idx = m.actions?.findIndex((a) => a.type === "create_trip") ?? -1;
      if (idx >= 0 && !m.appliedIdx?.includes(idx)) return (m.actions![idx] as Extract<AiAction, { type: "create_trip" }>).trip;
    }
    return null;
  }

  async function send(raw: string) {
    const text = raw.trim();
    if (!text || busy) return;
    const botId = crypto.randomUUID();
    setChat(key, (m) => [...m, { id: crypto.randomUUID(), role: "user", text }, { id: botId, role: "assistant", text: "" }]);
    setBusy(true);

    const context = {
      mode: key === NEW_CHAT ? "new" : "trip",
      today: localToday(),
      homeCity: profile?.homeCity,
      draft: key === NEW_CHAT ? pendingDraft() : null,
      trip:
        key !== NEW_CHAT && trip
          ? {
              destination: trip.destination,
              startDate: trip.startDate,
              days: trip.days,
              travelers: trip.travelers,
              dailyBudget: trip.dailyBudget,
              climate: trip.climate,
              activities: trip.activities,
              items: trip.items.map((i) => ({ id: i.id, day: i.day, time: i.time, slot: i.slot, title: i.title })),
            }
          : null,
    };

    const patch = (fn: (m: ChatMessage) => ChatMessage) => setChat(key, (all) => all.map((m) => (m.id === botId ? fn(m) : m)));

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
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const evt = JSON.parse(line) as { t: string; v?: string; actions?: AiAction[]; items?: string[] };
          if (evt.t === "delta" && evt.v) {
            reply += evt.v;
            patch((m) => ({ ...m, text: reply }));
          } else if (evt.t === "actions") {
            patch((m) => ({ ...m, actions: evt.actions }));
          } else if (evt.t === "suggestions") {
            patch((m) => ({ ...m, suggestions: evt.items }));
          }
        }
      }
      if (voiceReplies) speak(reply);
    } catch {
      const offline = typeof navigator !== "undefined" && !navigator.onLine;
      patch((m) => ({
        ...m,
        text: offline
          ? "You’re offline, so I can’t plan right now. Everything you’ve saved is still here."
          : "Sorry, I couldn’t reach the planner. Please try again.",
      }));
    } finally {
      setBusy(false);
    }
  }

  /** Applies one action. Returns the new trip id when a trip is created. */
  function apply(msgId: string, idx: number, silent = false): string | void {
    const msg = messages.find((m) => m.id === msgId);
    const action = msg?.actions?.[idx];
    if (!action || msg.appliedIdx?.includes(idx)) return;
    // Mark first: creating a trip moves this conversation under the new trip id.
    setChat(key, (all) => all.map((m) => (m.id === msgId ? { ...m, appliedIdx: [...(m.appliedIdx ?? []), idx] } : m)));
    const result = applyAction(action);
    if (!silent) toast(CONFIRM[action.type](action));
    return result;
  }

  function applyAll(msgId: string) {
    const msg = messages.find((m) => m.id === msgId);
    const pending = msg?.actions?.map((_, i) => i).filter((i) => !msg.appliedIdx?.includes(i)) ?? [];
    pending.forEach((i) => apply(msgId, i, true));
    if (pending.length) toast(`${pending.length} ${pending.length === 1 ? "change" : "changes"} applied`);
  }

  return { messages, busy, send, apply, applyAll, isNew: key === NEW_CHAT };
}
