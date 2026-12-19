"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Moon, Sun, Sparkles, Trash2, Volume2, RotateCcw, Cpu } from "@/components/icons";
import { Card, Modal, PageHeader, SectionLabel, btnGhost, inputCls } from "@/components/ui";
import { useTravelStore } from "@/store/useTravelStore";
import { PHOTOS } from "@/lib/photos";

const CITIES = ["Hyderabad", "Bengaluru", "Mumbai", "Delhi", "Chennai", "Kolkata", "Pune", "Ahmedabad", "Jaipur", "Kochi", "Somewhere else in India"];

export default function SettingsPage() {
  const profile = useTravelStore((s) => s.profile);
  const updateProfile = useTravelStore((s) => s.updateProfile);
  const theme = useTravelStore((s) => s.theme);
  const setTheme = useTravelStore((s) => s.setTheme);
  const voiceReplies = useTravelStore((s) => s.voiceReplies);
  const setVoiceReplies = useTravelStore((s) => s.setVoiceReplies);
  const replayIntro = useTravelStore((s) => s.replayIntro);
  const resetAll = useTravelStore((s) => s.resetAll);
  const hasTrips = useTravelStore((s) => s.trips.length > 0);
  const [provider, setProvider] = useState<"claude" | "offline" | "unknown" | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    fetch("/api/ai-planner")
      .then((r) => r.json())
      .then((d: { provider: "claude" | "offline" }) => setProvider(d.provider))
      .catch(() => setProvider("unknown"));
  }, []);

  return (
    <div className={hasTrips ? "space-y-8" : "mx-auto max-w-2xl space-y-8 px-5 py-6"}>
      {!hasTrips && (
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-2 hover:text-ink">
          <ArrowLeft size={16} /> Back
        </Link>
      )}
      <PageHeader eyebrow="Preferences" title="Your"
        accent="settings" />

      <section>
        <SectionLabel>You</SectionLabel>
        <Card className="grid gap-4 p-5 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-ink-2">Name</span>
            <input className={inputCls} value={profile?.name ?? ""} onChange={(e) => updateProfile({ name: e.target.value })} placeholder="Your first name" />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-ink-2">Home city</span>
            <select className={inputCls} value={profile?.homeCity ?? CITIES[0]} onChange={(e) => updateProfile({ homeCity: e.target.value })}>
              {CITIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </Card>
      </section>

      <section>
        <SectionLabel>Experience</SectionLabel>
        <Card className="divide-y divide-line">
          <Row icon={theme === "dark" ? Moon : Sun} title="Appearance" sub="Light or dark">
            <div className="inline-flex rounded-full border border-line bg-surface-2 p-1">
              {(["light", "dark"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  aria-pressed={theme === t}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold capitalize transition ${theme === t ? "bg-surface text-ink shadow-card" : "text-ink-3"}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </Row>
          <Row icon={Volume2} title="Spoken replies" sub="Read the companion’s answers aloud">
            <Switch on={voiceReplies} onChange={setVoiceReplies} label="Spoken replies" />
          </Row>
        </Card>
      </section>

      <section>
        <SectionLabel>AI</SectionLabel>
        <Card className="p-5">
          <div className="flex items-start gap-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              {provider === "claude" ? <Sparkles size={18} /> : <Cpu size={18} />}
            </span>
            <div className="text-sm">
              <p className="font-semibold">
                {provider === null ? "Checking…" : provider === "claude" ? "Full AI planning is on" : "Offline planner"}
              </p>
              <p className="mt-1 leading-relaxed text-ink-2">
                {provider === "claude"
                  ? "Plans any destination worldwide, with verified guides for places in the built-in library."
                  : "Plans trips from a built-in guide to Indian and international destinations, without internet or an API key. To plan anywhere, the app owner can add ANTHROPIC_API_KEY to the server environment."}
              </p>
            </div>
          </div>
        </Card>
      </section>

      <section>
        <SectionLabel>App</SectionLabel>
        <Card className="divide-y divide-line">
          <Row icon={RotateCcw} title="Replay the intro" sub="See the welcome screens again">
            <button onClick={replayIntro} className={btnGhost}>
              Replay
            </button>
          </Row>
          <Row icon={Trash2} title="Erase all data" sub="Remove trips, chats and settings from this device" danger>
            <button onClick={() => setConfirmReset(true)} className="rounded-full border border-danger/30 px-4 py-2 text-sm font-semibold text-danger hover:bg-danger-soft">
              Erase
            </button>
          </Row>
        </Card>
      </section>

      <section>
        <SectionLabel>Photo credits</SectionLabel>
        <Card className="divide-y divide-line/70">
          {Object.entries(PHOTOS).map(([key, p]) => (
            <a key={key} href={p.source} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-3 px-5 py-3 text-[13px] hover:bg-surface-2/60">
              <span className="min-w-0">
                <span className="font-semibold capitalize">{key}</span>
                <span className="text-ink-3"> · {p.subject}</span>
                <span className="block truncate text-ink-2">{p.author}</span>
              </span>
              <span className="shrink-0 text-[11px] font-medium text-ink-3">{p.license}</span>
            </a>
          ))}
        </Card>
        <p className="mt-2 text-xs text-ink-3">Images from Wikimedia Commons, used under their Creative Commons licences.</p>
      </section>

      <p className="text-center text-xs text-ink-3">Apnasafar · Your data stays on this device.</p>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Erase everything?">
        <p className="text-sm leading-relaxed text-ink-2">All trips, chats and preferences on this device will be deleted, and you’ll start from the welcome screens. This can’t be undone.</p>
        <div className="mt-6 flex justify-end gap-2">
          <button onClick={() => setConfirmReset(false)} className={btnGhost}>
            Cancel
          </button>
          <button
            onClick={() => {
              resetAll();
              setConfirmReset(false);
            }}
            className="rounded-full bg-danger px-5 py-2.5 text-sm font-semibold text-white"
          >
            Erase all data
          </button>
        </div>
      </Modal>
    </div>
  );
}

function Row({
  icon: Icon,
  title,
  sub,
  danger,
  children,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  title: string;
  sub: string;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
      <div className="flex items-center gap-3">
        <Icon size={18} className={danger ? "text-danger" : "text-ink-2"} />
        <div>
          <p className="text-sm font-semibold">{title}</p>
          <p className="text-xs text-ink-3">{sub}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-7 w-12 rounded-full transition ${on ? "bg-accent" : "bg-line"}`}
    >
      <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-6" : "left-1"}`} />
    </button>
  );
}
