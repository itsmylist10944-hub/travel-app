"use client";

import { useState, useSyncExternalStore } from "react";
import {
  Copy,
  Check,
  Plane,
  BedDouble,
  IdCard,
  ShieldCheck,
  FileText,
  Phone,
  Siren,
  Flame,
  HeartPulse,
  Building2,
  Plus,
  Trash2,
  BookOpen,
  Plug,
  Zap,
  HandCoins,
  Droplet,
  Banknote,
} from "@/components/icons";
import { Badge, Card, EmptyState, Modal, PageHeader, RequireTrip, SectionLabel, btnGhost, btnPrimary, inputCls } from "@/components/ui";
import { useTrip, useTravelStore } from "@/store/useTravelStore";
import type { DocType, TravelDoc } from "@/types/travel";

type Tab = "sheet" | "vault" | "sos";
const TABS: { key: Tab; label: string }[] = [
  { key: "sheet", label: "Guide" },
  { key: "vault", label: "Documents" },
  { key: "sos", label: "SOS" },
];

const noopSubscribe = () => () => {};
const readTab = (): Tab => {
  const t = new URLSearchParams(window.location.search).get("tab");
  return t === "vault" || t === "sos" || t === "sheet" ? t : "sheet";
};

export default function UtilitiesPage() {
  return (
    <RequireTrip>
      <UtilitiesView />
    </RequireTrip>
  );
}

