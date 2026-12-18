"use client";

import { useState } from "react";
import { Modal, inputCls, btnPrimary } from "@/components/ui";
import { useTravelStore } from "@/store/useTravelStore";

const PRESETS = [
  { label: "Tokyo, Japan", destination: "Tokyo", country: "Japan", timezone: "Asia/Tokyo" },
  { label: "Bangkok, Thailand", destination: "Bangkok", country: "Thailand", timezone: "Asia/Bangkok" },
  { label: "Dubai, UAE", destination: "Dubai", country: "UAE", timezone: "Asia/Dubai" },
  { label: "Paris, France", destination: "Paris", country: "France", timezone: "Europe/Paris" },
  { label: "Bali, Indonesia", destination: "Bali", country: "Indonesia", timezone: "Asia/Makassar" },
  { label: "Goa, India", destination: "Goa", country: "India", timezone: "Asia/Kolkata" },
];

// Local YYYY-MM-DD (not UTC) so the default start date matches the user's day.
function localToday(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function NewTripModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="New trip">
      {/* The form mounts only when the modal opens, so the date is read on the client. */}
      <NewTripForm onDone={onClose} />
    </Modal>
  );
}

function NewTripForm({ onDone }: { onDone: () => void }) {
  const addTrip = useTravelStore((s) => s.addTrip);
  const [preset, setPreset] = useState(0);
  const [startDate, setStartDate] = useState(localToday);
  const [days, setDays] = useState(4);
  const [travelers, setTravelers] = useState(2);
  const [budget, setBudget] = useState(5000);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const p = PRESETS[preset];
    addTrip({
      destination: p.destination,
      country: p.country,
      timezone: p.timezone,
      startDate,
      days: Math.max(1, days),
      travelers: Math.max(1, travelers),
      dailyBudget: Math.max(0, budget),
    });
    onDone();
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block space-y-1.5">
        <span className="text-xs font-medium text-ink-2">Destination</span>
        <select className={inputCls} value={preset} onChange={(e) => setPreset(Number(e.target.value))}>
          {PRESETS.map((p, i) => (
            <option key={p.label} value={i}>
              {p.label}
            </option>
          ))}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-ink-2">Start date</span>
          <input type="date" className={inputCls} value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-ink-2">Days</span>
          <input type="number" min={1} max={60} className={inputCls} value={days} onChange={(e) => setDays(Number(e.target.value))} />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-ink-2">Travellers</span>
          <input type="number" min={1} max={20} className={inputCls} value={travelers} onChange={(e) => setTravelers(Number(e.target.value))} />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-ink-2">Daily budget (₹)</span>
          <input type="number" min={0} className={inputCls} value={budget} onChange={(e) => setBudget(Number(e.target.value))} />
        </label>
      </div>
      <p className="text-xs text-ink-3">
        We’ll create an empty trip with a packing list. Ask the AI Companion to build the itinerary.
      </p>
      <button type="submit" className={`${btnPrimary} w-full`}>
        Create trip
      </button>
    </form>
  );
}
