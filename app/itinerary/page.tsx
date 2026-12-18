"use client";

import { useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowUp, Clock, Pencil, Plus, Trash2, Upload, MapPin, Sun, Sunset, Moon } from "lucide-react";
import { Badge, Card, PageHeader, btnGhost, btnPrimary } from "@/components/ui";
import { ItemModal, ImportBookingModal } from "@/components/ItineraryModals";
import { WorldClock } from "@/components/WorldClock";
import { useActiveTrip, useTravelStore } from "@/store/useTravelStore";
import { addDays, prettyDate, timeKey } from "@/lib/time";
import { formatINR } from "@/lib/currency";
import type { ItineraryItem, ItemStatus, Slot } from "@/types/travel";

const SLOTS: { key: Slot; label: string; icon: React.ComponentType<{ size?: number; className?: string }> }[] = [
  { key: "morning", label: "Morning", icon: Sun },
  { key: "afternoon", label: "Afternoon", icon: Sunset },
  { key: "evening", label: "Evening", icon: Moon },
];

const noopSubscribe = () => () => {};
const readDayParam = () => Number(new URLSearchParams(window.location.search).get("day")) || 1;

const STATUS_TONE: Record<ItemStatus, "neutral" | "info" | "success"> = {
  planned: "neutral",
  booked: "info",
  completed: "success",
};

export default function ItineraryPage() {
  const trip = useActiveTrip();
  const updateItem = useTravelStore((s) => s.updateItem);
  const addItem = useTravelStore((s) => s.addItem);
  const deleteItem = useTravelStore((s) => s.deleteItem);
  const swapItemTimes = useTravelStore((s) => s.swapItemTimes);
  const cycleStatus = useTravelStore((s) => s.cycleStatus);

  // Honour ?day=N links from the dashboard. Read via useSyncExternalStore so SSR and
  // the first client render agree; a manual pick overrides the link.
  const linkedDay = useSyncExternalStore(noopSubscribe, readDayParam, () => 1);
  const [picked, setPicked] = useState<number | null>(null);
  const day = Math.min(Math.max(picked ?? linkedDay, 1), trip.days);
  const setDay = setPicked;
  const [editing, setEditing] = useState<ItineraryItem | null>(null);
  const [adding, setAdding] = useState(false);
  const [importing, setImporting] = useState(false);

  const dayItems = trip.items.filter((i) => i.day === day).sort((a, b) => timeKey(a.time) - timeKey(b.time));
  const dayCost = dayItems.reduce((s, i) => s + i.cost, 0);
  const done = dayItems.filter((i) => i.status === "completed").length;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={`${trip.destination} · ${trip.days} days`}
        title="Itinerary"
        action={
          <div className="flex gap-2">
            <button onClick={() => setImporting(true)} className={btnGhost}>
              <Upload size={15} /> Import booking
            </button>
            <button onClick={() => setAdding(true)} className={btnPrimary}>
              <Plus size={16} /> Add
            </button>
          </div>
        }
      />

      <WorldClock home={trip.homeTimezone} dest={trip.timezone} destLabel={trip.destination} />

      {/* Day switcher */}
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {Array.from({ length: trip.days }, (_, i) => i + 1).map((d) => {
          const active = d === day;
          return (
            <button
              key={d}
              onClick={() => setDay(d)}
              className={`shrink-0 rounded-2xl border px-4 py-2.5 text-left transition ${
                active ? "border-ink bg-ink text-bg" : "border-line bg-surface text-ink-2 hover:text-ink"
              }`}
            >
              <span className="block text-[11px] font-medium opacity-70">Day {d}</span>
              <span className="block text-sm font-semibold">{prettyDate(addDays(trip.startDate, d - 1))}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3 text-sm text-ink-2">
        <span>{dayItems.length} plans</span>
        <span className="text-line">•</span>
        <span>{done} done</span>
        <span className="text-line">•</span>
        <span>Day cost {formatINR(dayCost)}</span>
      </div>

      {/* Timeline grouped by slot */}
      <div className="space-y-8">
        {SLOTS.map(({ key, label, icon: Icon }) => {
          const items = dayItems.filter((i) => i.slot === key);
          return (
            <section key={key}>
              <div className="mb-3 flex items-center gap-2 text-[13px] font-medium text-ink-2">
                <Icon size={15} /> {label}
                <span className="text-ink-3">· {items.length}</span>
              </div>
              {items.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-line px-5 py-6 text-center text-sm text-ink-3">
                  Nothing {label.toLowerCase()} yet
                </div>
              ) : (
                <ul className="space-y-3">
                  <AnimatePresence initial={false}>
                    {items.map((item, idx) => (
                      <motion.li
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.25 }}
                      >
                        <Card className="flex gap-4 p-4 sm:p-5">
                          <div className="w-14 shrink-0 pt-0.5">
                            <p className="text-base font-semibold tabular-nums">{item.time}</p>
                          </div>
                          <div className="min-w-0 flex-1 space-y-2">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <p className={`font-medium leading-snug ${item.status === "completed" ? "text-ink-3 line-through" : ""}`}>
                                {item.title}
                              </p>
                              <button onClick={() => cycleStatus(item.id)} aria-label={`Change status, currently ${item.status}`} className="shrink-0">
                                <Badge tone={STATUS_TONE[item.status]}>{item.status}</Badge>
                              </button>
                            </div>
                            {item.location && (
                              <p className="flex items-center gap-1.5 text-sm text-ink-2">
                                <MapPin size={13} /> {item.location}
                              </p>
                            )}
                            {item.notes && <p className="text-sm text-ink-3">{item.notes}</p>}
                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                              <span className="text-xs text-ink-3">{item.cost ? formatINR(item.cost) : "Free / included"}</span>
                              <div className="flex items-center gap-1">
                                <IconBtn label="Move up" disabled={idx === 0} onClick={() => swapItemTimes(item.id, -1)}>
                                  <ArrowUp size={15} />
                                </IconBtn>
                                <IconBtn label="Move down" disabled={idx === items.length - 1} onClick={() => swapItemTimes(item.id, 1)}>
                                  <ArrowDown size={15} />
                                </IconBtn>
                                <IconBtn label="Edit" onClick={() => setEditing(item)}>
                                  <Pencil size={14} />
                                </IconBtn>
                                <IconBtn label="Delete" onClick={() => deleteItem(item.id)}>
                                  <Trash2 size={14} />
                                </IconBtn>
                              </div>
                            </div>
                          </div>
                        </Card>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </section>
          );
        })}
      </div>

      <p className="flex items-center gap-1.5 text-xs text-ink-3">
        <Clock size={12} /> Up/down swaps times within the day. Tap a status badge to cycle Planned → Booked → Completed.
      </p>

      <ItemModal
        open={adding || !!editing}
        initial={editing}
        day={day}
        onClose={() => {
          setAdding(false);
          setEditing(null);
        }}
        onSave={(draft) => {
          if (editing) updateItem(editing.id, draft);
          else addItem(draft);
        }}
      />
      <ImportBookingModal
        open={importing}
        day={day}
        onClose={() => setImporting(false)}
        onImport={(items) => items.forEach((i) => addItem(i))}
      />
    </div>
  );
}

function IconBtn({
  children,
  label,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="rounded-lg p-2 text-ink-2 transition hover:bg-surface-2 hover:text-ink disabled:opacity-30"
    >
      {children}
    </button>
  );
}
