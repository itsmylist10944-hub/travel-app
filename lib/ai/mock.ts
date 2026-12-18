import type { AiAction, Climate, Slot, TripDraft } from "@/types/travel";
import {
  SUGGESTED_DESTINATIONS,
  buildItinerary,
  cheatSheetFor,
  climateFor,
  countryOf,
  findDestination,
  findDestinationByName,
  indoorAlternative,
  interestsFrom,
  type Destination,
  type Tag,
} from "@/lib/destinations";

// Deterministic offline planner. Understands natural requests well enough to
// create and edit trips without an API key, and never invents places.

export interface PlannerContext {
  mode: "new" | "trip";
  today: string; // client-local YYYY-MM-DD
  homeCity?: string;
  draft?: TripDraft | null; // last un-created proposal (new mode)
  trip?: {
    destination: string;
    startDate: string;
    days: number;
    travelers: number;
    dailyBudget: number;
    climate: Climate;
    activities: string[];
    items: { id: string; day: number; time: string; slot: Slot; title: string }[];
  } | null;
}

export interface PlanResult {
  reply: string;
  actions: AiAction[];
  suggestions?: string[];
}

/* ------------------------------- parsing ------------------------------- */

const WORD_NUM: Record<string, string> = {
  one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10",
};
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MON_RE = "(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*";

function normalize(text: string) {
  return text.toLowerCase().replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten)\b/g, (w) => WORD_NUM[w]);
}

function parseDays(m: string): number | null {
  const nights = m.match(/(\d{1,2})\s*-?\s*nights?\b/);
  if (nights) return clamp(Number(nights[1]) + 1, 1, 14);
  const days = m.match(/(\d{1,2})\s*-?\s*days?\b/);
  if (days) return clamp(Number(days[1]), 1, 14);
  if (/\b(a|1)\s+week\b/.test(m)) return 7;
  if (/\bweekend\b/.test(m)) return 2;
  return null;
}

function parseTravelers(m: string): number | null {
  const n = m.match(/(\d{1,2})\s*(people|persons|pax|adults|friends|travell?ers|of us|guys|girls|members)\b/);
  if (n) return clamp(Number(n[1]), 1, 20);
  if (/\b(solo|alone|by myself|just me)\b/.test(m)) return 1;
  if (/\b(couple|partner|wife|husband|girlfriend|boyfriend|honeymoon)\b/.test(m)) return 2;
  if (/\bfamily\b/.test(m)) return 4;
  return null;
}

function parseStyle(m: string): 0 | 1 | 2 | null {
  if (/\b(budget|cheap|backpack\w*|affordable|low[- ]cost)\b/.test(m)) return 0;
  if (/\b(luxury|luxurious|luxe|premium|5[- ]star|lavish)\b/.test(m)) return 2;
  if (/\b(mid[- ]range|comfortable)\b/.test(m)) return 1;
  return null;
}

function iso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function fromIso(s: string) {
  const [y, mo, d] = s.split("-").map(Number);
  return new Date(y, mo - 1, d);
}
export function addDaysIso(s: string, n: number) {
  const d = fromIso(s);
  d.setDate(d.getDate() + n);
  return iso(d);
}
function nextOccurrence(today: string, month: number, day: number) {
  const t = fromIso(today);
  const cand = new Date(t.getFullYear(), month, day);
  if (cand < t) cand.setFullYear(t.getFullYear() + 1);
  return iso(cand);
}

function parseStart(m: string, today: string): string | null {
  let r = m.match(new RegExp(`(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?${MON_RE}`));
  if (r) return nextOccurrence(today, MONTHS.indexOf(r[2]), Number(r[1]));
  r = m.match(new RegExp(`${MON_RE}\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b`));
  if (r) return nextOccurrence(today, MONTHS.indexOf(r[1]), Number(r[2]));
  r = m.match(new RegExp(`\\bin\\s+${MON_RE}\\b`));
  if (r) return nextOccurrence(today, MONTHS.indexOf(r[1]), 1);
  if (/\btomorrow\b/.test(m)) return addDaysIso(today, 1);
  if (/\bnext week\b/.test(m)) return addDaysIso(today, 7);
  if (/\bnext month\b/.test(m)) {
    const t = fromIso(today);
    return iso(new Date(t.getFullYear(), t.getMonth() + 1, 1));
  }
  if (/\b(this )?weekend\b/.test(m)) {
    const t = fromIso(today);
    const add = (6 - t.getDay() + 7) % 7 || 7;
    return addDaysIso(today, add);
  }
  return null;
}

