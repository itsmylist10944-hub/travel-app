import type { AiAction } from "@/types/travel";

// Streams NDJSON lines:
//   {"t":"delta","v":"text chunk"}   — conversational reply, streamed
//   {"t":"actions","actions":[...]} — executable app actions (rendered as cards)
//   {"t":"done"}
// Provider: ANTHROPIC_API_KEY → Claude tool use. Otherwise a deterministic
// mock planner so the feature works out of the box.

interface PlannerContext {
  destination: string;
  days: number;
  dailyBudget: number;
  climate: string;
  activities: string[];
  items: { id: string; day: number; time: string; title: string }[];
}

interface Body {
  message: string;
  context: PlannerContext;
}

const enc = new TextEncoder();
const line = (o: unknown) => enc.encode(JSON.stringify(o) + "\n");

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const message = (body.message ?? "").trim().slice(0, 1000);
  if (!message) return Response.json({ error: "Empty message" }, { status: 400 });

  const useClaude = !!process.env.ANTHROPIC_API_KEY;
  const result = useClaude
    ? await planWithClaude(message, body.context).catch(() => mockPlan(message, body.context))
    : mockPlan(message, body.context);

  const stream = new ReadableStream({
    async start(controller) {
      // Chunk the reply into words to feel like live streaming.
      const words = result.reply.split(/(\s+)/);
      for (const w of words) {
        controller.enqueue(line({ t: "delta", v: w }));
        await new Promise((r) => setTimeout(r, 18));
      }
      if (result.actions.length) controller.enqueue(line({ t: "actions", actions: result.actions }));
      controller.enqueue(line({ t: "done" }));
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

interface PlanResult {
  reply: string;
  actions: AiAction[];
}

/* ------------------------------ Mock planner ------------------------------ */

const OUTDOOR = /(hike|trek|temple|shrine|grove|walk|garden|market|path|beach|park|fort|view|sunset|trail|castle)/i;

function findItem(ctx: PlannerContext, phrase: string) {
  const p = phrase.toLowerCase();
  return ctx.items.find((i) => i.title.toLowerCase().includes(p)) ?? null;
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

function mockPlan(message: string, ctx: PlannerContext): PlanResult {
  const m = message.toLowerCase();
  const actions: AiAction[] = [];
  const dest = ctx.destination;

  // 1) Rain / weather swap
  const rainDay = m.match(/day\s*(\d)/);
  if (/(rain|wet|monsoon|storm)/.test(m)) {
    const day = rainDay ? Number(rainDay[1]) : 2;
    const outdoor = ctx.items.filter((i) => i.day === day && OUTDOOR.test(i.title));
    for (const o of outdoor) {
      actions.push({ type: "remove_item", itemId: o.id, label: `Remove “${o.title}” (outdoor, rain)` });
    }
    actions.push({
      type: "add_itinerary_item",
      item: { day, slot: "afternoon", time: "15:00", title: `Indoor: ${dest} museum & tea house`, location: `${dest} city center`, notes: "Rain-friendly swap", cost: 1200, status: "planned" },
      label: `Add indoor alternative on Day ${day}`,
    });
    actions.push({ type: "generate_packing_list", label: "Regenerate packing list with rain gear" });
    return {
      reply: `Rain on Day ${day} — I’ve swapped the ${outdoor.length ? "outdoor plans" : "day"} for indoor spots and refreshed your packing list with rain gear. Tap Apply on each card to update your trip.`,
      actions,
    };
  }

  // 2) Move an item to a new time
  const move = m.match(/move\s+(.+?)\s+(?:on day \d\s+)?to\s+(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i);
  if (move) {
    const phrase = move[1].replace(/\bon day \d\b/i, "").trim();
    const time = to24h(move[2]);
    const item = findItem(ctx, phrase.split(" ").slice(-1)[0] ?? phrase) ?? findItem(ctx, phrase);
    if (item && time) {
      actions.push({ type: "move_item", itemId: item.id, time, label: `Move “${item.title}” to ${time}` });
      return { reply: `Done — I’ll move “${item.title}” to ${move[2].trim()}. Tap Apply to update the timeline.`, actions };
    }
    return { reply: `I couldn’t find “${phrase}” in your itinerary. Try the exact activity name, like “lunch” or “dinner”.`, actions };
  }

  // 3) Budget / dinner cap
  if (/budget|cap|limit/.test(m) && /\d/.test(m)) {
    const amount = Number((m.match(/(\d[\d,]*)/)?.[1] ?? "0").replace(/,/g, ""));
    if (amount > 0) {
      if (/dinner/.test(m)) {
        actions.push({ type: "add_destination_tip", tip: `Dinner cap: ₹${amount.toLocaleString("en-IN")} per person`, label: `Set dinner cap at ₹${amount.toLocaleString("en-IN")}` });
        return { reply: `Got it — I’ve added a ₹${amount.toLocaleString("en-IN")} dinner cap as a reminder for your trip.`, actions };
      }
      actions.push({ type: "update_budget", dailyBudget: amount, label: `Set daily budget to ₹${amount.toLocaleString("en-IN")}` });
      return { reply: `Daily budget updated to ₹${amount.toLocaleString("en-IN")}. Tap Apply to save it.`, actions };
    }
  }

  // 4) Packing list
  if (/pack|checklist|what should i bring|weather/.test(m)) {
    actions.push({ type: "generate_packing_list", label: `Generate a ${ctx.climate} packing list for ${ctx.days} days` });
    return { reply: `Here’s a packing list tuned for ${dest}’s ${ctx.climate} weather, ${ctx.days}-day length and your activities. Tap Apply to generate it.`, actions };
  }

  // 5) Safety / scam tips
  if (/safety|scam|safe|tip|emergency/.test(m)) {
    actions.push({ type: "add_destination_tip", tip: `Keep a photo of your passport and insurance in the Document Vault — ${dest} tip`, label: "Add safety tip: document backup" });
    actions.push({ type: "add_destination_tip", tip: `Use official taxis or ride-hailing apps; avoid unsolicited “helpers” at stations and temples.`, label: "Add scam-avoidance tip" });
    return { reply: `Here are two safety tips for ${dest}. Tap Apply to pin them to your trip.`, actions };
  }

  // 6) Budget estimate (text only)
  if (/estimate|how much/.test(m)) {
    const total = ctx.dailyBudget * ctx.days;
    return { reply: `For ${ctx.days} days at ₹${ctx.dailyBudget.toLocaleString("en-IN")}/day, your budget is about ₹${total.toLocaleString("en-IN")} for two travellers, excluding flights. Food and transport usually take about 60% of it.`, actions };
  }

  // 7) Build / plan an itinerary
  if (/plan|itinerary|build|trip|day/.test(m)) {
    const day = rainDay ? Number(rainDay[1]) : 1;
    const suggestions: Extract<AiAction, { type: "add_itinerary_item" }>["item"][] = [
      { day, slot: "morning", time: "09:00", title: `Top sights walk in ${dest}`, location: `${dest} old town`, notes: "Start early for smaller crowds", cost: 0, status: "planned" },
      { day, slot: "afternoon", time: "13:00", title: `Local lunch in ${dest}`, location: `${dest} market street`, notes: "Try a local specialty", cost: 800, status: "planned" },
      { day, slot: "evening", time: "19:00", title: `Sunset viewpoint & dinner`, location: `${dest} riverside`, notes: "Book ahead on weekends", cost: 1500, status: "planned" },
    ];
    for (const item of suggestions) {
      actions.push({ type: "add_itinerary_item", item, label: `${item.title} · ${item.time}` });
    }
    return {
      reply: `Here’s a balanced Day ${day} for ${dest}: a morning walk, a local lunch, and an evening viewpoint. Tap “Add all to itinerary” to drop them into your timeline.`,
      actions,
    };
  }

  // Default: friendly guidance
  return {
    reply: `I can help you with ${dest}: build a day, move activities, change your budget, generate a packing list, or add safety tips. What would you like to do?`,
    actions,
  };
}

/* ------------------------------ Claude provider ------------------------------ */

const TOOLS = [
  {
    name: "add_itinerary_item",
    description: "Add an activity to the itinerary.",
    input_schema: {
      type: "object",
      properties: {
        label: { type: "string" },
        day: { type: "integer" },
        slot: { type: "string", enum: ["morning", "afternoon", "evening"] },
        time: { type: "string", description: "HH:MM 24h" },
        title: { type: "string" },
        location: { type: "string" },
        notes: { type: "string" },
        cost: { type: "number", description: "INR" },
      },
      required: ["label", "day", "slot", "time", "title", "location", "cost"],
    },
  },
  {
    name: "move_item",
    description: "Move an existing itinerary item to a new time.",
    input_schema: {
      type: "object",
      properties: { label: { type: "string" }, itemId: { type: "string" }, time: { type: "string" } },
      required: ["label", "itemId", "time"],
    },
  },
  {
    name: "remove_item",
    description: "Remove an itinerary item (e.g., an outdoor activity on a rainy day).",
    input_schema: {
      type: "object",
      properties: { label: { type: "string" }, itemId: { type: "string" } },
      required: ["label", "itemId"],
    },
  },
  {
    name: "update_budget",
    description: "Set the daily budget in INR.",
    input_schema: {
      type: "object",
      properties: { label: { type: "string" }, dailyBudget: { type: "number" } },
      required: ["label", "dailyBudget"],
    },
  },
  {
    name: "generate_packing_list",
    description: "Regenerate the weather- and activity-aware packing list.",
    input_schema: {
      type: "object",
      properties: { label: { type: "string" } },
      required: ["label"],
    },
  },
  {
    name: "add_destination_tip",
    description: "Pin a destination tip (safety, etiquette, local customs).",
    input_schema: {
      type: "object",
      properties: { label: { type: "string" }, tip: { type: "string" } },
      required: ["label", "tip"],
    },
  },
];

async function planWithClaude(message: string, ctx: PlannerContext): Promise<PlanResult> {
  const model = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-5-5";
  const system = [
    "You are the AI Travel Companion inside a travel tracking app.",
    "Reply briefly and warmly. When the user asks to change the trip, call the matching tool(s) instead of only describing changes.",
    "Use only item ids listed in the context for move_item and remove_item. Times are 24h HH:MM. Costs are INR.",
    `Trip context: ${JSON.stringify(ctx)}`,
  ].join("\n");

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": process.env.ANTHROPIC_API_KEY as string,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model,
      max_tokens: 1024,
      system,
      tools: TOOLS,
      messages: [{ role: "user", content: message }],
    }),
  });
  if (!res.ok) throw new Error(`Anthropic ${res.status}`);

  const data = (await res.json()) as {
    content: ({ type: "text"; text: string } | { type: "tool_use"; name: string; input: Record<string, unknown> })[];
  };

  let reply = "";
  const actions: AiAction[] = [];
  for (const block of data.content) {
    if (block.type === "text") reply += block.text;
    if (block.type === "tool_use") {
      const i = block.input as Record<string, unknown>;
      const label = String(i.label ?? block.name);
      switch (block.name) {
        case "add_itinerary_item":
          actions.push({
            type: "add_itinerary_item",
            label,
            item: {
              day: Number(i.day),
              slot: i.slot as "morning" | "afternoon" | "evening",
              time: String(i.time),
              title: String(i.title),
              location: String(i.location ?? ""),
              notes: String(i.notes ?? ""),
              cost: Number(i.cost ?? 0),
              status: "planned",
            },
          } as AiAction);
          break;
        case "move_item":
          actions.push({ type: "move_item", itemId: String(i.itemId), time: String(i.time), label });
          break;
        case "remove_item":
          actions.push({ type: "remove_item", itemId: String(i.itemId), label });
          break;
        case "update_budget":
          actions.push({ type: "update_budget", dailyBudget: Number(i.dailyBudget), label });
          break;
        case "generate_packing_list":
          actions.push({ type: "generate_packing_list", label });
          break;
        case "add_destination_tip":
          actions.push({ type: "add_destination_tip", tip: String(i.tip), label });
          break;
      }
    }
  }
  return { reply: reply.trim() || "Here are some changes for your trip.", actions };
}
