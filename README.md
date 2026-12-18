# Apnasafar Travel

An offline-first travel companion. You plan a trip by talking to it, and it keeps your
itinerary, packing, budget, documents and emergency info in one place.

## How it works

1. **Welcome.** A short intro, then your name and home city.
2. **Chat first.** New users land on a full-screen AI chat. Describe a trip, like
   "4 days in Coorg for 2, nature and cafés", by typing or tapping the orb to talk.
3. **Proposal.** The companion replies with a trip card: dates, travellers, budget estimate,
   weather, and a day-by-day plan of real places. Refine it in plain language ("make it
   5 days", "start on 10 Jan, we're 3 people"), then tap **Create trip**.
4. **Your trip.** The overview, itinerary, weather-aware packing list, expenses, offline
   guide and SOS are ready. The companion stays one tap away to adjust plans.

New users see no sample or dummy data. Every screen starts empty with a clear next step.

## Features

- **AI companion (chat + voice):** streaming replies, proposals you can apply, follow-up
  suggestions, and chat history saved per trip.
- **Overview:** generated destination cover, countdown, readiness ring, next-up card,
  clocks (international trips only), and pinned tips.
- **Itinerary:** Morning / Afternoon / Evening timeline, reordering, status, editing, and
  booking import from pasted confirmations.
- **Packing:** generated for climate, length and activities; filters by category and bag;
  templates.
- **Expenses:** multi-currency log, daily caps, who-owes-whom split, offline converter.
- **Guide & SOS:** money, power, plugs, tipping, water and phrases; one-tap emergency
  numbers; a document vault; a copyable emergency card.
- **Trips & Settings:** switch or delete trips, edit your profile, theme, spoken replies,
  replay the intro, erase data.
- **Offline-first PWA:** everything is stored on the device.

## Offline planner vs. full AI

Without an API key, the built-in planner uses `lib/destinations.ts`, a curated guide to
17 destinations in India and abroad. It covers real places, public emergency numbers and
local customs. It never invents places: for destinations outside the guide, it says so.

Set `ANTHROPIC_API_KEY` (see `.env.example`) to plan anywhere with Claude. Guides and
emergency numbers still come only from the verified library.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run lint
```

## Architecture

```
app/                      Routes: / (chat or overview), /plan, /planner, /itinerary, /packing,
                          /expenses, /utilities, /trips, /settings
app/api/ai-planner/       Streams NDJSON (delta / actions / suggestions). Claude tool use or offline planner.
lib/ai/mock.ts            Offline planner: parses destination, days, people, dates, style, interests
lib/destinations.ts       Verified destination knowledge base
components/chat/          useChat engine, ChatHome (first run), messages, composer
components/Onboarding.tsx Splash + intro + profile
store/useTravelStore.ts   Zustand store persisted to localStorage (trips, chats, profile)
public/sw.js              Service worker for offline use
```
