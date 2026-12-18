# Apnasafar Travel

An offline-first travel companion: an AI planner you can talk to, plus itinerary,
packing, expenses, documents and SOS in one place.

## Features

- **AI Travel Companion (chat + voice).** Type or speak requests such as
  "It's going to rain on Day 2, swap the outdoor plans" or "Move lunch on Day 1 to 2:30 PM".
  Replies stream in, and each suggested change appears as a card with **Apply to trip**
  or **Add all to itinerary**.
- **Dashboard.** Countdown, trip readiness ring, "Happening next" card, world clock
  (home vs destination with day/night).
- **Itinerary.** Day-by-day timeline grouped into Morning / Afternoon / Evening.
  Reorder, edit, cycle status (Planned → Booked → Completed), and **Import booking**:
  paste a confirmation and review what gets added.
- **Packing.** Filter by category and bag, per-bag progress, climate- and activity-aware
  auto-generation, built-in and saved templates.
- **Expenses.** Multi-currency log, spend vs daily cap per day, who-owes-whom splitter,
  and an offline currency converter with cached rates.
- **Utilities.** Destination cheat sheet with copyable phrases, document vault with
  offline-ready markers, and an SOS panel with one-tap calls and a copyable medical card.
- **Offline-first.** Installable PWA with a service worker. All trip data is stored on
  the device, so it keeps working without a connection.
- Light and dark themes. Responsive: a sidebar on desktop, a bottom tab bar with a centre
  AI button on mobile.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (typecheck included)
npm run lint
```

No API keys are needed. The AI planner runs a built-in planner that understands the
requests above. To use Claude, copy `.env.example` to `.env.local` and set
`ANTHROPIC_API_KEY`.

## Architecture

```
app/                    Routes (App Router) — dashboard, planner, itinerary, packing, expenses, utilities
app/api/ai-planner/     POST route: streams NDJSON {delta} lines + {actions}. Claude tool-use
                        when ANTHROPIC_API_KEY is set, deterministic mock otherwise.
components/             Shell (sidebar / bottom tabs), ChatDrawer (chat + voice), modals, widgets
store/useTravelStore.ts Zustand store, persisted to localStorage (SSR-safe, rehydrated after mount)
types/travel.ts         Data models (Trip, ItineraryItem, PackItem, Expense, TravelDoc, AiAction)
data/seedTrips.ts       Pre-seeded "5 Days in Kyoto" sample trip
lib/                    Packing generator, currency helpers, time/timezone helpers, storage bridge
hooks/                  useSpeech (Web Speech API), useRates (cached FX), useNow (shared clock)
public/sw.js            Service worker: network-first pages with cache fallback, cache-first assets
```

### Moving to a real database

Persistence goes through one store. To move to Prisma + Postgres or Supabase, replace the
`persist` storage in `store/useTravelStore.ts` with API calls. The `AiAction` union is the
contract the AI route returns, so it stays the same.

## Deploy

Vercel detects Next.js automatically. Push to `main` for production deploys.
