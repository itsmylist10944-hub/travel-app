import type { Bag, Climate, PackCategory, PackItem } from "@/types/travel";

interface Template {
  name: string;
  category: PackCategory;
  bag: Bag;
  when?: (ctx: Ctx) => boolean;
}

interface Ctx {
  climate: Climate;
  days: number;
  activities: string[];
}

const has = (ctx: Ctx, a: string) =>
  ctx.activities.some((x) => x.toLowerCase().includes(a));

const BASE: Template[] = [
  { name: "Passport / ID", category: "Documents", bag: "Personal Item" },
  { name: "Travel insurance card", category: "Documents", bag: "Personal Item" },
  { name: "Cards & cash", category: "Documents", bag: "Personal Item" },
  { name: "Phone + charger", category: "Electronics", bag: "Carry-on" },
  { name: "Power bank", category: "Electronics", bag: "Carry-on" },
  { name: "Toothbrush & toothpaste", category: "Toiletries", bag: "Carry-on" },
  { name: "Deodorant", category: "Toiletries", bag: "Carry-on" },
  { name: "Basic medicines", category: "Health", bag: "Personal Item" },
  { name: "Reusable water bottle", category: "Misc", bag: "Daypack" },
  { name: "Comfortable walking shoes", category: "Clothing", bag: "Daypack" },
];

const CLIMATE: Template[] = [
  { name: "Sunscreen SPF 50", category: "Toiletries", bag: "Carry-on", when: (c) => c.climate === "tropical" || c.climate === "desert" },
  { name: "Sunglasses & cap", category: "Clothing", bag: "Daypack", when: (c) => c.climate === "tropical" || c.climate === "desert" },
  { name: "Light breathable clothes", category: "Clothing", bag: "Checked Luggage", when: (c) => c.climate === "tropical" || c.climate === "desert" },
  { name: "Thermal innerwear", category: "Clothing", bag: "Checked Luggage", when: (c) => c.climate === "cold" },
  { name: "Warm down jacket", category: "Clothing", bag: "Checked Luggage", when: (c) => c.climate === "cold" },
  { name: "Gloves & beanie", category: "Clothing", bag: "Daypack", when: (c) => c.climate === "cold" },
  { name: "Compact umbrella", category: "Misc", bag: "Daypack", when: (c) => c.climate === "rainy" },
  { name: "Waterproof rain jacket", category: "Clothing", bag: "Daypack", when: (c) => c.climate === "rainy" },
  { name: "Quick-dry towel", category: "Misc", bag: "Checked Luggage", when: (c) => c.climate === "rainy" },
];

const ACTIVITY: Template[] = [
  { name: "Trekking poles & grip shoes", category: "Clothing", bag: "Checked Luggage", when: (c) => has(c, "trek") },
  { name: "First-aid kit", category: "Health", bag: "Daypack", when: (c) => has(c, "trek") || has(c, "beach") },
  { name: "Swimwear & flip-flops", category: "Clothing", bag: "Checked Luggage", when: (c) => has(c, "beach") },
  { name: "Snorkel mask (optional)", category: "Misc", bag: "Checked Luggage", when: (c) => has(c, "beach") },
  { name: "Laptop + charger", category: "Electronics", bag: "Carry-on", when: (c) => has(c, "business") || has(c, "work") },
  { name: "Business attire", category: "Clothing", bag: "Checked Luggage", when: (c) => has(c, "business") },
  { name: "Camera + spare battery", category: "Electronics", bag: "Daypack", when: (c) => has(c, "photo") },
];

/** Generates a weather- and activity-aware packing list. */
export function generatePackingList(ctx: Ctx, idPrefix = "gen"): PackItem[] {
  const pool = [...BASE, ...CLIMATE, ...ACTIVITY].filter((t) => !t.when || t.when(ctx));
  // Scale clothing quantity with trip length.
  const extra: Template[] =
    ctx.days > 4
      ? [{ name: `Extra clothes (${ctx.days} days)`, category: "Clothing", bag: "Checked Luggage" }]
      : [];
  return [...pool, ...extra].map((t, i) => ({
    id: `${idPrefix}-${i}`,
    name: t.name,
    category: t.category,
    bag: t.bag,
    packed: false,
  }));
}
