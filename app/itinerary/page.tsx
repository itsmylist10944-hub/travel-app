"use client";

import { useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowUp, Clock, MapPin, Moon, Pencil, Plus, Sparkles, Sun, Sunset, Trash2, Upload, type IconProps } from "@/components/icons";
import { PageHeader, RequireTrip, btnGhost, btnPrimary } from "@/components/ui";
import { ItemModal, ImportBookingModal } from "@/components/ItineraryModals";
import { CountUp } from "@/components/motion";
import { toast } from "@/components/Toaster";
import { useTrip, useTravelStore } from "@/store/useTravelStore";
import { addDays, prettyDate, timeKey } from "@/lib/time";
import { formatINR } from "@/lib/currency";
import type { ItineraryItem, ItemStatus, Slot } from "@/types/travel";

const SLOTS: { key: Slot; label: string; icon: React.ComponentType<IconProps> }[] = [
  { key: "morning", label: "Morning", icon: Sun },
  { key: "afternoon", label: "Afternoon", icon: Sunset },
  { key: "evening", label: "Evening", icon: Moon },
];

const STATUS: Record<ItemStatus, { label: string; cls: string; dot: string }> = {
  planned: { label: "Planned", cls: "bg-surface-2 text-ink-2", dot: "bg-surface border-ink-3" },
  booked: { label: "Booked", cls: "bg-accent-soft text-accent", dot: "bg-accent border-accent" },
  completed: { label: "Done", cls: "bg-success-soft text-success", dot: "bg-success border-success" },
};

const noopSubscribe = () => () => {};
const readDayParam = () => Number(new URLSearchParams(window.location.search).get("day")) || 1;

export default function ItineraryPage() {
  return (
    <RequireTrip>
      <ItineraryView />
    </RequireTrip>
  );
}

