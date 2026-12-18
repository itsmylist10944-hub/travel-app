"use client";

import { Mic, Sparkles, Wand2 } from "lucide-react";
import { ChatPanel } from "@/components/ChatDrawer";
import { Card, PageHeader } from "@/components/ui";
import { useActiveTrip, useTravelStore } from "@/store/useTravelStore";

const EXAMPLES = [
  "Plan a 4-day budget trip focusing on nature and cafes",
  "It’s going to rain on Day 2, swap the outdoor plans",
  "Move lunch on Day 1 to 2:30 PM",
  "Set my daily budget to ₹6,000",
  "Add a ₹1,500 dinner cap",
];

export default function PlannerPage() {
  const trip = useActiveTrip();
  const voiceReplies = useTravelStore((s) => s.voiceReplies);
  const setVoiceReplies = useTravelStore((s) => s.setVoiceReplies);

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Talk or type" title="AI Planner" />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card className="flex h-[calc(100dvh-14rem)] min-h-[480px] flex-col overflow-hidden">
          <ChatPanel />
        </Card>

        <aside className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Wand2 size={16} className="text-accent" /> Try saying
            </div>
            <ul className="mt-4 space-y-2">
              {EXAMPLES.map((e) => (
                <li key={e} className="rounded-xl bg-surface-2 px-3.5 py-2.5 text-sm text-ink-2">
                  “{e}”
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Sparkles size={16} className="text-accent" /> How it works
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-2">
              The companion replies in words and proposes changes as cards. Tap <span className="font-medium text-ink">Apply</span> and your
              itinerary, packing list and budget update instantly, offline-ready.
            </p>
          </Card>

          <Card className="flex items-center justify-between gap-4 p-5">
            <div className="flex items-center gap-3">
              <Mic size={16} className="text-accent" />
              <div>
                <p className="text-sm font-medium">Spoken replies</p>
                <p className="text-xs text-ink-3">Read answers aloud</p>
              </div>
            </div>
            <button
              role="switch"
              aria-checked={voiceReplies}
              onClick={() => setVoiceReplies(!voiceReplies)}
              className={`relative h-6 w-11 rounded-full transition ${voiceReplies ? "bg-accent" : "bg-surface-2 border border-line"}`}
            >
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${voiceReplies ? "left-[22px]" : "left-0.5"}`} />
            </button>
          </Card>

          <p className="px-1 text-xs text-ink-3">Currently planning for {trip.destination}.</p>
        </aside>
      </div>
    </div>
  );
}
