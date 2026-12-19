"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Plus, Trash2 } from "@/components/icons";
import { Modal, PageHeader, RequireTrip, btnGhost, btnPrimary } from "@/components/ui";
import { ArrowCircle, PhotoCover } from "@/components/brand";
import { useTravelStore } from "@/store/useTravelStore";
import { rangeLabel } from "@/lib/time";
import type { Trip } from "@/types/travel";

export default function TripsPage() {
  return (
    <RequireTrip title="No trips yet" body="Your trips will appear here once you plan one with the AI companion.">
      <TripsView />
    </RequireTrip>
  );
}

function TripsView() {
  const router = useRouter();
  const trips = useTravelStore((s) => s.trips);
  const activeTripId = useTravelStore((s) => s.activeTripId);
  const setActive = useTravelStore((s) => s.setActive);
  const deleteTrip = useTravelStore((s) => s.deleteTrip);
  const [confirm, setConfirm] = useState<Trip | null>(null);

  const sorted = [...trips].sort((a, b) => a.startDate.localeCompare(b.startDate));

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={`${trips.length} ${trips.length === 1 ? "trip" : "trips"}`}
        title="Your"
        accent="trips"
        action={
          <Link href="/plan" className={btnPrimary}>
            <Plus size={16} /> New trip
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((t, i) => {
          const active = t.id === activeTripId;
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="group overflow-hidden rounded-[30px] bg-surface shadow-card transition hover:shadow-float"
            >
              <button
                className="block w-full text-left"
                onClick={() => {
                  setActive(t.id);
                  router.push("/");
                }}
              >
                <PhotoCover name={t.destination} className="h-[300px]" sizes="(max-width: 640px) 100vw, 380px" priority={i < 2}>
                  <div className="flex h-full flex-col justify-between p-5 text-white">
                    <div className="flex justify-between">
                      <span className="glass rounded-full px-3 py-1 text-[11px] font-semibold">{rangeLabel(t.startDate, t.days)}</span>
                      {active && (
                        <span className="flex items-center gap-1 rounded-full bg-lime px-2.5 py-1 text-[11px] font-bold text-lime-ink">
                          <Check size={12} strokeWidth={3} /> Current
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="text-[13px] font-medium text-white/85">{t.country}</p>
                      <p className="display text-[40px] text-white">{t.destination}</p>
                      <span className="glass mt-4 flex items-center justify-between rounded-full py-1.5 pl-5 pr-1.5 text-sm font-semibold">
                        Open trip <ArrowCircle size={34} tone="white" />
                      </span>
                    </div>
                  </div>
                </PhotoCover>
              </button>
              <div className="flex items-center justify-between gap-3 px-5 py-4">
                <div className="min-w-0 text-sm">
                  <p className="text-ink-2">
                    {t.days} days · {t.items.length} plans · {t.travelers} {t.travelers === 1 ? "traveller" : "travellers"}
                  </p>
                </div>
                <button
                  onClick={() => setConfirm(t)}
                  aria-label={`Delete ${t.destination} trip`}
                  className="rounded-full p-2 text-ink-3 transition hover:bg-danger-soft hover:text-danger"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </motion.div>
          );
        })}

        <Link
          href="/plan"
          className="flex min-h-[240px] flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-line text-ink-2 transition hover:border-accent hover:text-ink"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-2">
            <Plus size={20} />
          </span>
          <span className="text-sm font-semibold">Plan a new trip with AI</span>
        </Link>
      </div>

      <Modal open={!!confirm} onClose={() => setConfirm(null)} title="Delete this trip?">
        <p className="text-sm leading-relaxed text-ink-2">
          {confirm?.destination} and its itinerary, packing list, expenses, documents and chat will be removed from this device. This can’t be undone.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button onClick={() => setConfirm(null)} className={btnGhost}>
            Cancel
          </button>
          <button
            onClick={() => {
              if (confirm) deleteTrip(confirm.id);
              setConfirm(null);
              if (trips.length === 1) router.push("/");
            }}
            className="inline-flex items-center gap-2 rounded-full bg-danger px-5 py-2.5 text-sm font-semibold text-white"
          >
            <Trash2 size={15} /> Delete trip
          </button>
        </div>
      </Modal>
    </div>
  );
}
