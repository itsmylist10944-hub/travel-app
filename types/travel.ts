export type ItemStatus = "booked" | "planned" | "completed";
export type Slot = "morning" | "afternoon" | "evening";

export interface ItineraryItem {
  id: string;
  day: number; // 1-based day of trip
  slot: Slot;
  time: string; // "HH:MM" 24h
  title: string;
  location: string;
  notes: string;
  cost: number; // in home currency (INR)
  status: ItemStatus;
}

export type PackCategory =
  | "Clothing"
  | "Toiletries"
  | "Electronics"
  | "Documents"
  | "Health"
  | "Misc";

export type Bag = "Carry-on" | "Checked Luggage" | "Daypack" | "Personal Item";

export interface PackItem {
  id: string;
  name: string;
  category: PackCategory;
  bag: Bag;
  packed: boolean;
}

export type ExpenseCategory =
  | "Food"
  | "Stay"
  | "Transport"
  | "Activities"
  | "Shopping"
  | "Misc";

export interface Expense {
  id: string;
  title: string;
  amount: number; // in `currency`
  currency: string; // ISO code, e.g. "JPY"
  category: ExpenseCategory;
  paidBy: string;
  splitWith: string[]; // names sharing the cost, includes payer
  day: number;
}

export type DocType = "boarding" | "hotel" | "id" | "insurance" | "other";

export interface TravelDoc {
  id: string;
  type: DocType;
  title: string;
  detail: string;
  offlineReady: boolean;
}

export type Climate = "tropical" | "cold" | "temperate" | "rainy" | "desert";

export interface CheatSheet {
  currency: string;
  voltage: string;
  plug: string;
  tipping: string;
  tapWater: string;
  phrases: { en: string; local: string; romanized: string }[];
}

export interface Emergency {
  police: string;
  ambulance: string;
  fire: string;
  touristHelpline: string;
  embassy: string;
  medicalNotes: string;
  hotelAddress: string;
}

export interface Trip {
  id: string;
  destination: string;
  country: string;
  timezone: string; // IANA, destination
  homeTimezone: string; // IANA, home
  startDate: string; // YYYY-MM-DD
  days: number;
  travelers: number;
  dailyBudget: number; // INR
  climate: Climate;
  activities: string[];
  items: ItineraryItem[];
  packing: PackItem[];
  expenses: Expense[];
  documents: TravelDoc[];
  tips: string[];
  cheatSheet: CheatSheet;
  emergency: Emergency;
  travelerNames: string[];
}

// Every action carries a human-readable `label` shown on its Apply card.
export type AiAction = (
  | { type: "add_itinerary_item"; item: Omit<ItineraryItem, "id"> }
  | { type: "move_item"; itemId: string; time: string }
  | { type: "remove_item"; itemId: string }
  | { type: "update_budget"; dailyBudget: number }
  | { type: "generate_packing_list" }
  | { type: "add_destination_tip"; tip: string }
) & { label: string };

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  actions?: AiAction[];
  applied?: boolean;
}