function to24h(raw: string): string | null {
  const m = raw.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i);
  if (!m) return null;
  let h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  const ap = m[3]?.toLowerCase();
  if (ap === "pm" && h < 12) h += 12;
  if (ap === "am" && h === 12) h = 0;
  if (h > 23 || min > 59) return null;
  return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const pretty = (s: string) => fromIso(s).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });

const TAG_WORDS: Partial<Record<Tag, string>> = {
  nature: "nature", cafe: "cafés", food: "food", culture: "culture", adventure: "adventure",
  beach: "beaches", shopping: "shopping", nightlife: "nightlife", views: "views",
};

/* ------------------------------ trip drafts ------------------------------ */

interface DraftOpts {
  days: number;
  travelers: number;
  style: 0 | 1 | 2;
  startDate: string;
  interests: Tag[];
}

function makeDraft(d: Destination, o: DraftOpts): TripDraft {
  const c = countryOf(d);
  const month = fromIso(o.startDate).getMonth() + 1;
  const activities = [...o.interests, ...(o.interests.includes("adventure") ? ["trek"] : [])];
  return {
    destination: d.name,
    country: d.country === "india" ? d.region : c.name,
    timezone: d.timezone,
    currency: c.currency,
    startDate: o.startDate,
    days: o.days,
    travelers: o.travelers,
    dailyBudget: c.tiers[o.style] * o.travelers,
    climate: climateFor(d, month),
    activities,
    items: buildItinerary(d, o.days, o.interests),
    tips: d.tips,
    cheatSheet: cheatSheetFor(d),
    emergency: c.emergency,
  };
}

function draftReply(d: Destination, draft: TripDraft, o: DraftOpts, dateGiven: boolean, revised: boolean): PlanResult {
  const likes = o.interests.map((t) => TAG_WORDS[t]).filter(Boolean);
  const who = `${draft.travelers} ${draft.travelers === 1 ? "traveller" : "travellers"}`;
  const parts = [
    revised
      ? `Updated: ${draft.days} days in ${d.name} for ${who}.`
      : `Here’s ${draft.days} days in ${d.name} for ${who}${likes.length ? `, leaning into ${new Intl.ListFormat("en-GB", { type: "conjunction" }).format(likes as string[])}` : ""}.`,
    dateGiven
      ? `Day 1 is ${pretty(draft.startDate)}.`
      : `I’ve pencilled in ${pretty(draft.startDate)} as day 1. Tell me your dates and I’ll shift everything.`,
    `Rough budget: about ${inr(draft.dailyBudget)} a day for the group, excluding travel.`,
    draft.items.length < draft.days * 3 ? "I’ve left some slots open so the days don’t feel rushed." : "",
    "Tap Create trip to save it, with a packing list for the weather and an offline guide.",
  ];
  return {
    reply: parts.filter(Boolean).join(" "),
    actions: [{ type: "create_trip", trip: draft, label: `${draft.days} days in ${d.name}` }],
    suggestions: [
      `Make it ${Math.min(draft.days + 1, 14)} days`,
      `Start on ${pretty(addDaysIso(draft.startDate, 7))}`,
      draft.travelers === 1 ? "We’re 2 people" : `We’re ${draft.travelers + 1} people`,
      o.style === 0 ? "Make it more comfortable" : "Keep it on a budget",
    ],
  };
}

function unknownPlace(original: string): string | null {
  const r = original.match(/\b(?:to|in|visit|visiting|around)\s+([A-Z][\w'’-]+(?:\s+[A-Z][\w'’-]+)?)/);
  return r ? r[1] : null;
}

/* -------------------------------- planner -------------------------------- */

