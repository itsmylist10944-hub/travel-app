"use client";

import { useMemo, useState } from "react";
import { useStoredString, writeStored } from "@/lib/storage-sync";
import { Plus, Sparkles, Trash2, Check, Bookmark, Cloud, Snowflake } from "lucide-react";
import { Badge, Card, PageHeader, ProgressBar, RequireTrip, SectionLabel, btnGhost, btnPrimary, inputCls } from "@/components/ui";
import { useTrip, useTravelStore } from "@/store/useTravelStore";
import type { Bag, PackCategory, PackItem } from "@/types/travel";

const CATEGORIES: PackCategory[] = ["Clothing", "Toiletries", "Electronics", "Documents", "Health", "Misc"];
const BAGS: Bag[] = ["Carry-on", "Checked Luggage", "Daypack", "Personal Item"];

interface Template {
  id: string;
  name: string;
  items: { name: string; category: PackCategory; bag: Bag }[];
}

const TEMPLATES_KEY = "apnasafar.packTemplates.v1";

const BUILT_IN: Template[] = [
  {
    id: "beach",
    name: "Beach weekend",
    items: [
      { name: "Swimwear", category: "Clothing", bag: "Carry-on" },
      { name: "Reef-safe sunscreen", category: "Toiletries", bag: "Carry-on" },
      { name: "Sunglasses", category: "Misc", bag: "Daypack" },
      { name: "Flip-flops", category: "Clothing", bag: "Checked Luggage" },
    ],
  },
  {
    id: "trek",
    name: "Trekking",
    items: [
      { name: "Hiking boots", category: "Clothing", bag: "Carry-on" },
      { name: "Water filter", category: "Health", bag: "Daypack" },
      { name: "Headlamp", category: "Electronics", bag: "Daypack" },
      { name: "Blister plasters", category: "Health", bag: "Daypack" },
    ],
  },
  {
    id: "business",
    name: "Business trip",
    items: [
      { name: "Laptop + charger", category: "Electronics", bag: "Carry-on" },
      { name: "Business attire", category: "Clothing", bag: "Checked Luggage" },
      { name: "Visiting cards", category: "Documents", bag: "Personal Item" },
    ],
  },
];

export default function PackingPage() {
  return (
    <RequireTrip>
      <PackingView />
    </RequireTrip>
  );
}

