"use client";

import { useMemo, useState } from "react";
import { Modal, inputCls, btnPrimary } from "@/components/ui";
import type { ItemStatus, ItineraryItem, Slot } from "@/types/travel";

export const SLOT_FOR_HOUR = (h: number): Slot => (h < 12 ? "morning" : h < 17 ? "afternoon" : "evening");

type Draft = Omit<ItineraryItem, "id">;

/** Create or edit a single itinerary item. */
export function ItemModal({
  open,
  onClose,
  initial,
  day,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  initial?: ItineraryItem | null;
  day: number;
  onSave: (item: Draft) => void;
}) {
  // Re-key the form when the target changes so each open starts fresh.
  const key = initial?.id ?? `new-${day}`;
  return (
    <Modal open={open} onClose={onClose} title={initial ? "Edit plan" : "Add plan"}>
      {open && <ItemForm key={key} initial={initial} day={day} onSave={(d) => { onSave(d); onClose(); }} />}
    </Modal>
  );
}

function ItemForm({
  initial,
  day,
  onSave,
}: {
  initial?: ItineraryItem | null;
  day: number;
  onSave: (item: Draft) => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [time, setTime] = useState(initial?.time ?? "10:00");
  const [location, setLocation] = useState(initial?.location ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [cost, setCost] = useState(initial?.cost ?? 0);
  const [status, setStatus] = useState<ItemStatus>(initial?.status ?? "planned");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const hour = Number(time.split(":")[0]);
    onSave({
      day: initial?.day ?? day,
      slot: SLOT_FOR_HOUR(hour),
      time,
      title: title.trim(),
      location: location.trim(),
      notes: notes.trim(),
      cost: Math.max(0, Number(cost) || 0),
      status,
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="What’s the plan?">
        <input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Fushimi Inari hike" required />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Time">
          <input type="time" className={inputCls} value={time} onChange={(e) => setTime(e.target.value)} />
        </Field>
        <Field label="Status">
          <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as ItemStatus)}>
            <option value="planned">Planned</option>
            <option value="booked">Booked</option>
            <option value="completed">Completed</option>
          </select>
        </Field>
      </div>
      <Field label="Location">
        <input className={inputCls} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Address or area" />
      </Field>
      <Field label="Notes">
        <textarea className={`${inputCls} min-h-20 resize-y`} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </Field>
      <Field label="Cost (₹)">
        <input type="number" min={0} className={inputCls} value={cost} onChange={(e) => setCost(Number(e.target.value))} />
      </Field>
      <button type="submit" className={`${btnPrimary} w-full`}>
        {initial ? "Save changes" : "Add to itinerary"}
      </button>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-ink-2">{label}</span>
      {children}
    </label>
  );
}

/* ----------------------------- Import booking ----------------------------- */

interface Parsed {
  id: number;
  title: string;
  time: string;
  checked: boolean;
}

const BOOKING_HINT = /(flight|train|hotel|check[- ]?in|booking|reservation|ticket|tour|transfer|cab|dinner|lunch|breakfast|museum|entry|confirm)/i;

/** Parses pasted confirmation text into candidate itinerary lines (no network). */
export function parseBookingText(text: string): Parsed[] {
  const out: Parsed[] = [];
  text
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .forEach((line, i) => {
      if (!BOOKING_HINT.test(line)) return;
      const t = line.match(/\b(\d{1,2}):(\d{2})\s*(am|pm)?\b/i);
      let time = "10:00";
      if (t) {
        let h = Number(t[1]);
        if (t[3]?.toLowerCase() === "pm" && h < 12) h += 12;
        if (t[3]?.toLowerCase() === "am" && h === 12) h = 0;
        time = `${String(h).padStart(2, "0")}:${t[2]}`;
      }
      const title = line.replace(/^[\-•*\d.)\s]+/, "").slice(0, 90);
      out.push({ id: i, title, time, checked: true });
    });
  return out;
}

export function ImportBookingModal({
  open,
  onClose,
  day,
  onImport,
}: {
  open: boolean;
  onClose: () => void;
  day: number;
  onImport: (items: Draft[]) => void;
}) {
  const [text, setText] = useState("");
  const [rows, setRows] = useState<Parsed[] | null>(null);
  const parsedCount = useMemo(() => rows?.filter((r) => r.checked).length ?? 0, [rows]);

  function reset() {
    setText("");
    setRows(null);
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        reset();
        onClose();
      }}
      title="Import booking"
    >
      <div className="space-y-4">
        {!rows ? (
          <>
            <p className="text-sm text-ink-2">
              Paste a confirmation email or text. We’ll find flights, hotels and tickets and add them to Day {day}. Nothing leaves your device.
            </p>
            <textarea
              className={`${inputCls} min-h-40 resize-y font-mono text-[13px]`}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={"Flight 6E 2121 BLR → KIX 09:30 confirmed\nHotel check-in 15:00 Ryokan Gion\nTeamLab Borderless ticket 18:00"}
            />
            <button className={`${btnPrimary} w-full`} disabled={!text.trim()} onClick={() => setRows(parseBookingText(text))}>
              Find bookings
            </button>
          </>
        ) : rows.length === 0 ? (
          <div className="space-y-3">
            <p className="text-sm text-ink-2">No bookings detected. Try including the booking type (flight, hotel, ticket).</p>
            <button className={`${btnPrimary} w-full`} onClick={reset}>Try again</button>
          </div>
        ) : (
          <>
            <p className="text-sm text-ink-2">Review what we found. Uncheck anything you don’t want.</p>
            <ul className="space-y-2">
              {rows.map((r) => (
                <li key={r.id}>
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface-2 p-3.5">
                    <input
                      type="checkbox"
                      className="mt-1 accent-[var(--accent)]"
                      checked={r.checked}
                      onChange={() => setRows((prev) => prev?.map((x) => (x.id === r.id ? { ...x, checked: !x.checked } : x)) ?? null)}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{r.title}</span>
                      <span className="text-xs text-ink-3">Day {day} · {r.time}</span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
            <button
              className={`${btnPrimary} w-full`}
              disabled={parsedCount === 0}
              onClick={() => {
                onImport(
                  rows
                    .filter((r) => r.checked)
                    .map((r) => {
                      const hour = Number(r.time.split(":")[0]);
                      return {
                        day,
                        slot: SLOT_FOR_HOUR(hour),
                        time: r.time,
                        title: r.title,
                        location: "",
                        notes: "Imported from booking",
                        cost: 0,
                        status: "booked" as ItemStatus,
                      };
                    }),
                );
                reset();
                onClose();
              }}
            >
              Add {parsedCount} {parsedCount === 1 ? "booking" : "bookings"}
            </button>
          </>
        )}
      </div>
    </Modal>
  );
}
