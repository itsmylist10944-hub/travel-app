"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useStoredString, writeStored } from "@/lib/storage-sync";
import {
  Backpack,
  Bookmark,
  Briefcase,
  Clothing,
  Cloud,
  Electronics,
  FileText,
  Health,
  Luggage,
  Package,
  Plus,
  Snowflake,
  Sparkles,
  Toiletries,
  Trash2,
  type IconProps,
} from "@/components/icons";
import { Card, PageHeader, RequireTrip, SectionLabel, btnPrimary } from "@/components/ui";
import { CountUp, DrawCheck, Ring, Segmented } from "@/components/motion";
import { toast } from "@/components/Toaster";
import { useTrip, useTravelStore } from "@/store/useTravelStore";
import type { Bag, PackCategory, PackItem } from "@/types/travel";

const CATEGORIES: PackCategory[] = ["Clothing", "Toiletries", "Electronics", "Documents", "Health", "Misc"];
const BAGS: Bag[] = ["Carry-on", "Checked Luggage", "Daypack", "Personal Item"];

const CAT: Record<PackCategory, { icon: React.ComponentType<IconProps>; tint: string }> = {
  Clothing: { icon: Clothing, tint: "bg-accent-soft text-accent" },
  Toiletries: { icon: Toiletries, tint: "bg-[#e6f6f8] text-[#0e8a9b] dark:bg-[#10292d] dark:text-[#5fd3e2]" },
  Electronics: { icon: Electronics, tint: "bg-[#efe9ff] text-[#6d4ed8] dark:bg-[#231a3d] dark:text-[#b8a4ff]" },
  Documents: { icon: FileText, tint: "bg-warn-soft text-warn" },
  Health: { icon: Health, tint: "bg-danger-soft text-danger" },
  Misc: { icon: Package, tint: "bg-surface-2 text-ink-2" },
};

const BAG_ICON: Record<Bag, React.ComponentType<IconProps>> = {
  "Carry-on": Luggage,
  "Checked Luggage": Package,
  Daypack: Backpack,
  "Personal Item": Briefcase,
};