function ItineraryView() {
  const trip = useTrip();
  const updateItem = useTravelStore((s) => s.updateItem);
  const addItem = useTravelStore((s) => s.addItem);
  const deleteItem = useTravelStore((s) => s.deleteItem);
  const swapItemTimes = useTravelStore((s) => s.swapItemTimes);
  const cycleStatus = useTravelStore((s) => s.cycleStatus);
  const setChatOpen = useTravelStore((s) => s.setChatOpen);

  // Honour ?day=N links. Read via useSyncExternalStore so SSR and the first client render agree.
  const linkedDay = useSyncExternalStore(noopSubscribe, readDayParam, () => 1);
  const [picked, setPicked] = useState<number | null>(null);
  const day = Math.min(Math.max(picked ?? linkedDay, 1), trip.days);
  const [editing, setEditing] = useState<ItineraryItem | null>(null);
  const [adding, setAdding] = useState(false);
  const [importing, setImporting] = useState(false);

  const dayItems = trip.items.filter((i) => i.day === day).sort((a, b) => timeKey(a.time) - timeKey(b.time));
  const dayCost = dayItems.reduce((s, i) => s + i.cost, 0);
  const done = dayItems.filter((i) => i.status === "completed").length;

  return (
    <div className="stagger space-y-7">
      <PageHeader
        eyebrow={`${trip.destination} · ${trip.days} days`}
        title="Day by day"
        action={
          <div className="flex gap-2">
            <button onClick={() => setImporting(true)} className={`${btnGhost} press`}>
              <Upload size={17} /> Import
            </button>
            <button onClick={() => setAdding(true)} className={`${btnPrimary} press`}>
              <Plus size={17} /> Add
            </button>
          </div>
        }
      />

      {/* Day picker with a sliding pill */}
      <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0" role="tablist" aria-label="Days">
        {Array.from({ length: trip.days }, (_, i) => i + 1).map((d) => {
          const active = d === day;
          const count = trip.items.filter((i) => i.day === d).length;
          return (
            <button
              key={d}
              role="tab"
              aria-selected={active}
              onClick={() => setPicked(d)}
              className={`press relative shrink-0 rounded-[20px] px-4 py-2.5 text-left ${active ? "text-bg" : "glass-card text-ink-2"}`}
            >
              {active && <motion.span layoutId="day-pill" className="absolute inset-0 rounded-[20px] bg-ink shadow-float" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
              <span className="relative block text-[11px] font-medium opacity-70">Day {d}</span>
              <span className="relative block text-[14px] font-semibold">{prettyDate(addDays(trip.startDate, d - 1))}</span>
              <span className={`relative mt-1.5 flex gap-1 ${active ? "" : ""}`}>
                {Array.from({ length: Math.min(count, 4) }, (_, k) => (
                  <span key={k} className={`h-1 w-1 rounded-full ${active ? "bg-white/70" : "bg-ink-3"}`} />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      {/* Day summary */}
      <div className="flex flex-wrap gap-2 text-[12.5px] font-medium">
        <span className="rounded-full bg-surface px-3 py-1.5 shadow-card">
          <CountUp value={dayItems.length} /> plans
        </span>
        <span className="rounded-full bg-success-soft px-3 py-1.5 text-success">
          <CountUp value={done} /> done
        </span>
        <span className="rounded-full bg-surface px-3 py-1.5 shadow-card">{dayCost ? formatINR(dayCost) : "No costs set"}</span>
      </div>

      {/* Timeline */}
      <AnimatePresence mode="wait">
        <motion.div key={day} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }} className="space-y-7">
          {SLOTS.map(({ key, label, icon: Icon }) => {
            const items = dayItems.filter((i) => i.slot === key);
            return (
              <section key={key}>
                <div className="mb-3 flex items-center gap-2 text-[14px] font-semibold">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-surface shadow-card">
                    <Icon size={15} className="text-accent" />
                  </span>
                  {label}
                  <span className="text-ink-3">· {items.length}</span>
                </div>

                {items.length === 0 ? (
                  <button
                    onClick={() => setChatOpen(true)}
                    className="lift flex w-full items-center justify-between rounded-[20px] border border-dashed border-line px-4 py-4 text-left text-[13px] text-ink-3"
                  >
                    Free {label.toLowerCase()}
                    <span className="flex items-center gap-1.5 font-semibold text-accent">
                      <Sparkles size={15} /> Ask AI for ideas
                    </span>
                  </button>
                ) : (
                  <ul className="relative">
                    <AnimatePresence initial={false}>
                      {items.map((item, idx) => (
                        <motion.li
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: 30, height: 0 }}
                          transition={{ type: "spring", stiffness: 380, damping: 32, delay: idx * 0.04 }}
                          className="relative flex gap-3 pb-3"
                        >
                          {/* Time + rail */}
                          <div className="flex w-14 shrink-0 flex-col items-center">
                            <span className="text-[13px] font-semibold tabular-nums">{item.time}</span>
                            <motion.span layout className={`mt-2 h-3 w-3 rounded-full border-2 ${STATUS[item.status].dot}`} />
                            {idx < items.length - 1 && <span className="mt-1 w-px flex-1 bg-line" />}
                          </div>

                          <div className="glass-card lift min-w-0 flex-1 rounded-[20px] p-4">
                            <div className="flex items-start justify-between gap-2">
                              <p className={`text-[15px] font-semibold leading-snug ${item.status === "completed" ? "text-ink-3 line-through" : ""}`}>{item.title}</p>
                              <motion.button
                                onClick={() => {
                                  cycleStatus(item.id);
                                  const next = item.status === "planned" ? "Booked" : item.status === "booked" ? "Done" : "Planned";
                                  toast(`${item.title}: ${next}`);
                                }}
                                whileTap={{ scale: 0.88 }}
                                layout
                                aria-label={`Change status, currently ${item.status}`}
                                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${STATUS[item.status].cls}`}
                              >
                                {STATUS[item.status].label}
                              </motion.button>
                            </div>
                            {item.location && (
                              <a
                                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${item.title}, ${item.location}`)}`}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-1.5 flex w-fit items-center gap-1 text-[12.5px] text-ink-3 hover:text-accent"
                              >
                                <MapPin size={13} /> {item.location}
                              </a>
                            )}
                            {item.notes && <p className="mt-1.5 text-[12.5px] text-ink-2">{item.notes}</p>}
                            <div className="mt-3 flex items-center justify-between gap-2 border-t border-line/60 pt-2.5">
                              <span className="text-[12px] text-ink-3">{item.cost ? formatINR(item.cost) : "Cost not set"}</span>
                              <div className="-mr-1.5 flex items-center">
                                <IconBtn label="Move earlier" disabled={idx === 0} onClick={() => swapItemTimes(item.id, -1)}>
                                  <ArrowUp size={16} />
                                </IconBtn>
                                <IconBtn label="Move later" disabled={idx === items.length - 1} onClick={() => swapItemTimes(item.id, 1)}>
                                  <ArrowDown size={16} />
                                </IconBtn>
                                <IconBtn label="Edit" onClick={() => setEditing(item)}>
                                  <Pencil size={16} />
                                </IconBtn>
                                <IconBtn
                                  label="Delete"
                                  danger
                                  onClick={() => {
                                    deleteItem(item.id);
                                    toast("Removed from itinerary");
                                  }}
                                >
                                  <Trash2 size={16} />
                                </IconBtn>
                              </div>
                            </div>
                          </div>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                )}
              </section>
            );
          })}
        </motion.div>
      </AnimatePresence>

      <p className="flex items-center gap-1.5 text-xs text-ink-3">
        <Clock size={13} /> Arrows swap times within the day. Tap a status to cycle Planned → Booked → Done.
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
          if (editing) {
            updateItem(editing.id, draft);
            toast("Plan updated");
          } else {
            addItem(draft);
            toast("Added to itinerary");
          }
        }}
      />
      <ImportBookingModal
        open={importing}
        day={day}
        onClose={() => setImporting(false)}
        onImport={(items) => {
          items.forEach((i) => addItem(i));
          toast(`${items.length} ${items.length === 1 ? "booking" : "bookings"} imported`);
        }}
      />
    </div>
  );
}

function IconBtn({ children, label, onClick, disabled, danger }: { children: React.ReactNode; label: string; onClick: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      whileTap={{ scale: 0.85 }}
      className={`rounded-full p-2 text-ink-3 transition-colors disabled:opacity-25 ${danger ? "hover:bg-danger-soft hover:text-danger" : "hover:bg-surface-2 hover:text-ink"}`}
    >
      {children}
    </motion.button>
  );
}