export function mockPlan(message: string, ctx: PlannerContext): PlanResult {
  const m = normalize(message);
  const today = ctx.today;
  const dest = findDestination(m);

  // A new trip — in onboarding, or "plan a trip to X" from inside another trip.
  const wantsNewTrip = ctx.mode === "new" || (dest && dest.name !== ctx.trip?.destination && /(trip|plan|visit|go to|travel|holiday|vacation)/.test(m));

  if (wantsNewTrip && dest) {
    const startGiven = parseStart(m, today);
    const o: DraftOpts = {
      days: parseDays(m) ?? 3,
      travelers: parseTravelers(m) ?? 2,
      style: parseStyle(m) ?? 1,
      startDate: startGiven ?? addDaysIso(today, 14),
      interests: interestsFrom(m),
    };
    return draftReply(dest, makeDraft(dest, o), o, !!startGiven, false);
  }

  // Tweaking a proposal that hasn't been created yet.
  if (ctx.mode === "new" && ctx.draft) {
    const d = findDestinationByName(ctx.draft.destination);
    const days = parseDays(m);
    const travelers = parseTravelers(m);
    const style = parseStyle(m) ?? (/(comfortable|nicer|upgrade)/.test(m) ? 1 : null);
    const start = parseStart(m, today);
    const interests = interestsFrom(m);
    if (d && (days || travelers || style !== null || start || interests.length)) {
      const prevPerPerson = ctx.draft.dailyBudget / Math.max(ctx.draft.travelers, 1);
      const tiers = countryOf(d).tiers;
      const idx = tiers.indexOf(prevPerPerson);
      const prevStyle = (idx < 0 ? 1 : idx) as 0 | 1 | 2;
      const o: DraftOpts = {
        days: days ?? ctx.draft.days,
        travelers: travelers ?? ctx.draft.travelers,
        style: style ?? prevStyle,
        startDate: start ?? ctx.draft.startDate,
        interests: interests.length ? interests : (ctx.draft.activities.filter((a) => a in TAG_WORDS) as Tag[]),
      };
      return draftReply(d, makeDraft(d, o), o, true, true);
    }
  }

  if (ctx.mode === "new" || !ctx.trip) {
    const place = unknownPlace(message);
    const chips = SUGGESTED_DESTINATIONS.slice(0, 4).map((p, i) => `${[3, 4, 2, 5][i]} days in ${p}`);
    if (place) {
      return {
        reply: `I don’t have an offline guide for ${place} yet, so I won’t guess at places to visit. Turn on full AI planning (Settings → AI) to plan anywhere, or start with one of these:`,
        actions: [],
        suggestions: chips,
      };
    }
    return {
      reply: "Where would you like to go? Tell me the place, how many days and who’s coming, like “4 days in Coorg for 2, nature and cafés”.",
      actions: [],
      suggestions: chips,
    };
  }

  return editTrip(m, message, ctx);
}