function UtilitiesView() {
  const trip = useTrip();
  const linked = useSyncExternalStore(noopSubscribe, readTab, () => "sheet" as Tab);
  const [picked, setPicked] = useState<Tab | null>(null);
  const tab = picked ?? linked;

  return (
    <div className="space-y-8">
      <PageHeader eyebrow={`${trip.destination} · works offline`} title="Guide &"
        accent="SOS" />
      <div className="inline-flex rounded-full border border-line bg-surface p-1 shadow-card">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setPicked(t.key)}
            aria-pressed={tab === t.key}
            className={`rounded-full px-5 py-2 text-sm font-semibold transition ${tab === t.key ? "bg-ink text-bg" : "text-ink-2 hover:text-ink"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === "sheet" && <CheatSheetView />}
      {tab === "vault" && <Vault />}
      {tab === "sos" && <Sos />}
    </div>
  );
}

/* ------------------------------- Cheat sheet ------------------------------ */

function CheatSheetView() {
  const { cheatSheet: c, destination } = useTrip();
  if (!c) {
    return (
      <EmptyState
        icon={BookOpen}
        title={`No verified guide for ${destination} yet`}
        body="We only show facts we can stand behind. Check your government’s travel advisory for currency, power and local customs."
      />
    );
  }
  const items = [
    { label: "Money", value: c.currency, icon: Banknote },
    { label: "Power", value: c.voltage, icon: Zap },
    { label: "Plugs", value: c.plug, icon: Plug },
    { label: "Tipping", value: c.tipping, icon: HandCoins },
    { label: "Water", value: c.tapWater, icon: Droplet },
  ];
  return (
    <div className="space-y-6">
      <div className="stagger grid grid-cols-2 gap-3">
        {items.map((it, i) => (
          <div key={it.label} className={`glass-card lift rounded-[22px] p-4 ${i === 0 ? "col-span-2" : ""}`}>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent">
              <it.icon size={19} />
            </span>
            <p className="mt-3 text-[12px] font-medium text-ink-3">{it.label}</p>
            <p className="mt-0.5 text-[14px] font-medium leading-snug">{it.value}</p>
          </div>
        ))}
      </div>
      {c.phrases.length > 0 && (
        <section>
          <SectionLabel>Useful phrases</SectionLabel>
          <Card className="divide-y divide-line overflow-hidden">
            {c.phrases.map((p) => (
              <PhraseRow key={p.en + p.romanized} {...p} />
            ))}
          </Card>
        </section>
      )}
    </div>
  );
}

function PhraseRow({ en, local, romanized }: { en: string; local: string; romanized: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center gap-4 px-5 py-4">
      <div className="min-w-0 flex-1">
        <p className="text-xs text-ink-3">{en}</p>
        <p className="mt-0.5 text-[16px] font-semibold">{local}</p>
        {romanized !== local && <p className="text-xs text-ink-2">{romanized}</p>}
      </div>
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(local);
            setCopied(true);
            setTimeout(() => setCopied(false), 1400);
          } catch {
            /* clipboard blocked */
          }
        }}
        aria-label={`Copy ${romanized}`}
        className="rounded-full border border-line p-2 text-ink-2 hover:text-ink"
      >
        {copied ? <Check size={15} className="text-success" /> : <Copy size={15} />}
      </button>
    </div>
  );
}

/* --------------------------------- Vault --------------------------------- */

const DOC_ICON: Record<DocType, React.ComponentType<{ size?: number; className?: string }>> = {
  boarding: Plane,
  hotel: BedDouble,
  id: IdCard,
  insurance: ShieldCheck,
  other: FileText,
};

function Vault() {
  const trip = useTrip();
  const addDoc = useTravelStore((s) => s.addDoc);
  const deleteDoc = useTravelStore((s) => s.deleteDoc);
  const [open, setOpen] = useState<TravelDoc | null>(null);
  const [adding, setAdding] = useState(false);

  return (
    <div className="space-y-6">
      {trip.documents.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="Keep travel documents handy"
          body="Save booking numbers, boarding pass details, passport and insurance info so they’re available offline."
          action={
            <button onClick={() => setAdding(true)} className={btnPrimary}>
              <Plus size={15} /> Add a document
            </button>
          }
        />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            {trip.documents.map((d) => {
              const Icon = DOC_ICON[d.type];
              return (
                <button
                  key={d.id}
                  onClick={() => setOpen(d)}
                  className="flex items-center gap-4 rounded-3xl border border-line bg-surface p-4 text-left shadow-card transition hover:border-accent active:scale-[0.99]"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-surface-2 text-ink-2">
                    <Icon size={18} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{d.title}</span>
                    <span className="block truncate text-xs text-ink-3">{d.detail || "No details"}</span>
                  </span>
                  <Badge tone={d.offlineReady ? "success" : "warn"}>{d.offlineReady ? "Offline" : "Online"}</Badge>
                </button>
              );
            })}
          </div>
          <button onClick={() => setAdding(true)} className={btnGhost}>
            <Plus size={15} /> Add document
          </button>
        </>
      )}

      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.title ?? "Document"}>
        {open && (
          <div className="space-y-4">
            <div className="rounded-3xl border border-dashed border-line bg-surface-2 p-8 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-3">{open.type}</p>
              <p className="mt-3 text-lg font-bold">{open.title}</p>
              <p className="mt-2 text-sm text-ink-2">{open.detail}</p>
            </div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-ink-3">{open.offlineReady ? "Saved on this device." : "Keep a printed copy too."}</p>
              <button
                onClick={() => {
                  deleteDoc(open.id);
                  setOpen(null);
                }}
                className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-danger hover:bg-danger-soft"
              >
                <Trash2 size={13} /> Delete
              </button>
            </div>
          </div>
        )}
      </Modal>

      <AddDoc open={adding} onClose={() => setAdding(false)} onSave={(d) => addDoc(d)} />
    </div>
  );
}

function AddDoc({ open, onClose, onSave }: { open: boolean; onClose: () => void; onSave: (d: Omit<TravelDoc, "id">) => void }) {
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [type, setType] = useState<DocType>("boarding");
  const [offline, setOffline] = useState(true);
  return (
    <Modal open={open} onClose={onClose} title="Add document">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim()) return;
          onSave({ title: title.trim(), detail: detail.trim(), type, offlineReady: offline });
          setTitle("");
          setDetail("");
          onClose();
        }}
      >
        <select className={inputCls} value={type} onChange={(e) => setType(e.target.value as DocType)} aria-label="Document type">
          <option value="boarding">Boarding pass</option>
          <option value="hotel">Hotel booking</option>
          <option value="id">ID / passport</option>
          <option value="insurance">Insurance</option>
          <option value="other">Other</option>
        </select>
        <input className={inputCls} placeholder="Title, e.g. Flight to Bengaluru" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <input className={inputCls} placeholder="Details, e.g. PNR, seat, check-in time" value={detail} onChange={(e) => setDetail(e.target.value)} />
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" className="h-4 w-4 accent-[var(--accent)]" checked={offline} onChange={(e) => setOffline(e.target.checked)} />
          Keep available offline
        </label>
        <button type="submit" className={`${btnPrimary} w-full`}>
          Save document
        </button>
      </form>
    </Modal>
  );
}

/* ----------------------------------- SOS ---------------------------------- */

function Sos() {
  const trip = useTrip();
  const updateTrip = useTravelStore((s) => s.updateTrip);
  const e = trip.emergency;
  const [copied, setCopied] = useState(false);

  const card = [
    `EMERGENCY CARD — ${trip.destination}, ${trip.country}`,
    e ? `Police ${e.police} · Ambulance ${e.ambulance} · Fire ${e.fire}` : "",
    e ? `Tourist help: ${e.touristHelpline}` : "",
    trip.medicalNotes ? `Medical: ${trip.medicalNotes}` : "",
    trip.stayAddress ? `Staying at: ${trip.stayAddress}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const calls = e
    ? [
        { label: "Police", number: e.police, icon: Siren, danger: true },
        { label: "Ambulance", number: e.ambulance, icon: HeartPulse, danger: true },
        { label: "Fire", number: e.fire, icon: Flame, danger: true },
        { label: "Tourist help", number: (e.touristHelpline.match(/^[+\d][\d\s-]*\d/)?.[0] ?? "").replace(/[\s-]/g, ""), sub: e.touristHelpline, icon: Phone, danger: false },
      ]
    : [];

  return (
    <div className="space-y-6">
      {e ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {calls.map((c) => {
            const dialable = /^\+?\d{2,}$/.test(c.number);
            return (
              <a
                key={c.label}
                href={dialable ? `tel:${c.number}` : undefined}
                className={`flex items-center gap-4 rounded-3xl border p-5 transition active:scale-[0.99] ${
                  c.danger ? "border-danger/25 bg-danger-soft" : "border-line bg-surface"
                } ${dialable ? "" : "pointer-events-none opacity-60"}`}
              >
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${c.danger ? "bg-danger text-white" : "bg-surface-2 text-ink-2"}`}>
                  <c.icon size={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{c.label}</span>
                  <span className="block truncate text-xs text-ink-2">{c.sub ?? "Tap to call"}</span>
                </span>
                {c.danger && <span className="text-2xl font-bold tabular-nums">{c.number}</span>}
              </a>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={Siren}
          title={`No verified emergency numbers for ${trip.destination}`}
          body="Look up local emergency numbers before you go. In many countries, 112 works from any mobile phone."
        />
      )}

      {e && !e.embassy.startsWith("Domestic") && (
        <Card className="flex gap-4 p-5">
          <Building2 size={20} className="mt-0.5 shrink-0 text-ink-2" />
          <div>
            <p className="text-sm font-semibold">Embassy</p>
            <p className="mt-1 text-sm text-ink-2">{e.embassy}</p>
          </div>
        </Card>
      )}

      <section>
        <SectionLabel>Your emergency card</SectionLabel>
        <Card className="space-y-4 p-5">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-ink-2">Medical notes</span>
            <textarea
              className={`${inputCls} min-h-20 resize-y`}
              value={trip.medicalNotes}
              onChange={(ev) => updateTrip({ medicalNotes: ev.target.value })}
              placeholder="Blood group, allergies, medication"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-ink-2">Where you’re staying</span>
            <input
              className={inputCls}
              value={trip.stayAddress}
              onChange={(ev) => updateTrip({ stayAddress: ev.target.value })}
              placeholder="Hotel name and address"
            />
          </label>
          <div className="rounded-2xl bg-surface-2 p-4">
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-ink-2">{card}</pre>
          </div>
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(card);
                setCopied(true);
                setTimeout(() => setCopied(false), 1600);
              } catch {
                /* clipboard blocked */
              }
            }}
            className={btnPrimary}
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? "Copied" : "Copy card"}
          </button>
        </Card>
      </section>
    </div>
  );
}