function PackingView() {
  const trip = useTrip();
  const togglePacked = useTravelStore((s) => s.togglePacked);
  const addPackItem = useTravelStore((s) => s.addPackItem);
  const deletePackItem = useTravelStore((s) => s.deletePackItem);
  const regeneratePacking = useTravelStore((s) => s.regeneratePacking);

  const [cat, setCat] = useState<PackCategory | "All">("All");
  const [bag, setBag] = useState<Bag | "All">("All");
  const rawTemplates = useStoredString(TEMPLATES_KEY, "[]");
  const custom = useMemo(() => {
    try {
      return JSON.parse(rawTemplates) as Template[];
    } catch {
      return [] as Template[];
    }
  }, [rawTemplates]);
  const [name, setName] = useState("");
  const [newCat, setNewCat] = useState<PackCategory>("Misc");
  const [newBag, setNewBag] = useState<Bag>("Carry-on");

  const packed = trip.packing.filter((p) => p.packed).length;
  const pct = trip.packing.length ? Math.round((packed / trip.packing.length) * 100) : 0;

  const visible = useMemo(
    () =>
      trip.packing
        .filter((p) => (cat === "All" || p.category === cat) && (bag === "All" || p.bag === bag))
        .sort((a, b) => Number(a.packed) - Number(b.packed)),
    [trip.packing, cat, bag],
  );

  function applyTemplate(t: Template) {
    const existing = new Set(trip.packing.map((p) => p.name.toLowerCase()));
    t.items
      .filter((i) => !existing.has(i.name.toLowerCase()))
      .forEach((i) => addPackItem(i));
  }

  function saveTemplate() {
    if (!name.trim()) return;
    const t: Template = {
      id: crypto.randomUUID(),
      name: name.trim(),
      items: trip.packing.map(({ name, category, bag }) => ({ name, category, bag })),
    };
    writeStored(TEMPLATES_KEY, JSON.stringify([...custom, t]));
    setName("");
  }

  function removeTemplate(id: string) {
    writeStored(TEMPLATES_KEY, JSON.stringify(custom.filter((t) => t.id !== id)));
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Weather & bag aware"
        title="Pack"
        accent="light"
        action={
          <button onClick={regeneratePacking} className={btnPrimary}>
            <Sparkles size={15} /> Auto-generate
          </button>
        }
      />

      {/* Overall + per-bag progress */}
      <section className="grid gap-4 md:grid-cols-[1.1fr_2fr]">
        <Card className="p-6">
          <p className="text-xs font-medium text-ink-3">Overall</p>
          <p className="mt-1 text-4xl font-semibold tabular-nums tracking-tight">{pct}%</p>
          <p className="mt-1 text-sm text-ink-2">
            {packed} of {trip.packing.length} packed
          </p>
          <div className="mt-5">
            <ProgressBar value={pct} />
          </div>
          <div className="mt-5 flex flex-wrap gap-2 text-xs text-ink-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-2.5 py-1">
              <Cloud size={12} /> {trip.climate}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-2.5 py-1">
              <Snowflake size={12} /> {trip.days} days
            </span>
          </div>
        </Card>
        <div className="grid gap-4 sm:grid-cols-2">
          {BAGS.map((b) => {
            const items = trip.packing.filter((p) => p.bag === b);
            const n = items.filter((p) => p.packed).length;
            return (
              <Card key={b} className="p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{b}</p>
                  <span className="text-xs tabular-nums text-ink-3">
                    {n}/{items.length}
                  </span>
                </div>
                <div className="mt-4">
                  <ProgressBar value={n} max={Math.max(items.length, 1)} />
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Filters */}
      <section className="space-y-3">
        <Chips options={["All", ...CATEGORIES]} value={cat} onChange={(v) => setCat(v as PackCategory | "All")} />
        <Chips options={["All", ...BAGS]} value={bag} onChange={(v) => setBag(v as Bag | "All")} />
      </section>

      {/* List */}
      <section>
        <SectionLabel>
          {visible.length} items{cat !== "All" || bag !== "All" ? " (filtered)" : ""}
        </SectionLabel>
        <Card className="divide-y divide-line overflow-hidden">
          {visible.length === 0 && <p className="px-5 py-8 text-center text-sm text-ink-3">No items match these filters.</p>}
          {visible.map((p) => (
            <Row key={p.id} item={p} onToggle={() => togglePacked(p.id)} onDelete={() => deletePackItem(p.id)} />
          ))}
        </Card>

        {/* Add item */}
        <form
          className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto_auto_auto]"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            addPackItem({ name: name.trim(), category: newCat, bag: newBag });
            setName("");
          }}
        >
          <input className={inputCls} placeholder="Add an item…" value={name} onChange={(e) => setName(e.target.value)} aria-label="Item name" />
          <select className={inputCls} value={newCat} onChange={(e) => setNewCat(e.target.value as PackCategory)} aria-label="Category">
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select className={inputCls} value={newBag} onChange={(e) => setNewBag(e.target.value as Bag)} aria-label="Bag">
            {BAGS.map((b) => <option key={b}>{b}</option>)}
          </select>
          <button type="submit" className={btnGhost}>
            <Plus size={15} /> Add
          </button>
        </form>
      </section>

      {/* Templates */}
      <section className="space-y-4">
        <SectionLabel>Templates</SectionLabel>
        <div className="grid gap-3 sm:grid-cols-3">
          {BUILT_IN.map((t) => (
            <button
              key={t.id}
              onClick={() => applyTemplate(t)}
              className="rounded-2xl border border-line bg-surface p-4 text-left transition hover:border-accent active:scale-[0.99]"
            >
              <p className="text-sm font-medium">{t.name}</p>
              <p className="mt-1 text-xs text-ink-3">{t.items.length} items · built-in</p>
            </button>
          ))}
          {custom.map((t) => (
            <div key={t.id} className="flex items-start justify-between gap-2 rounded-2xl border border-line bg-surface p-4">
              <button onClick={() => applyTemplate(t)} className="min-w-0 flex-1 text-left">
                <p className="truncate text-sm font-medium">{t.name}</p>
                <p className="mt-1 text-xs text-ink-3">{t.items.length} items · yours</p>
              </button>
              <button onClick={() => removeTemplate(t.id)} aria-label={`Delete template ${t.name}`} className="rounded-lg p-1.5 text-ink-3 hover:text-danger">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            saveTemplate();
          }}
        >
          <input className={inputCls} placeholder="Name this list, then save it as a template" value={name} onChange={(e) => setName(e.target.value)} aria-label="Template name" />
          <button type="submit" className={btnGhost} disabled={!name.trim()}>
            <Bookmark size={15} /> Save
          </button>
        </form>
        <p className="text-xs text-ink-3">
          Auto-generate builds from this trip’s climate ({trip.climate}), length ({trip.days} days) and activities, and keeps anything already packed.
        </p>
      </section>
    </div>
  );
}

function Row({ item, onToggle, onDelete }: { item: PackItem; onToggle: () => void; onDelete: () => void }) {
  return (
    <div className="flex items-center gap-4 px-4 py-3.5 sm:px-5">
      <button
        onClick={onToggle}
        role="checkbox"
        aria-checked={item.packed}
        aria-label={`Mark ${item.name} as ${item.packed ? "unpacked" : "packed"}`}
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition active:scale-90 ${
          item.packed ? "border-accent bg-accent text-accent-ink" : "border-line bg-surface hover:border-accent"
        }`}
      >
        {item.packed && <Check size={13} strokeWidth={3} />}
      </button>
      <div className="min-w-0 flex-1">
        <p className={`truncate text-[15px] ${item.packed ? "text-ink-3 line-through" : "text-ink"}`}>{item.name}</p>
        <div className="mt-1 flex flex-wrap gap-1.5">
          <Badge>{item.category}</Badge>
          <Badge tone="info">{item.bag}</Badge>
        </div>
      </div>
      <button onClick={onDelete} aria-label={`Delete ${item.name}`} className="rounded-lg p-2 text-ink-3 hover:bg-surface-2 hover:text-danger">
        <Trash2 size={15} />
      </button>
    </div>
  );
}

function Chips({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
      {options.map((o) => (
        <button
          key={o}
          onClick={() => onChange(o)}
          aria-pressed={value === o}
          className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
            value === o ? "border-ink bg-ink text-bg" : "border-line bg-surface text-ink-2 hover:text-ink"
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}
