"use client";

import { useState } from "react";
import { Copy, Check, Plane, BedDouble, IdCard, ShieldCheck, FileText, Phone, Siren, Flame, HeartPulse, Building2, Plus } from "lucide-react";
import { Badge, Card, Modal, PageHeader, SectionLabel, btnGhost, btnPrimary, inputCls } from "@/components/ui";
import { useActiveTrip, useTravelStore } from "@/store/useTravelStore";
import type { DocType, TravelDoc } from "@/types/travel";

type Tab = "sheet" | "vault" | "sos";
const TABS: { key: Tab; label: string }[] = [
  { key: "sheet", label: "Cheat sheet" },
  { key: "vault", label: "Documents" },
  { key: "sos", label: "SOS & safety" },
];

export default function UtilitiesPage() {
  const [tab, setTab] = useState<Tab>("sos");
  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Works offline" title="Utilities" />
      <div className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="inline-flex rounded-full border border-line bg-surface p-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              aria-pressed={tab === t.key}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
                tab === t.key ? "bg-ink text-bg" : "text-ink-2 hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      {tab === "sheet" && <CheatSheet />}
      {tab === "vault" && <Vault />}
      {tab === "sos" && <Sos />}
    </div>
  );
}

/* ------------------------------- Cheat sheet ------------------------------ */

function CheatSheet() {
  const { cheatSheet: c, destination, country } = useActiveTrip();
  const items = [
    { label: "Currency", value: c.currency },
    { label: "Voltage", value: c.voltage },
    { label: "Plug type", value: c.plug },
    { label: "Tipping", value: c.tipping },
    { label: "Tap water", value: c.tapWater },
  ];
  return (
    <div className="space-y-6">
      <p className="text-sm text-ink-2">
        {destination}, {country} — quick reference, saved offline.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((it) => (
          <Card key={it.label} className="p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-ink-3">{it.label}</p>
            <p className="mt-2 text-[15px] leading-relaxed">{it.value}</p>
          </Card>
        ))}
      </div>
      <section>
        <SectionLabel>Essential phrases</SectionLabel>
        <Card className="divide-y divide-line overflow-hidden">
          {c.phrases.length === 0 && <p className="px-5 py-6 text-sm text-ink-3">No phrases added for this destination.</p>}
          {c.phrases.map((p) => (
            <PhraseRow key={p.en} {...p} />
          ))}
        </Card>
      </section>
    </div>
  );
}