const BAG_SHORT: Record<Bag, string> = {
  "Carry-on": "Carry-on",
  "Checked Luggage": "Checked bag",
  Daypack: "Daypack",
  "Personal Item": "Personal",
};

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
  const [templateName, setTemplateName] = useState("");
  const [newCat, setNewCat] = useState<PackCategory>("Misc");
  const [newBag, setNewBag] = useState<Bag>("Carry-on");

  const packed = trip.packing.filter((p) => p.packed).length;
  const pct = trip.packing.length ? (packed / trip.packing.length) * 100 : 0;

  const visible = useMemo(
    () =>
      trip.packing
        .filter((p) => (cat === "All" || p.category === cat) && (bag === "All" || p.bag === bag))
        .sort((a, b) => Number(a.packed) - Number(b.packed)),
    [trip.packing, cat, bag],
  );

  function toggle(item: PackItem) {
    togglePacked(item.id);
    if (!item.packed) {
      const inBag = trip.packing.filter((p) => p.bag === item.bag);
      const willBeDone = inBag.every((p) => p.packed || p.id === item.id);
      if (willBeDone) toast(`${item.bag} fully packed 🎒`);
      else if (packed + 1 === trip.packing.length) toast("Everything’s packed. Have a great trip!");
    }
  }

  function applyTemplate(t: Template) {
    const existing = new Set(trip.packing.map((p) => p.name.toLowerCase()));
    const fresh = t.items.filter((i) => !existing.has(i.name.toLowerCase()));
    fresh.forEach((i) => addPackItem(i));
    toast(fresh.length ? `${fresh.length} items added from ${t.name}` : `Already have everything in ${t.name}`);
  }

  function saveTemplate() {
    if (!templateName.trim()) return;
    const t: Template = {
      id: crypto.randomUUID(),
      name: templateName.trim(),
      items: trip.packing.map(({ name, category, bag }) => ({ name, category, bag })),
    };
    writeStored(TEMPLATES_KEY, JSON.stringify([...custom, t]));
    toast(`Saved “${t.name}”`);
    setTemplateName("");
  }

  return (
    <div className="stagger space-y-8">
      <PageHeader
        eyebrow={`${trip.destination} · weather & bag aware`}
        title="Pack light"
        action={
          <button
            onClick={() => {
              regeneratePacking();
              toast("Packing list refreshed");
            }}
            className={`${btnPrimary} shimmer press`}
          >
            <Sparkles size={17} /> Auto-generate
          </button>
        }
      />

      {/* Overview */}
      <Card className="flex items-center gap-5 p-5 sm:p-6">
        <Ring value={pct} size={110} stroke={10}>
          <span className="text-[22px] font-semibold">
            <CountUp value={pct} format={(n) => `${Math.round(n)}%`} />
          </span>
        </Ring>
        <div className="min-w-0">
          <p className="text-[22px] font-semibold tracking-tight">
            <CountUp value={packed} /> of {trip.packing.length} packed
          </p>
          <p className="mt-1 text-[13px] text-ink-2">{pct >= 100 ? "All set. Zip it up!" : `${trip.packing.length - packed} things left to pack`}</p>
          <div className="mt-3 flex flex-wrap gap-2 text-[12px] font-medium text-ink-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-2.5 py-1 capitalize">
              <Cloud size={14} /> {trip.climate}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-2.5 py-1">
              <Snowflake size={14} /> {trip.days} days
            </span>
          </div>
        </div>
      </Card>

      {/* Bags */}
      <section>
        <SectionLabel action={bag !== "All" && <button onClick={() => setBag("All")} className="text-[13px] font-medium text-accent">Show all bags</button>}>Bags</SectionLabel>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {BAGS.map((b) => {
            const items = trip.packing.filter((p) => p.bag === b);
            const n = items.filter((p) => p.packed).length;
            const Icon = BAG_ICON[b];
            const active = bag === b;
            const done = items.length > 0 && n === items.length;
            return (
              <button
                key={b}
                onClick={() => setBag(active ? "All" : b)}
                aria-pressed={active}
                className={`lift flex items-center gap-3 rounded-[22px] p-3.5 text-left ${active ? "bg-accent-soft ring-1 ring-accent/40" : "glass-card"}`}
              >
                <Ring value={items.length ? (n / items.length) * 100 : 0} size={46} stroke={5} color={done ? "var(--success)" : "var(--accent)"}>
                  <Icon size={18} className={done ? "text-success" : active ? "text-accent" : "text-ink-2"} />
                </Ring>
                <div className="min-w-0 leading-tight">
                  <p className={`truncate text-[13.5px] font-semibold ${active ? "text-accent" : ""}`}>{BAG_SHORT[b]}</p>
                  <p className="text-[12px] text-ink-3">
                    {n}/{items.length} packed
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Items */}
      <section>
        <SectionLabel>
          {visible.length} {visible.length === 1 ? "item" : "items"}
          {bag !== "All" ? ` · ${bag}` : ""}
        </SectionLabel>
        <Segmented id="pack-cat" size="sm" options={["All", ...CATEGORIES] as (PackCategory | "All")[]} value={cat} onChange={setCat} className="-mx-5 mb-4 px-5 sm:mx-0 sm:px-0" />
        <Card className="overflow-hidden">
          {visible.length === 0 && <p className="px-5 py-10 text-center text-sm text-ink-3">Nothing here. Try another filter.</p>}
          <ul className="divide-y divide-line/60">
            <AnimatePresence initial={false}>
              {visible.map((p) => (
                <Row key={p.id} item={p} onToggle={() => toggle(p)} onDelete={() => deletePackItem(p.id)} />
              ))}
            </AnimatePresence>
          </ul>
        </Card>

        <form
          className="glass-card mt-3 rounded-[22px] p-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            addPackItem({ name: name.trim(), category: newCat, bag: newBag });
            toast(`${name.trim()} added`);
            setName("");
          }}
        >
          <div className="flex items-center gap-2">
            <input className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-[15px] placeholder:text-ink-3 focus:outline-none" placeholder="Add an item…" value={name} onChange={(e) => setName(e.target.value)} aria-label="Item name" />
            <button type="submit" aria-label="Add item" disabled={!name.trim()} className="press flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-bg disabled:opacity-30">
              <Plus size={18} />
            </button>
          </div>
          <div className="mt-1 flex gap-2 px-1 pb-1">
            <select className="min-w-0 flex-1 rounded-full bg-surface-2 px-3 py-2 text-[13px] font-medium focus:outline-none" value={newCat} onChange={(e) => setNewCat(e.target.value as PackCategory)} aria-label="Category">
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <select className="min-w-0 flex-1 rounded-full bg-surface-2 px-3 py-2 text-[13px] font-medium focus:outline-none" value={newBag} onChange={(e) => setNewBag(e.target.value as Bag)} aria-label="Bag">
              {BAGS.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </div>
        </form>
      </section>

      {/* Templates */}
      <section>
        <SectionLabel>Templates</SectionLabel>
        <div className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0">
          {[...BUILT_IN, ...custom].map((t) => {
            const isCustom = !BUILT_IN.includes(t);
            return (
              <div key={t.id} className="glass-card lift relative w-[170px] shrink-0 rounded-[22px] p-4">
                <button onClick={() => applyTemplate(t)} className="block w-full text-left">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-accent">
                    <Bookmark size={17} />
                  </span>
                  <p className="mt-3 truncate text-[14px] font-semibold">{t.name}</p>
                  <p className="text-[12px] text-ink-3">
                    {t.items.length} items · {isCustom ? "yours" : "built-in"}
                  </p>
                </button>
                {isCustom && (
                  <button
                    onClick={() => writeStored(TEMPLATES_KEY, JSON.stringify(custom.filter((x) => x.id !== t.id)))}
                    aria-label={`Delete template ${t.name}`}
                    className="press absolute right-2 top-2 rounded-full p-1.5 text-ink-3 hover:text-danger"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
        <form
          className="glass-card mt-3 flex items-center gap-2 rounded-full p-1.5 pl-4"
          onSubmit={(e) => {
            e.preventDefault();
            saveTemplate();
          }}
        >
          <input className="min-w-0 flex-1 bg-transparent text-[14px] placeholder:text-ink-3 focus:outline-none" placeholder="Save this list as a template…" value={templateName} onChange={(e) => setTemplateName(e.target.value)} aria-label="Template name" />
          <button type="submit" disabled={!templateName.trim()} className="press rounded-full bg-ink px-4 py-2 text-[13px] font-semibold text-bg disabled:opacity-30">
            Save
          </button>
        </form>
        <p className="mt-3 text-xs text-ink-3">
          Auto-generate uses this trip’s climate ({trip.climate}), length and activities, and keeps anything you’ve packed.
        </p>
      </section>
    </div>
  );
}

function Row({ item, onToggle, onDelete }: { item: PackItem; onToggle: () => void; onDelete: () => void }) {
  const { icon: Icon, tint } = CAT[item.category];
  return (
    <motion.li
      layout
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ type: "spring", stiffness: 420, damping: 36 }}
      className="flex items-center gap-3.5 px-4 py-3"
    >
      <motion.button
        onClick={onToggle}
        role="checkbox"
        aria-checked={item.packed}
        aria-label={`Mark ${item.name} as ${item.packed ? "unpacked" : "packed"}`}
        whileTap={{ scale: 0.82 }}
        animate={item.packed ? { scale: [1, 1.18, 1] } : { scale: 1 }}
        transition={{ duration: 0.3 }}
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
          item.packed ? "border-success bg-success text-white" : "border-line bg-surface hover:border-accent"
        }`}
      >
        <DrawCheck checked={item.packed} size={14} />
      </motion.button>
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-opacity ${tint} ${item.packed ? "opacity-50" : ""}`}>
        <Icon size={17} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="relative w-fit max-w-full truncate text-[15px] font-medium">
          <span className={item.packed ? "text-ink-3" : ""}>{item.name}</span>
          <motion.span
            className="absolute left-0 top-1/2 h-[1.5px] bg-ink-3"
            initial={false}
            animate={{ width: item.packed ? "100%" : "0%" }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          />
        </p>
        <p className="truncate text-[12px] text-ink-3">
          {item.category} · {item.bag}
        </p>
      </div>
      <button onClick={onDelete} aria-label={`Delete ${item.name}`} className="press rounded-full p-2 text-ink-3 hover:bg-danger-soft hover:text-danger">
        <Trash2 size={16} />
      </button>
    </motion.li>
  );
}
