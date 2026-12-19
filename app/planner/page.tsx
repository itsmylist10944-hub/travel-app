"use client";

import Link from "next/link";
import { Plus, Volume2 } from "@/components/icons";
import { ChatPanel } from "@/components/ChatDrawer";
import { Card, PageHeader, RequireTrip, btnGhost } from "@/components/ui";
import { useTrip, useTravelStore } from "@/store/useTravelStore";

const EXAMPLES = [
  "It’ll rain on day 2, swap the outdoor plans",
  "Move dinner on day 1 to 8 PM",
  "We’re 3 people now",
  "Set the daily budget to ₹8,000",
  "Ideas for day 3",
];

export default function PlannerPage() {
  return (
    <RequireTrip>
      <PlannerView />
    </RequireTrip>
  );
}

function PlannerView() {
  const trip = useTrip();
  const voiceReplies = useTravelStore((s) => s.voiceReplies);
  const setVoiceReplies = useTravelStore((s) => s.setVoiceReplies);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`Planning ${trip.destination}`}
        title="Ask your"
        accent="companion"
        action={
          <Link href="/plan" className={btnGhost}>
            <Plus size={16} /> New trip
          </Link>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card className="flex h-[calc(100dvh-15rem)] min-h-[520px] flex-col overflow-hidden bg-bg">
          <ChatPanel />
        </Card>

        <aside className="space-y-4">
          <Card className="p-5">
            <p className="text-sm font-bold">Try saying</p>
            <ul className="mt-3 space-y-2">
              {EXAMPLES.map((e) => (
                <li key={e} className="rounded-2xl bg-surface-2 px-3.5 py-2.5 text-[13px] text-ink-2">
                  “{e}”
                </li>
              ))}
            </ul>
          </Card>
          <Card className="flex items-center justify-between gap-4 p-5">
            <div className="flex items-center gap-3">
              <Volume2 size={17} className="text-ink-2" />
              <div>
                <p className="text-sm font-semibold">Spoken replies</p>
                <p className="text-xs text-ink-3">Read answers aloud</p>
              </div>
            </div>
            <button
              role="switch"
              aria-checked={voiceReplies}
              aria-label="Spoken replies"
              onClick={() => setVoiceReplies(!voiceReplies)}
              className={`relative h-7 w-12 rounded-full transition ${voiceReplies ? "bg-accent" : "bg-line"}`}
            >
              <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${voiceReplies ? "left-6" : "left-1"}`} />
            </button>
          </Card>
        </aside>
      </div>
    </div>
  );
}