function PhraseRow({ en, local, romanized }: { en: string; local: string; romanized: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center gap-4 px-5 py-4">
      <div className="min-w-0 flex-1">
        <p className="text-xs text-ink-3">{en}</p>
        <p className="mt-0.5 text-[15px] font-medium">{local}</p>
        <p className="text-xs text-ink-2">{romanized}</p>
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
  const trip = useActiveTrip();
  const addDoc = useTravelStore((s) => s.addDoc);
  const [open, setOpen] = useState<TravelDoc | null>(null);
  const [adding, setAdding] = useState(false);
  const allOffline = trip.documents.length > 0 && trip.documents.every((d) => d.offlineReady);

  return (
    <div className="space-y-6">
      <Card className="flex items-center justify-between gap-4 p-5">
        <div>
          <p className="text-sm font-medium">{allOffline ? "All documents available offline" : "Some documents need internet"}</p>
          <p className="mt-0.5 text-xs text-ink-3">Documents marked offline-ready are cached on this device.</p>
        </div>
        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${allOffline ? "bg-success" : "bg-warn"}`} aria-hidden />
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        {trip.documents.map((d) => {
          const Icon = DOC_ICON[d.type];
          return (
            <button key={d.id} onClick={() => setOpen(d)} className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 text-left transition hover:border-accent active:scale-[0.99]">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-ink-2">
                <Icon size={18} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{d.title}</span>
                <span className="block truncate text-xs text-ink-3">{d.detail}</span>
              </span>
              <Badge tone={d.offlineReady ? "success" : "warn"}>{d.offlineReady ? "Offline" : "Online"}</Badge>
            </button>
          );
        })}
      </div>

      <button onClick={() => setAdding(true)} className={btnGhost}>
        <Plus size={15} /> Add document
      </button>

      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.title ?? "Document"}>
        {open && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-dashed border-line bg-surface-2 p-8 text-center">
              <p className="text-xs uppercase tracking-wider text-ink-3">{open.type}</p>
              <p className="mt-3 text-lg font-semibold">{open.title}</p>
              <p className="mt-2 text-sm text-ink-2">{open.detail}</p>
            </div>
            <p className="text-xs text-ink-3">
              {open.offlineReady ? "Saved on this device. Visible without internet." : "Requires internet to refresh. Show a printed copy at check-in."}
            </p>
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
  const [type, setType] = useState<DocType>("other");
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
        <input className={inputCls} placeholder="Title, e.g. Hotel voucher" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <input className={inputCls} placeholder="Details, e.g. Booking #, check-in time" value={detail} onChange={(e) => setDetail(e.target.value)} />
        <select className={inputCls} value={type} onChange={(e) => setType(e.target.value as DocType)}>
          <option value="boarding">Boarding pass</option>
          <option value="hotel">Hotel voucher</option>
          <option value="id">ID / passport</option>
          <option value="insurance">Insurance</option>
          <option value="other">Other</option>
        </select>
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" className="accent-[var(--accent)]" checked={offline} onChange={(e) => setOffline(e.target.checked)} />
          Keep available offline
        </label>
        <button type="submit" className={`${btnPrimary} w-full`}>Save document</button>
      </form>
    </Modal>
  );
}

/* ----------------------------------- SOS ---------------------------------- */

function Sos() {
  const trip = useActiveTrip();
  const e = trip.emergency;
  const [copied, setCopied] = useState(false);

  const card = [
    `EMERGENCY CARD — ${trip.destination}, ${trip.country}`,
    `Police: ${e.police} · Ambulance: ${e.ambulance} · Fire: ${e.fire}`,
    `Tourist helpline: ${e.touristHelpline}`,
    `Embassy: ${e.embassy}`,
    `Medical: ${e.medicalNotes}`,
    `Stay at: ${e.hotelAddress}`,
  ].join("\n");

  async function copyCard() {
    try {
      await navigator.clipboard.writeText(card);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked */
    }
  }

  const calls = [
    { label: "Police", number: e.police, icon: Siren, tone: "danger" as const },
    { label: "Ambulance", number: e.ambulance, icon: HeartPulse, tone: "danger" as const },
    { label: "Fire", number: e.fire, icon: Flame, tone: "danger" as const },
    {
      label: "Tourist helpline",
      number: (e.touristHelpline.match(/\+[\d\s-]+\d/)?.[0] ?? "").replace(/[\s-]/g, ""),
      icon: Phone,
      tone: "neutral" as const,
      sub: e.touristHelpline,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2">
        {calls.map((c) => {
          const dialable = /^[+\d]+$/.test(c.number);
          return (
            <a
              key={c.label}
              href={dialable ? `tel:${c.number}` : undefined}
              aria-disabled={!dialable}
              className={`flex items-center gap-4 rounded-2xl border p-5 transition active:scale-[0.99] ${
                c.tone === "danger" ? "border-danger/30 bg-danger-soft" : "border-line bg-surface"
              } ${dialable ? "" : "pointer-events-none opacity-60"}`}
            >
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${c.tone === "danger" ? "bg-danger text-white" : "bg-surface-2 text-ink-2"}`}>
                <c.icon size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{c.label}</span>
                <span className="block truncate text-xs text-ink-2">{c.sub ?? c.number}</span>
              </span>
              {dialable && <span className="text-2xl font-semibold tabular-nums">{c.number}</span>}
            </a>
          );
        })}
      </div>

      <Card className="flex gap-4 p-5">
        <Building2 size={20} className="mt-0.5 shrink-0 text-ink-2" />
        <div>
          <p className="text-sm font-medium">Embassy</p>
          <p className="mt-1 text-sm text-ink-2">{e.embassy}</p>
        </div>
      </Card>

      <section>
        <SectionLabel>Medical & address card</SectionLabel>
        <Card className="space-y-3 p-5">
          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-ink-2">{card}</pre>
          <button onClick={copyCard} className={btnPrimary}>
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? "Copied to clipboard" : "Copy card"}
          </button>
        </Card>
      </section>
    </div>
  );
}
