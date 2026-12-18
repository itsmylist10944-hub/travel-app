"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { seedTrips } from "@/data/seedTrips";
import { generatePackingList } from "@/lib/packing";
import type {
  AiAction,
  Expense,
  ItineraryItem,
  PackItem,
  Trip,
  TravelDoc,
} from "@/types/travel";

// Safe storage: works in SSR, private mode, or when site data is blocked.
const safeStorage = {
  getItem: (k: string) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  setItem: (k: string, v: string) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* ignore */
    }
  },
  removeItem: (k: string) => {
    try {
      localStorage.removeItem(k);
    } catch {
      /* ignore */
    }
  },
};

interface State {
  trips: Trip[];
  activeTripId: string;
  theme: "light" | "dark";
  voiceReplies: boolean;
  chatOpen: boolean;

  setActive: (id: string) => void;
  addTrip: (input: { destination: string; country: string; timezone: string; startDate: string; days: number; travelers: number; dailyBudget: number }) => void;
  setTheme: (t: "light" | "dark") => void;
  setVoiceReplies: (v: boolean) => void;
  setChatOpen: (v: boolean) => void;

  updateItem: (id: string, patch: Partial<ItineraryItem>) => void;
  addItem: (item: Omit<ItineraryItem, "id">) => void;
  deleteItem: (id: string) => void;
  swapItemTimes: (id: string, dir: -1 | 1) => void;
  cycleStatus: (id: string) => void;

  togglePacked: (id: string) => void;
  addPackItem: (item: Omit<PackItem, "id" | "packed">) => void;
  deletePackItem: (id: string) => void;
  regeneratePacking: () => void;

  addExpense: (e: Omit<Expense, "id">) => void;
  deleteExpense: (id: string) => void;
  setDailyBudget: (v: number) => void;

  addDoc: (d: Omit<TravelDoc, "id">) => void;
  addTip: (tip: string) => void;

  applyAction: (a: AiAction) => void;
}

const uid = () => Math.random().toString(36).slice(2, 9);

