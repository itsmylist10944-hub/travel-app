"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { generatePackingList } from "@/lib/packing";
import type {
  AiAction,
  ChatMessage,
  Expense,
  ItineraryItem,
  PackItem,
  Profile,
  Trip,
  TripDraft,
  TripPatch,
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

/** Chat key for planning a trip that doesn't exist yet. */
export const NEW_CHAT = "new";

interface State {
  hydrated: boolean;
  onboarded: boolean;
  profile: Profile | null;
  trips: Trip[];
  activeTripId: string | null;
  chats: Record<string, ChatMessage[]>;
  theme: "light" | "dark";
  voiceReplies: boolean;
  chatOpen: boolean;

  completeOnboarding: (p: Profile) => void;
  updateProfile: (p: Partial<Profile>) => void;
  replayIntro: () => void;
  resetAll: () => void;

  setActive: (id: string) => void;
  createTrip: (draft: TripDraft) => string;
  updateTrip: (patch: TripPatch & Partial<Pick<Trip, "medicalNotes" | "stayAddress" | "travelerNames">>) => void;
  deleteTrip: (id: string) => void;

  setTheme: (t: "light" | "dark") => void;
  setVoiceReplies: (v: boolean) => void;
  setChatOpen: (v: boolean) => void;
  setChat: (key: string, fn: (msgs: ChatMessage[]) => ChatMessage[]) => void;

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
  deleteDoc: (id: string) => void;
  addTip: (tip: string) => void;
  removeTip: (tip: string) => void;

  /** Applies an AI action. Returns the new trip id for create_trip. */
  applyAction: (a: AiAction) => string | void;
}

const uid = () => Math.random().toString(36).slice(2, 10);

const INITIAL = {
  onboarded: false,
  profile: null,
  trips: [] as Trip[],
  activeTripId: null,
  chats: {} as Record<string, ChatMessage[]>,
  theme: "light" as const,
  voiceReplies: false,
  chatOpen: false,
};

export const useTravelStore = create<State>()(
  persist(
    (set, get) => {
      const mutate = (fn: (t: Trip) => Trip) =>
        set((s) => ({ trips: s.trips.map((t) => (t.id === s.activeTripId ? fn(t) : t)) }));

      return {
        ...INITIAL,
        hydrated: false,

        completeOnboarding: (profile) => set({ profile, onboarded: true }),
        updateProfile: (p) => set((s) => ({ profile: s.profile ? { ...s.profile, ...p } : null })),
        replayIntro: () => set({ onboarded: false }),
        resetAll: () => set({ ...INITIAL }),

        setActive: (id) => set({ activeTripId: id }),

        createTrip: (draft) => {
          const id = uid();
          const profile = get().profile;
          const me = profile?.name?.trim() || "You";
          const trip: Trip = {
            ...draft,
            id,
            homeTimezone: profile?.homeTimezone ?? "Asia/Kolkata",
            items: draft.items.map((i) => ({ ...i, id: uid() })),
            packing: generatePackingList({ climate: draft.climate, days: draft.days, activities: draft.activities }, id),
            expenses: [],
            documents: [],
            travelerNames: [me, ...Array.from({ length: Math.max(0, draft.travelers - 1) }, (_, i) => `Traveller ${i + 2}`)],
            medicalNotes: "",
            stayAddress: "",
            createdAt: new Date().toISOString(),
          };
          set((s) => {
            // The planning conversation moves with the new trip.
            const chats = { ...s.chats, [id]: s.chats[NEW_CHAT] ?? [] };
            delete chats[NEW_CHAT];
            return { trips: [...s.trips, trip], activeTripId: id, chats };
          });
          return id;
        },

        updateTrip: (patch) =>
          mutate((t) => {
            const next = { ...t, ...patch };
            if (patch.travelers && patch.travelers !== t.travelers) {
              next.travelerNames = Array.from({ length: patch.travelers }, (_, i) => t.travelerNames[i] ?? `Traveller ${i + 1}`);
              // Keep the per-person budget when the group size changes.
              if (!patch.dailyBudget) next.dailyBudget = Math.round((t.dailyBudget / t.travelers) * patch.travelers);
            }
            if (patch.days) next.items = t.items.filter((i) => i.day <= patch.days!);
            return next;
          }),

        deleteTrip: (id) =>
          set((s) => {
            const trips = s.trips.filter((t) => t.id !== id);
            const chats = { ...s.chats };
            delete chats[id];
            return { trips, chats, activeTripId: s.activeTripId === id ? (trips[0]?.id ?? null) : s.activeTripId };
          }),

        setTheme: (theme) => set({ theme }),
        setVoiceReplies: (voiceReplies) => set({ voiceReplies }),
        setChatOpen: (chatOpen) => set({ chatOpen }),
        setChat: (key, fn) => set((s) => ({ chats: { ...s.chats, [key]: fn(s.chats[key] ?? []) } })),

        updateItem: (id, patch) =>
          mutate((t) => ({ ...t, items: t.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) })),
        addItem: (item) => mutate((t) => ({ ...t, items: [...t.items, { ...item, id: uid() }] })),
        deleteItem: (id) => mutate((t) => ({ ...t, items: t.items.filter((i) => i.id !== id) })),

        swapItemTimes: (id, dir) =>
          mutate((t) => {
            const item = t.items.find((i) => i.id === id);
            if (!item) return t;
            const sameDay = t.items.filter((i) => i.day === item.day).sort((a, b) => a.time.localeCompare(b.time));
            const other = sameDay[sameDay.findIndex((i) => i.id === id) + dir];
            if (!other) return t;
            return {
              ...t,
              items: t.items.map((i) =>
                i.id === item.id ? { ...i, time: other.time } : i.id === other.id ? { ...i, time: item.time } : i,
              ),
            };
          }),

        cycleStatus: (id) =>
          mutate((t) => ({
            ...t,
            items: t.items.map((i) =>
              i.id !== id ? i : { ...i, status: i.status === "planned" ? "booked" : i.status === "booked" ? "completed" : "planned" },
            ),
          })),

        togglePacked: (id) =>
          mutate((t) => ({ ...t, packing: t.packing.map((p) => (p.id === id ? { ...p, packed: !p.packed } : p)) })),
        addPackItem: (item) => mutate((t) => ({ ...t, packing: [...t.packing, { ...item, id: uid(), packed: false }] })),
        deletePackItem: (id) => mutate((t) => ({ ...t, packing: t.packing.filter((p) => p.id !== id) })),
        regeneratePacking: () =>
          mutate((t) => ({
            ...t,
            packing: [
              ...t.packing,
              ...generatePackingList({ climate: t.climate, days: t.days, activities: t.activities }, uid()).filter(
                (g) => !t.packing.some((p) => p.name.toLowerCase() === g.name.toLowerCase()),
              ),
            ],
          })),

        addExpense: (e) => mutate((t) => ({ ...t, expenses: [...t.expenses, { ...e, id: uid() }] })),
        deleteExpense: (id) => mutate((t) => ({ ...t, expenses: t.expenses.filter((e) => e.id !== id) })),
        setDailyBudget: (v) => mutate((t) => ({ ...t, dailyBudget: v })),

        addDoc: (d) => mutate((t) => ({ ...t, documents: [...t.documents, { ...d, id: uid() }] })),
        deleteDoc: (id) => mutate((t) => ({ ...t, documents: t.documents.filter((d) => d.id !== id) })),
        addTip: (tip) => mutate((t) => (t.tips.includes(tip) ? t : { ...t, tips: [...t.tips, tip] })),
        removeTip: (tip) => mutate((t) => ({ ...t, tips: t.tips.filter((x) => x !== tip) })),

        applyAction: (a) => {
          const s = get();
          switch (a.type) {
            case "create_trip":
              return s.createTrip(a.trip);
            case "update_trip":
              s.updateTrip(a.patch);
              break;
            case "add_itinerary_item":
              s.addItem(a.item);
              break;
            case "move_item":
              s.updateItem(a.itemId, { time: a.time });
              break;
            case "remove_item":
              s.deleteItem(a.itemId);
              break;
            case "update_budget":
              s.setDailyBudget(a.dailyBudget);
              break;
            case "generate_packing_list":
              s.regeneratePacking();
              break;
            case "add_destination_tip":
              s.addTip(a.tip);
              break;
          }
        },
      };
    },
    {
      name: "apnasafar-travel-v2", // v2: no seeded sample trip
      storage: createJSONStorage(() => safeStorage),
      skipHydration: true, // rehydrated after mount to avoid SSR mismatch
      partialize: (s) => ({
        onboarded: s.onboarded,
        profile: s.profile,
        trips: s.trips,
        activeTripId: s.activeTripId,
        chats: s.chats,
        theme: s.theme,
        voiceReplies: s.voiceReplies,
      }),
    },
  ),
);

export function useActiveTrip(): Trip | null {
  return useTravelStore((s) => s.trips.find((t) => t.id === s.activeTripId) ?? s.trips[0] ?? null);
}

/** For views rendered inside <RequireTrip>; the trip is guaranteed to exist. */
export function useTrip(): Trip {
  const trip = useActiveTrip();
  if (!trip) throw new Error("useTrip() used outside <RequireTrip>");
  return trip;
}
