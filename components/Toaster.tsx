"use client";

import { AnimatePresence, motion } from "framer-motion";
import { create } from "zustand";
import { DrawCheck } from "@/components/motion";

interface Toast {
  id: number;
  text: string;
}

interface ToastState {
  toasts: Toast[];
  push: (text: string) => void;
  dismiss: (id: number) => void;
}

let nextId = 1;

/** Tiny confirmation toasts ("Added to itinerary"). Call `toast("…")` anywhere. */
export const useToasts = create<ToastState>((set, get) => ({
  toasts: [],
  push: (text) => {
    const id = nextId++;
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, text }] }));
    setTimeout(() => get().dismiss(id), 2400);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export const toast = (text: string) => useToasts.getState().push(text);

export function Toaster() {
  const toasts = useToasts((s) => s.toasts);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-[120] flex flex-col items-center gap-2 px-4" aria-live="polite">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: -16, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className="glass-card pointer-events-auto flex items-center gap-2.5 rounded-full py-2 pl-2 pr-4 text-[13.5px] font-semibold shadow-float"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-success text-white">
              <DrawCheck checked size={15} />
            </span>
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
