import type { AiAction, Slot, TripDraft } from "@/types/travel";
import { mockPlan, type PlannerContext, type PlanResult } from "@/lib/ai/mock";
import { cheatSheetFor, climateFor, countryOf, findDestinationByName } from "@/lib/destinations";

// Streams NDJSON lines:
//   {"t":"delta","v":"text"}            — reply, streamed word by word
//   {"t":"actions","actions":[...]}     — executable app actions (rendered as cards)
//   {"t":"suggestions","items":[...]}   — follow-up chips
//   {"t":"done"}
// Provider: ANTHROPIC_API_KEY → Claude tool use. Otherwise the offline planner.

const enc = new TextEncoder();
const line = (o: unknown) => enc.encode(JSON.stringify(o) + "\n");

/** Lets the client show whether full AI planning is on. */
export async function GET() {
  return Response.json({ provider: process.env.ANTHROPIC_API_KEY ? "claude" : "offline" });
}

export async function POST(req: Request) {
  let body: { message?: string; context?: PlannerContext };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const message = (body.message ?? "").trim().slice(0, 1000);
  if (!message) return Response.json({ error: "Empty message" }, { status: 400 });
  const ctx: PlannerContext = {
    mode: body.context?.mode === "trip" ? "trip" : "new",
    today: /^\d{4}-\d{2}-\d{2}$/.test(body.context?.today ?? "") ? body.context!.today : new Date().toISOString().slice(0, 10),
    homeCity: body.context?.homeCity,
    draft: body.context?.draft ?? null,
    trip: body.context?.trip ?? null,
  };

  const result = process.env.ANTHROPIC_API_KEY
    ? await planWithClaude(message, ctx).catch(() => mockPlan(message, ctx))
    : mockPlan(message, ctx);

  const stream = new ReadableStream({
    async start(controller) {
      for (const w of result.reply.split(/(\s+)/)) {
        controller.enqueue(line({ t: "delta", v: w }));
        await new Promise((r) => setTimeout(r, 14));
      }
      if (result.actions.length) controller.enqueue(line({ t: "actions", actions: result.actions }));
      if (result.suggestions?.length) controller.enqueue(line({ t: "suggestions", items: result.suggestions }));
      controller.enqueue(line({ t: "done" }));
      controller.close();
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" },
  });
}

/* ------------------------------ Claude provider ------------------------------ */

const ITEM_SCHEMA = {
  type: "object",
  properties: {
    day: { type: "integer" },
    slot: { type: "string", enum: ["morning", "afternoon", "evening"] },
    time: { type: "string", description: "HH:MM 24h" },
    title: { type: "string", description: "A real, specific place or activity" },
    location: { type: "string" },
    notes: { type: "string" },
  },
  required: ["day", "slot", "time", "title", "location"],
};

const TOOLS = [
  {
    name: "create_trip",
    description: "Propose a brand-new trip with a day-by-day itinerary of real places. Use when the user describes a trip they want.",
    input_schema: {
      type: "object",
      properties: {
        label: { type: "string" },
        destination: { type: "string" },
        country: { type: "string" },
        timezone: { type: "string", description: "IANA timezone of the destination" },
        currency: { type: "string", description: "ISO 4217 code" },
        startDate: { type: "string", description: "YYYY-MM-DD" },
        days: { type: "integer" },
        travelers: { type: "integer" },
        dailyBudget: { type: "number", description: "INR per day for the whole group, excluding travel" },
        climate: { type: "string", enum: ["tropical", "cold", "temperate", "rainy", "desert"] },
        activities: { type: "array", items: { type: "string" } },
        items: { type: "array", items: ITEM_SCHEMA },
        tips: { type: "array", items: { type: "string" } },
      },
      required: ["label", "destination", "country", "timezone", "currency", "startDate", "days", "travelers", "dailyBudget", "climate", "items"],
    },
  },
  {
    name: "update_trip",
    description: "Change the active trip's dates, length, group size or budget.",
    input_schema: {
      type: "object",
      properties: {
        label: { type: "string" },
        startDate: { type: "string" },
        days: { type: "integer" },
        travelers: { type: "integer" },
        dailyBudget: { type: "number" },
      },
      required: ["label"],
    },
  },
  {
    name: "add_itinerary_item",
    description: "Add an activity to the active trip.",
    input_schema: { type: "object", properties: { label: { type: "string" }, ...ITEM_SCHEMA.properties }, required: ["label", ...ITEM_SCHEMA.required] },
  },
  {
    name: "move_item",
    description: "Move an existing itinerary item to a new time.",
    input_schema: { type: "object", properties: { label: { type: "string" }, itemId: { type: "string" }, time: { type: "string" } }, required: ["label", "itemId", "time"] },
  },
  {
    name: "remove_item",
    description: "Remove an itinerary item.",
    input_schema: { type: "object", properties: { label: { type: "string" }, itemId: { type: "string" } }, required: ["label", "itemId"] },
  },
  {
    name: "generate_packing_list",
    description: "Regenerate the weather- and activity-aware packing list.",
    input_schema: { type: "object", properties: { label: { type: "string" } }, required: ["label"] },
  },
  {
    name: "add_destination_tip",
    description: "Pin a destination tip (safety, etiquette, customs).",
    input_schema: { type: "object", properties: { label: { type: "string" }, tip: { type: "string" } }, required: ["label", "tip"] },
  },
];

type Input = Record<string, unknown>;
const str = (v: unknown, d = "") => (typeof v === "string" ? v : d);
const num = (v: unknown, d = 0) => (typeof v === "number" && Number.isFinite(v) ? v : d);

function toItem(i: Input) {
  return {
    day: Math.max(1, Math.round(num(i.day, 1))),
    slot: (["morning", "afternoon", "evening"].includes(str(i.slot)) ? i.slot : "morning") as Slot,
    time: /^\d{2}:\d{2}$/.test(str(i.time)) ? str(i.time) : "10:00",
    title: str(i.title, "Activity"),
    location: str(i.location),
    notes: str(i.notes),
    cost: 0,
    status: "planned" as const,
  };
}

function toDraft(i: Input): TripDraft {
  const known = findDestinationByName(str(i.destination));
  const start = str(i.startDate);
  const month = Number(start.slice(5, 7)) || 1;
  return {
    destination: str(i.destination),
    country: str(i.country),
    timezone: known?.timezone ?? str(i.timezone, "UTC"),
    currency: known ? countryOf(known).currency : str(i.currency, "INR"),
    startDate: start,
    days: Math.max(1, Math.round(num(i.days, 3))),
    travelers: Math.max(1, Math.round(num(i.travelers, 2))),
    dailyBudget: Math.max(0, num(i.dailyBudget)),
    climate: known ? climateFor(known, month) : ((str(i.climate, "temperate")) as TripDraft["climate"]),
    activities: Array.isArray(i.activities) ? i.activities.map((a) => str(a)) : [],
    items: Array.isArray(i.items) ? (i.items as Input[]).map(toItem) : [],
    tips: Array.isArray(i.tips) ? i.tips.map((t) => str(t)).filter(Boolean) : known?.tips ?? [],
    // Verified data only: guides and emergency numbers come from the offline knowledge base.
    cheatSheet: known ? cheatSheetFor(known) : null,
    emergency: known ? countryOf(known).emergency : null,
  };
}

async function planWithClaude(message: string, ctx: PlannerContext): Promise<PlanResult> {
  const model = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-5-5";
  const system = [
    "You are the AI travel companion in Apnasafar, a travel planning app for Indian travellers (home currency INR).",
    "Be brief and warm (2–4 sentences). When the user wants a change, call the matching tool — don't just describe it.",
    "Only suggest real, specific places. Never invent venues. Times are 24h HH:MM. Budgets are INR for the whole group.",
    ctx.mode === "new"
      ? "The user has no active trip. When they describe one, call create_trip with a full itinerary (2–3 items per day). If dates are missing, start 14 days from today and say so."
      : "The user is editing their active trip. Use only item ids from the context for move_item/remove_item.",
    `Today is ${ctx.today}. Context: ${JSON.stringify({ homeCity: ctx.homeCity, draft: ctx.draft ? { destination: ctx.draft.destination, days: ctx.draft.days } : null, trip: ctx.trip })}`,
  ].join("\n");

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": process.env.ANTHROPIC_API_KEY as string,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({ model, max_tokens: 4096, system, tools: TOOLS, messages: [{ role: "user", content: message }] }),
  });
  if (!res.ok) throw new Error(`Anthropic ${res.status}`);

  const data = (await res.json()) as {
    content: ({ type: "text"; text: string } | { type: "tool_use"; name: string; input: Input })[];
  };

  let reply = "";
  const actions: AiAction[] = [];
  for (const block of data.content) {
    if (block.type === "text") reply += block.text;
    if (block.type !== "tool_use") continue;
    const i = block.input;
    const label = str(i.label, block.name);
    switch (block.name) {
      case "create_trip":
        actions.push({ type: "create_trip", trip: toDraft(i), label });
        break;
      case "update_trip": {
        const patch: Record<string, string | number> = {};
        if (str(i.startDate)) patch.startDate = str(i.startDate);
        if (num(i.days)) patch.days = Math.round(num(i.days));
        if (num(i.travelers)) patch.travelers = Math.round(num(i.travelers));
        if (num(i.dailyBudget)) patch.dailyBudget = num(i.dailyBudget);
        actions.push({ type: "update_trip", patch, label });
        break;
      }
      case "add_itinerary_item":
        actions.push({ type: "add_itinerary_item", item: toItem(i), label });
        break;
      case "move_item":
        actions.push({ type: "move_item", itemId: str(i.itemId), time: str(i.time), label });
        break;
      case "remove_item":
        actions.push({ type: "remove_item", itemId: str(i.itemId), label });
        break;
      case "generate_packing_list":
        actions.push({ type: "generate_packing_list", label });
        break;
      case "add_destination_tip":
        actions.push({ type: "add_destination_tip", tip: str(i.tip), label });
        break;
    }
  }
  return { reply: reply.trim() || "Here’s what I’d change.", actions };
}