export const useTravelStore = create<State>()(
  persist(
    (set, get) => {
      const mutate = (fn: (t: Trip) => Trip) =>
        set((s) => ({
          trips: s.trips.map((t) => (t.id === s.activeTripId ? fn(t) : t)),
        }));

      return {
        trips: seedTrips,
        activeTripId: seedTrips[0].id,
        theme: "light",
        voiceReplies: false,
        chatOpen: false,

        setActive: (id) => set({ activeTripId: id }),
        setTheme: (theme) => set({ theme }),
        setVoiceReplies: (voiceReplies) => set({ voiceReplies }),
        setChatOpen: (chatOpen) => set({ chatOpen }),

        addTrip: (input) => {
          const id = uid();
          const trip: Trip = {
            id,
            destination: input.destination,
            country: input.country,
            timezone: input.timezone,
            homeTimezone: "Asia/Kolkata",
            startDate: input.startDate,
            days: input.days,
            travelers: input.travelers,
            dailyBudget: input.dailyBudget,
            climate: "temperate",
            activities: [],
            travelerNames: Array.from({ length: input.travelers }, (_, i) => `Traveler ${i + 1}`),
            items: [],
            packing: generatePackingList({ climate: "temperate", days: input.days, activities: [] }, id),
            expenses: [],
            documents: [],
            tips: [],
            cheatSheet: {
              currency: "Add local currency details",
              voltage: "Check destination standard",
              plug: "Check destination standard",
              tipping: "Check local custom",
              tapWater: "Check local guidance",
              phrases: [],
            },
            emergency: {
              police: "—",
              ambulance: "—",
              fire: "—",
              touristHelpline: "—",
              embassy: "Add your embassy details",
              medicalNotes: "Add medical notes",
              hotelAddress: "Add hotel address",
            },
          };
          set((s) => ({ trips: [...s.trips, trip], activeTripId: id }));
        },

        updateItem: (id, patch) =>
          mutate((t) => ({ ...t, items: t.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) })),

        addItem: (item) => mutate((t) => ({ ...t, items: [...t.items, { ...item, id: uid() }] })),

        deleteItem: (id) => mutate((t) => ({ ...t, items: t.items.filter((i) => i.id !== id) })),

        swapItemTimes: (id, dir) =>
          mutate((t) => {
            const item = t.items.find((i) => i.id === id);
            if (!item) return t;
            const sameDay = t.items
              .filter((i) => i.day === item.day)
              .sort((a, b) => a.time.localeCompare(b.time));
            const idx = sameDay.findIndex((i) => i.id === id);
            const other = sameDay[idx + dir];
            if (!other) return t;
            return {
              ...t,
              items: t.items.map((i) => {
                if (i.id === item.id) return { ...i, time: other.time };
                if (i.id === other.id) return { ...i, time: item.time };
                return i;
              }),
            };
          }),

        cycleStatus: (id) =>
          mutate((t) => ({
            ...t,
            items: t.items.map((i) => {
              if (i.id !== id) return i;
              const next = i.status === "planned" ? "booked" : i.status === "booked" ? "completed" : "planned";
              return { ...i, status: next };
            }),
          })),

        togglePacked: (id) =>
          mutate((t) => ({ ...t, packing: t.packing.map((p) => (p.id === id ? { ...p, packed: !p.packed } : p)) })),

        addPackItem: (item) =>
          mutate((t) => ({ ...t, packing: [...t.packing, { ...item, id: uid(), packed: false }] })),

        deletePackItem: (id) => mutate((t) => ({ ...t, packing: t.packing.filter((p) => p.id !== id) })),

        regeneratePacking: () =>
          mutate((t) => ({
            ...t,
            packing: [
              ...t.packing.filter((p) => p.packed), // keep what's already packed
              ...generatePackingList({ climate: t.climate, days: t.days, activities: t.activities }, uid()).filter(
                (g) => !t.packing.some((p) => p.name === g.name),
              ),
            ],
          })),

        addExpense: (e) => mutate((t) => ({ ...t, expenses: [...t.expenses, { ...e, id: uid() }] })),
        deleteExpense: (id) => mutate((t) => ({ ...t, expenses: t.expenses.filter((e) => e.id !== id) })),
        setDailyBudget: (v) => mutate((t) => ({ ...t, dailyBudget: v })),

        addDoc: (d) => mutate((t) => ({ ...t, documents: [...t.documents, { ...d, id: uid() }] })),
        addTip: (tip) => mutate((t) => ({ ...t, tips: [...t.tips, tip] })),

        applyAction: (a) => {
          switch (a.type) {
            case "add_itinerary_item":
              get().addItem(a.item);
              break;
            case "move_item": {
              const trip = get().trips.find((t) => t.id === get().activeTripId);
              const exists = trip?.items.some((i) => i.id === a.itemId);
              if (exists) get().updateItem(a.itemId, { time: a.time });
              break;
            }
            case "remove_item":
              get().deleteItem(a.itemId);
              break;
            case "update_budget":
              get().setDailyBudget(a.dailyBudget);
              break;
            case "generate_packing_list":
              get().regeneratePacking();
              break;
            case "add_destination_tip":
              get().addTip(a.tip);
              break;
          }
        },
      };
    },
    {
      name: "apnasafar-travel-v1",
      storage: createJSONStorage(() => safeStorage),
      skipHydration: true, // rehydrated after mount to avoid SSR mismatch
      partialize: (s) => ({
        trips: s.trips,
        activeTripId: s.activeTripId,
        theme: s.theme,
        voiceReplies: s.voiceReplies,
      }),
    },
  ),
);

export function useActiveTrip(): Trip {
  return useTravelStore((s) => s.trips.find((t) => t.id === s.activeTripId) ?? s.trips[0]);
}