function editTrip(m: string, original: string, ctx: PlannerContext): PlanResult {
  const trip = ctx.trip!;
  const d = findDestinationByName(trip.destination);
  const actions: AiAction[] = [];
  const dayMatch = m.match(/day\s*(\d{1,2})/);

  // Rain → drop outdoor plans for that day, offer a real indoor alternative.
  if (/(rain|wet|monsoon|storm)/.test(m)) {
    const day = dayMatch ? Number(dayMatch[1]) : 1;
    const outdoor = /(falls|trek|hike|beach|grove|walk|viewpoint|sunset|park|garden|ride|trail|safari|boat|cruise|terrace|lake)/i;
    const toRemove = trip.items.filter((i) => i.day === day && outdoor.test(i.title));
    for (const o of toRemove) actions.push({ type: "remove_item", itemId: o.id, label: `Remove “${o.title}”` });
    const alt = d ? indoorAlternative(d, trip.items.map((i) => i.title)) : null;
    if (alt) {
      actions.push({
        type: "add_itinerary_item",
        item: { day, slot: "afternoon", time: "14:00", title: alt.t, location: `${alt.a}, ${d!.name}`, notes: "Rain-day swap", cost: 0, status: "planned" },
        label: `Add ${alt.t} (indoors)`,
      });
    }
    actions.push({ type: "generate_packing_list", label: "Refresh packing list" });
    actions.push({ type: "add_destination_tip", tip: `Rain expected on day ${day} — carry an umbrella and waterproof shoes.`, label: "Add rain reminder" });
    return {
      reply: toRemove.length
        ? `Rain on day ${day}: I’d drop ${toRemove.length} outdoor ${toRemove.length === 1 ? "plan" : "plans"}${alt ? ` and add ${alt.t} instead` : ""}. Apply the changes you want.`
        : `Nothing outdoors on day ${day}, so you’re covered. I can still refresh your packing list for rain.`,
      actions,
    };
  }

  // Move an activity to a new time.
  const move = original.toLowerCase().match(/move\s+(.+?)\s+(?:on day \d+\s+)?to\s+(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i);
  if (move) {
    const phrase = move[1].replace(/\bon day \d+\b/i, "").replace(/^(the|my)\s+/, "").trim();
    const time = to24h(move[2]);
    const words = phrase.split(/\s+/).filter((w) => w.length > 2);
    const pool = dayMatch ? trip.items.filter((i) => i.day === Number(dayMatch[1])) : trip.items;
    const item = pool.find((i) => words.some((w) => i.title.toLowerCase().includes(w)));
    if (item && time) {
      return { reply: `Moving “${item.title}” to ${move[2].trim()}.`, actions: [{ type: "move_item", itemId: item.id, time, label: `Move “${item.title}” to ${time}` }] };
    }
    return { reply: `I couldn’t find “${phrase}” in your plans. Try a word from the activity name.`, actions: [] };
  }

  // Trip-level changes: dates, length, group size.
  const start = parseStart(m, ctx.today);
  const days = parseDays(m);
  const travelers = parseTravelers(m);
  if ((start || days || travelers) && /(date|start|make it|extend|shorten|people|we are|we’re|we're|travell?ers|days|nights)/.test(m)) {
    const patch: Record<string, number | string> = {};
    const bits: string[] = [];
    if (start) { patch.startDate = start; bits.push(`start on ${pretty(start)}`); }
    if (days) { patch.days = days; bits.push(`${days} days`); }
    if (travelers) { patch.travelers = travelers; bits.push(`${travelers} travellers`); }
    return { reply: `Updating your trip: ${bits.join(", ")}.`, actions: [{ type: "update_trip", patch, label: `Update trip: ${bits.join(", ")}` }] };
  }

  // Budget or a dinner cap.
  if (/(budget|cap|limit)/.test(m) && /\d/.test(m)) {
    const amount = Number((m.match(/(\d[\d,]*)/)?.[1] ?? "0").replace(/,/g, ""));
    if (amount > 0 && /dinner|lunch|food/.test(m)) {
      return { reply: `Noted — I’ll pin a ${inr(amount)} meal cap to your trip.`, actions: [{ type: "add_destination_tip", tip: `Meal cap: ${inr(amount)} per person`, label: `Pin ${inr(amount)} meal cap` }] };
    }
    if (amount > 0) {
      return { reply: `Daily budget set to ${inr(amount)} for the group.`, actions: [{ type: "update_budget", dailyBudget: amount, label: `Daily budget ${inr(amount)}` }] };
    }
  }

  if (/(pack|checklist|bring|weather)/.test(m)) {
    return { reply: `Here’s a ${trip.climate} packing list for ${trip.days} days, tuned to your plans.`, actions: [{ type: "generate_packing_list", label: "Generate packing list" }] };
  }

  if (/(safety|scam|safe|tips?)\b/.test(m)) {
    const tips = d?.tips ?? [];
    tips.forEach((t) => actions.push({ type: "add_destination_tip", tip: t, label: t }));
    actions.push({ type: "add_destination_tip", tip: "Use official taxis or ride-hailing apps; decline unsolicited ‘guides’.", label: "Use official taxis only" });
    return { reply: `A few things worth knowing in ${trip.destination}:`, actions };
  }

  // Fill or rebuild a day from the offline guide.
  if (/(plan|fill|build|suggest|ideas?)/.test(m) && d) {
    const day = dayMatch ? Number(dayMatch[1]) : (trip.items.length ? Math.max(...trip.items.map((i) => i.day)) : 1);
    const taken = trip.items.map((i) => i.title);
    const suggestions = buildItinerary(d, trip.days, interestsFrom(m), taken).filter((i) => i.day <= trip.days);
    const forDay = suggestions.slice(0, 3).map((i) => ({ ...i, day }));
    if (!forDay.length) return { reply: `You’ve already got every spot I know in ${trip.destination}. Add your own finds with the + button.`, actions: [] };
    forDay.forEach((item) => actions.push({ type: "add_itinerary_item", item, label: `${item.title} · ${item.time}` }));
    return { reply: `Ideas for day ${day} in ${trip.destination}:`, actions };
  }

  if (/(estimate|how much|cost)/.test(m)) {
    return { reply: `At ${inr(trip.dailyBudget)} a day, ${trip.days} days comes to about ${inr(trip.dailyBudget * trip.days)} for the group, excluding travel.`, actions: [] };
  }

  return {
    reply: `I can change dates, rework a rainy day, move plans, set budgets, pack for the weather or suggest ideas for ${trip.destination}. What would you like?`,
    actions: [],
    suggestions: ["Ideas for day 2", "It’ll rain on day 1", "Packing list for this weather", "Local safety tips"],
  };
}
