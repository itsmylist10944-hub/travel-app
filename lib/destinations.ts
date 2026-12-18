import type { CheatSheet, Climate, Emergency, ItineraryItem, Slot } from "@/types/travel";

// Offline destination knowledge used by the built-in planner. Facts only:
// real places, public emergency numbers and local customs. Ticket prices are
// intentionally omitted (they change) — items are created with cost 0.

export type Tag = "nature" | "culture" | "food" | "cafe" | "adventure" | "shopping" | "nightlife" | "beach" | "indoor" | "views";

interface Spot {
  t: string; // title
  a: string; // area
  s: Slot; // best time of day
  g: Tag[];
  n?: string; // note
}

interface Country {
  name: string;
  currency: string;
  emergency: Emergency;
  sheet: Omit<CheatSheet, "phrases" | "currency"> & { currencyNote: string };
  phrases: CheatSheet["phrases"];
  /** Per-person per-day INR estimates (excl. flights): budget / mid / luxury. */
  tiers: [number, number, number];
}

export interface Destination {
  key: string;
  name: string;
  region: string;
  aliases: string[];
  country: keyof typeof COUNTRIES;
  timezone: string;
  climate: Climate;
  climateByMonth?: Partial<Record<number, Climate>>; // 1-12
  phrases?: CheatSheet["phrases"];
  tips: string[];
  spots: Spot[];
}

const HINDI: CheatSheet["phrases"] = [
  { en: "Hello", local: "नमस्ते", romanized: "Namaste" },
  { en: "Thank you", local: "धन्यवाद", romanized: "Dhanyavaad" },
  { en: "How much is this?", local: "यह कितने का है?", romanized: "Yeh kitne ka hai?" },
  { en: "Please help", local: "मदद कीजिए", romanized: "Madad kijiye" },
];

const IN_EMERGENCY: Emergency = {
  police: "112",
  ambulance: "108",
  fire: "101",
  touristHelpline: "1800-11-1363 (Incredible India, 24x7)",
  embassy: "Domestic trip — no embassy needed",
};

export const COUNTRIES = {
  india: {
    name: "India",
    currency: "INR",
    emergency: IN_EMERGENCY,
    sheet: {
      currencyNote: "Indian Rupee (₹). UPI works almost everywhere; keep some cash for small shops.",
      voltage: "230 V, 50 Hz",
      plug: "Type C, D and M",
      tipping: "Not mandatory. Around 10% in restaurants if no service charge is added.",
      tapWater: "Avoid tap water. Drink bottled or filtered water.",
    },
    phrases: HINDI,
    tiers: [2500, 5000, 12000],
  },
  japan: {
    name: "Japan",
    currency: "JPY",
    emergency: {
      police: "110",
      ambulance: "119",
      fire: "119",
      touristHelpline: "+81 50-3816-2787 (Japan Visitor Hotline, 24x7)",
      embassy: "Embassy of India, Tokyo — contacts at mea.gov.in",
    },
    sheet: {
      currencyNote: "Japanese Yen (¥). Cards are common in cities; many shrines and small eateries are cash-only.",
      voltage: "100 V (50 Hz east, 60 Hz west)",
      plug: "Type A and B",
      tipping: "No tipping. It can confuse staff.",
      tapWater: "Tap water is safe to drink.",
    },
    phrases: [
      { en: "Hello", local: "こんにちは", romanized: "Konnichiwa" },
      { en: "Thank you", local: "ありがとうございます", romanized: "Arigatou gozaimasu" },
      { en: "Excuse me", local: "すみません", romanized: "Sumimasen" },
      { en: "How much?", local: "いくらですか？", romanized: "Ikura desu ka?" },
    ],
    tiers: [8000, 15000, 35000],
  },
  thailand: {
    name: "Thailand",
    currency: "THB",
    emergency: {
      police: "191",
      ambulance: "1669",
      fire: "199",
      touristHelpline: "1155 (Tourist Police, English)",
      embassy: "Embassy of India, Bangkok — contacts at mea.gov.in",
    },
    sheet: {
      currencyNote: "Thai Baht (฿). Carry cash for street food and markets.",
      voltage: "220 V, 50 Hz",
      plug: "Type A, B, C and O",
      tipping: "Not expected. Rounding up or leaving small change is appreciated.",
      tapWater: "Don’t drink tap water. Bottled water is cheap everywhere.",
    },
    phrases: [
      { en: "Hello", local: "สวัสดี", romanized: "Sawasdee (krub/ka)" },
      { en: "Thank you", local: "ขอบคุณ", romanized: "Khop khun (krub/ka)" },
      { en: "How much?", local: "เท่าไหร่", romanized: "Tao rai?" },
      { en: "No problem", local: "ไม่เป็นไร", romanized: "Mai pen rai" },
    ],
    tiers: [4000, 8000, 20000],
  },
  indonesia: {
    name: "Indonesia",
    currency: "IDR",
    emergency: {
      police: "110",
      ambulance: "118",
      fire: "113",
      touristHelpline: "112 (general emergency)",
      embassy: "Consulate General of India, Bali — contacts at mea.gov.in",
    },
    sheet: {
      currencyNote: "Indonesian Rupiah (Rp). Use authorised money changers only.",
      voltage: "230 V, 50 Hz",
      plug: "Type C and F",
      tipping: "Appreciated, 5–10% if service isn’t included.",
      tapWater: "Don’t drink tap water.",
    },
    phrases: [
      { en: "Hello / Good morning", local: "Selamat pagi", romanized: "Selamat pagi" },
      { en: "Thank you", local: "Terima kasih", romanized: "Terima kasih" },
      { en: "How much?", local: "Berapa harganya?", romanized: "Berapa harganya?" },
      { en: "Help!", local: "Tolong!", romanized: "Tolong!" },
    ],
    tiers: [4000, 8000, 20000],
  },
  uae: {
    name: "UAE",
    currency: "AED",
    emergency: {
      police: "999",
      ambulance: "998",
      fire: "997",
      touristHelpline: "901 (Dubai Police, non-emergency)",
      embassy: "Consulate General of India, Dubai — contacts at mea.gov.in",
    },
    sheet: {
      currencyNote: "UAE Dirham (AED). Cards are accepted almost everywhere.",
      voltage: "230 V, 50 Hz",
      plug: "Type G",
      tipping: "10–15% in restaurants if service isn’t included.",
      tapWater: "Treated and safe, but most people drink bottled water.",
    },
    phrases: [
      { en: "Hello", local: "مرحبا", romanized: "Marhaba" },
      { en: "Thank you", local: "شكرا", romanized: "Shukran" },
      { en: "How much?", local: "بكم؟", romanized: "Bikam?" },
    ],
    tiers: [8000, 15000, 35000],
  },
  france: {
    name: "France",
    currency: "EUR",
    emergency: {
      police: "17",
      ambulance: "15",
      fire: "18",
      touristHelpline: "112 (EU emergency, English)",
      embassy: "Embassy of India, Paris — contacts at mea.gov.in",
    },
    sheet: {
      currencyNote: "Euro (€). Contactless cards work almost everywhere.",
      voltage: "230 V, 50 Hz",
      plug: "Type C and E",
      tipping: "Service is included. Round up or leave a euro or two for good service.",
      tapWater: "Tap water is safe. Ask for “une carafe d’eau”.",
    },
    phrases: [
      { en: "Hello", local: "Bonjour", romanized: "Bonjour" },
      { en: "Thank you", local: "Merci", romanized: "Merci" },
      { en: "How much is it?", local: "C’est combien ?", romanized: "C’est combien ?" },
      { en: "Excuse me", local: "Excusez-moi", romanized: "Excusez-moi" },
    ],
    tiers: [8000, 15000, 35000],
  },
  singapore: {
    name: "Singapore",
    currency: "SGD",
    emergency: {
      police: "999",
      ambulance: "995",
      fire: "995",
      touristHelpline: "1800 736 2000 (Singapore Tourism Board)",
      embassy: "High Commission of India, Singapore — contacts at mea.gov.in",
    },
    sheet: {
      currencyNote: "Singapore Dollar (S$). Cards and contactless are everywhere.",
      voltage: "230 V, 50 Hz",
      plug: "Type G",
      tipping: "Not expected. A 10% service charge is usually on the bill.",
      tapWater: "Tap water is safe to drink.",
    },
    phrases: [],
    tiers: [8000, 15000, 35000],
  },
  uk: {
    name: "United Kingdom",
    currency: "GBP",
    emergency: {
      police: "999",
      ambulance: "999",
      fire: "999",
      touristHelpline: "101 (Police, non-emergency)",
      embassy: "High Commission of India, London — contacts at mea.gov.in",
    },
    sheet: {
      currencyNote: "Pound Sterling (£). Contactless works on all London transport.",
      voltage: "230 V, 50 Hz",
      plug: "Type G",
      tipping: "10–12.5% in restaurants if service isn’t included.",
      tapWater: "Tap water is safe to drink.",
    },
    phrases: [],
    tiers: [9000, 17000, 40000],
  },
} satisfies Record<string, Country>;

const sp = (t: string, a: string, s: Slot, g: Tag[], n?: string): Spot => ({ t, a, s, g, n });

export const DESTINATIONS: Destination[] = [
  {
    key: "coorg", name: "Coorg", region: "Karnataka", aliases: ["coorg", "kodagu", "madikeri"], country: "india",
    timezone: "Asia/Kolkata", climate: "temperate", climateByMonth: { 6: "rainy", 7: "rainy", 8: "rainy", 9: "rainy" },
    phrases: [
      { en: "Hello", local: "ನಮಸ್ಕಾರ", romanized: "Namaskara" },
      { en: "Thank you", local: "ಧನ್ಯವಾದಗಳು", romanized: "Dhanyavaadagalu" },
      { en: "How much?", local: "ಎಷ್ಟು?", romanized: "Eshtu?" },
    ],
    tips: ["Roads to viewpoints get misty — drive slow after 5 PM.", "Leeches are common in monsoon; carry salt and wear socks on trails."],
    spots: [
      sp("Abbey Falls", "Madikeri", "morning", ["nature", "views"], "Short walk through coffee estates"),
      sp("Coffee plantation walk & tasting", "Around Madikeri", "morning", ["nature", "cafe", "food"]),
      sp("Raja’s Seat at sunset", "Madikeri", "evening", ["views", "nature"]),
      sp("Dubare Elephant Camp", "Kushalnagar", "morning", ["nature", "adventure"], "Go early for the bathing session"),
      sp("Namdroling Monastery (Golden Temple)", "Bylakuppe", "afternoon", ["culture", "indoor"]),
      sp("Mandalpatti viewpoint jeep ride", "Near Madikeri", "morning", ["adventure", "views", "nature"]),
      sp("Madikeri Fort & museum", "Madikeri", "afternoon", ["culture", "indoor"]),
      sp("Talakaveri, source of the Kaveri", "Bhagamandala", "morning", ["culture", "nature", "views"]),
      sp("Iruppu Falls", "South Kodagu", "afternoon", ["nature"]),
      sp("Kodava dinner: pandi curry & kadambuttu", "Madikeri", "evening", ["food"]),
      sp("Café hopping in Madikeri town", "Madikeri", "afternoon", ["cafe", "food", "indoor"]),
      sp("Nisargadhama bamboo island", "Kushalnagar", "afternoon", ["nature"]),
    ],
  },
  {
    key: "manali", name: "Manali", region: "Himachal Pradesh", aliases: ["manali"], country: "india",
    timezone: "Asia/Kolkata", climate: "cold", climateByMonth: { 4: "temperate", 5: "temperate", 6: "temperate", 7: "rainy", 8: "rainy", 9: "temperate" },
    tips: ["Rohtang Pass needs an online permit and is closed in winter.", "Atal Tunnel can close after heavy snow — check before you drive."],
    spots: [
      sp("Hadimba Devi Temple", "Dhungri", "morning", ["culture", "nature"]),
      sp("Old Manali café trail", "Old Manali", "afternoon", ["cafe", "food"]),
      sp("Solang Valley", "Solang", "morning", ["adventure", "nature", "views"], "Paragliding and ropeway in season"),
      sp("Jogini Falls trek", "Vashisht", "morning", ["nature", "adventure"]),
      sp("Vashisht hot springs", "Vashisht", "afternoon", ["culture"]),
      sp("Mall Road evening walk", "Manali", "evening", ["shopping", "food"]),
      sp("Atal Tunnel to Sissu", "Lahaul", "morning", ["views", "adventure"]),
      sp("Naggar Castle", "Naggar", "afternoon", ["culture", "indoor", "views"]),
      sp("Himachali dinner: siddu & trout", "Manali", "evening", ["food"]),
      sp("Manu Temple & riverside walk", "Old Manali", "afternoon", ["culture", "nature"]),
    ],
  },
  {
    key: "goa", name: "Goa", region: "India", aliases: ["goa", "panaji", "panjim"], country: "india",
    timezone: "Asia/Kolkata", climate: "tropical", climateByMonth: { 6: "rainy", 7: "rainy", 8: "rainy", 9: "rainy" },
    phrases: [
      { en: "Thank you", local: "देव बरें करूं", romanized: "Dev borem korum (Konkani)" },
      ...HINDI.slice(0, 1),
    ],
    tips: ["Rent scooters only with a valid licence and helmet — checks are frequent.", "Beach shacks mostly close in monsoon (June–September)."],
    spots: [
      sp("Fort Aguada & lighthouse", "Candolim", "morning", ["culture", "views"]),
      sp("Fontainhas Latin Quarter walk", "Panaji", "morning", ["culture", "cafe"]),
      sp("Basilica of Bom Jesus", "Old Goa", "afternoon", ["culture", "indoor"]),
      sp("Anjuna beach & flea market", "Anjuna", "afternoon", ["beach", "shopping"], "Market runs on Wednesdays"),
      sp("Sunset at Chapora Fort", "Vagator", "evening", ["views", "culture"]),
      sp("Goan dinner: xacuti & bebinca", "North Goa", "evening", ["food"]),
      sp("Palolem beach", "South Goa", "morning", ["beach", "nature"]),
      sp("Dudhsagar Falls", "Mollem", "morning", ["nature", "adventure"], "Jeep safari; seasonal access"),
      sp("Baga & Calangute nightlife", "North Goa", "evening", ["nightlife", "beach"]),
      sp("Spice plantation tour", "Ponda", "afternoon", ["nature", "food"]),
    ],
  },
  {
    key: "jaipur", name: "Jaipur", region: "Rajasthan", aliases: ["jaipur"], country: "india",
    timezone: "Asia/Kolkata", climate: "desert", climateByMonth: { 7: "rainy", 8: "rainy" },
    tips: ["A composite ticket covers Amber Fort, Hawa Mahal, Jantar Mantar and more.", "Bargain in bazaars — start around half the quoted price."],
    spots: [
      sp("Amber Fort", "Amer", "morning", ["culture", "views"]),
      sp("Hawa Mahal", "Old City", "morning", ["culture"]),
      sp("City Palace", "Old City", "afternoon", ["culture", "indoor"]),
      sp("Jantar Mantar", "Old City", "afternoon", ["culture"]),
      sp("Nahargarh Fort at sunset", "Aravalli hills", "evening", ["views", "culture"]),
      sp("Johari & Bapu Bazaar", "Old City", "afternoon", ["shopping"]),
      sp("Albert Hall Museum", "Ram Niwas Garden", "afternoon", ["culture", "indoor"]),
      sp("Rajasthani thali dinner", "Jaipur", "evening", ["food"]),
      sp("Patrika Gate", "Jawahar Circle", "morning", ["culture", "views"]),
      sp("Panna Meena ka Kund stepwell", "Amer", "morning", ["culture"]),
    ],
  },
  {
    key: "udaipur", name: "Udaipur", region: "Rajasthan", aliases: ["udaipur"], country: "india",
    timezone: "Asia/Kolkata", climate: "desert", climateByMonth: { 7: "rainy", 8: "rainy" },
    tips: ["Book a lakeside rooftop for dinner a day ahead in peak season."],
    spots: [
      sp("City Palace", "Lake Pichola", "morning", ["culture", "indoor"]),
      sp("Lake Pichola boat ride", "Lake Pichola", "afternoon", ["views", "nature"]),
      sp("Jagdish Temple", "Old City", "morning", ["culture"]),
      sp("Bagore Ki Haveli dance show", "Gangaur Ghat", "evening", ["culture", "indoor"]),
      sp("Sajjangarh (Monsoon Palace) sunset", "Sajjangarh", "evening", ["views"]),
      sp("Saheliyon ki Bari gardens", "Fateh Sagar", "afternoon", ["nature", "culture"]),
      sp("Fateh Sagar Lake promenade", "Fateh Sagar", "evening", ["views", "food"]),
      sp("Rooftop dinner by the lake", "Lal Ghat", "evening", ["food", "views"]),
    ],
  },
  {
    key: "rishikesh", name: "Rishikesh", region: "Uttarakhand", aliases: ["rishikesh"], country: "india",
    timezone: "Asia/Kolkata", climate: "temperate", climateByMonth: { 7: "rainy", 8: "rainy", 12: "cold", 1: "cold" },
    tips: ["Rafting usually pauses in peak monsoon (July–August).", "Rishikesh is a vegetarian, alcohol-free town."],
    spots: [
      sp("Ganga Aarti at Triveni Ghat", "Triveni Ghat", "evening", ["culture"]),
      sp("White-water rafting from Shivpuri", "Shivpuri", "morning", ["adventure", "nature"]),
      sp("Beatles Ashram", "Swarg Ashram", "afternoon", ["culture"]),
      sp("Lakshman Jhula & Tapovan cafés", "Tapovan", "afternoon", ["cafe", "food"]),
      sp("Neer Garh waterfall", "Neer", "morning", ["nature"]),
      sp("Morning yoga class", "Tapovan", "morning", ["culture", "indoor"]),
      sp("Parmarth Niketan aarti", "Swarg Ashram", "evening", ["culture"]),
    ],
  },
  {
    key: "munnar", name: "Munnar", region: "Kerala", aliases: ["munnar"], country: "india",
    timezone: "Asia/Kolkata", climate: "temperate", climateByMonth: { 6: "rainy", 7: "rainy", 8: "rainy", 9: "rainy" },
    phrases: [
      { en: "Hello", local: "നമസ്കാരം", romanized: "Namaskaram" },
      { en: "Thank you", local: "നന്ദി", romanized: "Nanni" },
      { en: "How much?", local: "എത്രയാണ്?", romanized: "Ethrayaanu?" },
    ],
    tips: ["Eravikulam National Park closes for the Nilgiri tahr calving season (roughly Feb–Mar)."],
    spots: [
      sp("Eravikulam National Park", "Rajamalai", "morning", ["nature", "views"]),
      sp("Tata Tea Museum", "Nallathanni", "afternoon", ["culture", "indoor"]),
      sp("Mattupetty Dam & Echo Point", "Mattupetty", "afternoon", ["nature", "views"]),
      sp("Top Station viewpoint", "Top Station", "morning", ["views", "nature"]),
      sp("Attukal waterfalls walk", "Attukal", "morning", ["nature"]),
      sp("Kolukkumalai sunrise jeep", "Kolukkumalai", "morning", ["adventure", "views"]),
      sp("Kerala dinner: appam & stew", "Munnar town", "evening", ["food"]),
      sp("Kathakali performance", "Munnar town", "evening", ["culture", "indoor"]),
    ],
  },
  {
    key: "leh", name: "Leh", region: "Ladakh", aliases: ["leh", "ladakh"], country: "india",
    timezone: "Asia/Kolkata", climate: "cold",
    phrases: [{ en: "Hello / Thank you", local: "ཇུ་ལེ", romanized: "Julley" }, ...HINDI.slice(1)],
    tips: ["Rest the first 24–48 hours to acclimatise to the altitude.", "Inner Line Permits are needed for Nubra and Pangong."],
    spots: [
      sp("Rest & acclimatise, Leh market stroll", "Leh", "afternoon", ["shopping", "culture"]),
      sp("Shanti Stupa at sunset", "Changspa", "evening", ["views", "culture"]),
      sp("Leh Palace", "Leh", "morning", ["culture", "views"]),
      sp("Thiksey Monastery morning prayers", "Thiksey", "morning", ["culture"]),
      sp("Hemis Monastery", "Hemis", "afternoon", ["culture", "indoor"]),
      sp("Magnetic Hill & Sangam viewpoint", "Leh–Kargil road", "afternoon", ["views", "adventure"]),
      sp("Khardung La pass drive", "Khardung La", "morning", ["adventure", "views"]),
      sp("Pangong Tso day trip", "Pangong", "morning", ["nature", "views", "adventure"], "Long drive — start at dawn"),
    ],
  },
  {
    key: "kyoto", name: "Kyoto", region: "Japan", aliases: ["kyoto"], country: "japan",
    timezone: "Asia/Tokyo", climate: "temperate", climateByMonth: { 12: "cold", 1: "cold", 2: "cold", 6: "rainy", 7: "tropical", 8: "tropical" },
    tips: ["Temples often close by 17:00 — start early.", "Gion’s private lanes ban photography; respect the signs."],
    spots: [
      sp("Fushimi Inari Taisha torii trail", "Fushimi", "morning", ["culture", "nature"], "Quiet before 8 AM"),
      sp("Kinkaku-ji (Golden Pavilion)", "Kita", "morning", ["culture", "views"]),
      sp("Arashiyama Bamboo Grove & Tenryu-ji", "Arashiyama", "morning", ["nature", "culture"]),
      sp("Kiyomizu-dera", "Higashiyama", "afternoon", ["culture", "views"]),
      sp("Nishiki Market tasting walk", "Nakagyo", "afternoon", ["food", "shopping", "indoor"]),
      sp("Philosopher’s Path & Ginkaku-ji", "Sakyo", "afternoon", ["nature", "culture"]),
      sp("Gion evening walk", "Gion", "evening", ["culture"]),
      sp("Pontocho alley dinner", "Pontocho", "evening", ["food", "nightlife"]),
      sp("Kyoto National Museum", "Higashiyama", "afternoon", ["culture", "indoor"]),
      sp("Kissaten coffee in Kiyamachi", "Kiyamachi", "afternoon", ["cafe", "indoor"]),
    ],
  },
  {
    key: "tokyo", name: "Tokyo", region: "Japan", aliases: ["tokyo"], country: "japan",
    timezone: "Asia/Tokyo", climate: "temperate", climateByMonth: { 12: "cold", 1: "cold", 2: "cold", 6: "rainy", 7: "tropical", 8: "tropical" },
    tips: ["Get a Suica or Pasmo card for trains, buses and konbini.", "Rush hour trains (8–9 AM) are packed — travel after 10."],
    spots: [
      sp("Senso-ji & Nakamise street", "Asakusa", "morning", ["culture", "shopping"]),
      sp("Meiji Jingu shrine", "Harajuku", "morning", ["culture", "nature"]),
      sp("Tsukiji Outer Market breakfast", "Tsukiji", "morning", ["food"]),
      sp("teamLab Planets", "Toyosu", "afternoon", ["indoor", "culture"]),
      sp("Shinjuku Gyoen garden", "Shinjuku", "afternoon", ["nature"]),
      sp("Akihabara electronics & anime", "Akihabara", "afternoon", ["shopping", "indoor"]),
      sp("Shibuya Crossing & Shibuya Sky", "Shibuya", "evening", ["views", "nightlife"]),
      sp("Omoide Yokocho yakitori", "Shinjuku", "evening", ["food", "nightlife"]),
    ],
  },
  {
    key: "bangkok", name: "Bangkok", region: "Thailand", aliases: ["bangkok"], country: "thailand",
    timezone: "Asia/Bangkok", climate: "tropical", climateByMonth: { 6: "rainy", 7: "rainy", 8: "rainy", 9: "rainy", 10: "rainy" },
    tips: ["Cover shoulders and knees for the Grand Palace.", "Use the BTS/MRT to beat traffic; Grab for taxis."],
    spots: [
      sp("Grand Palace & Wat Phra Kaew", "Rattanakosin", "morning", ["culture"]),
      sp("Wat Pho reclining Buddha", "Rattanakosin", "morning", ["culture"]),
      sp("Wat Arun at golden hour", "Thonburi", "evening", ["culture", "views"]),
      sp("Chao Phraya river boat", "Riverside", "afternoon", ["views"]),
      sp("Yaowarat (Chinatown) street food", "Chinatown", "evening", ["food", "nightlife"]),
      sp("Chatuchak Weekend Market", "Chatuchak", "morning", ["shopping", "food"], "Saturdays & Sundays"),
      sp("Jim Thompson House", "Pathum Wan", "afternoon", ["culture", "indoor"]),
      sp("ICONSIAM", "Riverside", "afternoon", ["shopping", "indoor"]),
      sp("Lumphini Park", "Pathum Wan", "morning", ["nature"]),
    ],
  },
  {
    key: "phuket", name: "Phuket", region: "Thailand", aliases: ["phuket"], country: "thailand",
    timezone: "Asia/Bangkok", climate: "tropical", climateByMonth: { 5: "rainy", 6: "rainy", 7: "rainy", 8: "rainy", 9: "rainy", 10: "rainy" },
    tips: ["Red flags on beaches mean dangerous currents — don’t swim."],
    spots: [
      sp("Phi Phi islands boat day", "Andaman Sea", "morning", ["beach", "adventure", "nature"]),
      sp("Big Buddha viewpoint", "Chalong", "morning", ["culture", "views"]),
      sp("Phuket Old Town walk", "Phuket Town", "afternoon", ["culture", "cafe"]),
      sp("Kata & Karon beaches", "West coast", "afternoon", ["beach"]),
      sp("Promthep Cape sunset", "Rawai", "evening", ["views"]),
      sp("Bangla Road", "Patong", "evening", ["nightlife"]),
      sp("Phang Nga Bay kayaking", "Phang Nga", "morning", ["adventure", "nature"]),
    ],
  },
  {
    key: "bali", name: "Bali", region: "Indonesia", aliases: ["bali", "ubud", "seminyak"], country: "indonesia",
    timezone: "Asia/Makassar", climate: "tropical", climateByMonth: { 12: "rainy", 1: "rainy", 2: "rainy", 3: "rainy" },
    tips: ["Wear a sarong at temples (often lent at the entrance).", "Bali charges a tourist levy on arrival — pay online before you fly."],
    spots: [
      sp("Tegallalang rice terraces", "Ubud", "morning", ["nature", "views"]),
      sp("Ubud Monkey Forest", "Ubud", "afternoon", ["nature"]),
      sp("Tirta Empul water temple", "Tampaksiring", "morning", ["culture"]),
      sp("Uluwatu Temple & Kecak dance", "Uluwatu", "evening", ["culture", "views"]),
      sp("Tanah Lot at sunset", "Tabanan", "evening", ["culture", "views"]),
      sp("Mount Batur sunrise trek", "Kintamani", "morning", ["adventure", "nature"], "Starts around 4 AM"),
      sp("Seminyak beach clubs", "Seminyak", "afternoon", ["beach", "nightlife"]),
      sp("Ubud café & warung trail", "Ubud", "afternoon", ["cafe", "food"]),
      sp("Balinese cooking class", "Ubud", "morning", ["food", "indoor"]),
    ],
  },
  {
    key: "dubai", name: "Dubai", region: "UAE", aliases: ["dubai"], country: "uae",
    timezone: "Asia/Dubai", climate: "desert",
    tips: ["Book Burj Khalifa ‘At the Top’ slots online for sunset.", "Dress modestly in Old Dubai and malls."],
    spots: [
      sp("Burj Khalifa — At the Top", "Downtown", "evening", ["views", "indoor"]),
      sp("Dubai Fountain show", "Downtown", "evening", ["views"]),
      sp("Al Fahidi historical district", "Bur Dubai", "morning", ["culture"]),
      sp("Abra ride across Dubai Creek", "Deira", "morning", ["culture", "views"]),
      sp("Gold & Spice Souks", "Deira", "morning", ["shopping", "culture"]),
      sp("Desert safari & dinner", "Desert", "afternoon", ["adventure"]),
      sp("Dubai Frame", "Zabeel Park", "afternoon", ["views", "indoor"]),
      sp("Museum of the Future", "Sheikh Zayed Road", "afternoon", ["indoor", "culture"]),
      sp("Jumeirah Beach & Kite Beach", "Jumeirah", "morning", ["beach"]),
    ],
  },
  {
    key: "paris", name: "Paris", region: "France", aliases: ["paris"], country: "france",
    timezone: "Europe/Paris", climate: "temperate", climateByMonth: { 12: "cold", 1: "cold", 2: "cold" },
    tips: ["Most museums close one day a week — the Louvre on Tuesdays.", "Watch for pickpockets on Metro line 1 and at the Eiffel Tower."],
    spots: [
      sp("Louvre Museum", "1st arr.", "morning", ["culture", "indoor"], "Book a timed ticket"),
      sp("Musée d’Orsay", "7th arr.", "afternoon", ["culture", "indoor"]),
      sp("Eiffel Tower", "7th arr.", "evening", ["views"]),
      sp("Montmartre & Sacré-Cœur", "18th arr.", "morning", ["culture", "views", "cafe"]),
      sp("Seine river cruise", "Seine", "evening", ["views"]),
      sp("Le Marais walk & falafel", "4th arr.", "afternoon", ["food", "shopping", "culture"]),
      sp("Notre-Dame de Paris", "Île de la Cité", "morning", ["culture"]),
      sp("Luxembourg Gardens", "6th arr.", "afternoon", ["nature"]),
      sp("Bistro dinner in Saint-Germain", "6th arr.", "evening", ["food"]),
    ],
  },
  {
    key: "singapore", name: "Singapore", region: "Singapore", aliases: ["singapore"], country: "singapore",
    timezone: "Asia/Singapore", climate: "tropical",
    tips: ["Chewing gum sales are banned and littering fines are steep."],
    spots: [
      sp("Gardens by the Bay & Cloud Forest", "Marina Bay", "morning", ["nature", "indoor"]),
      sp("Supertree light show", "Marina Bay", "evening", ["views"]),
      sp("Marina Bay Sands SkyPark", "Marina Bay", "evening", ["views"]),
      sp("Maxwell Food Centre hawker lunch", "Chinatown", "afternoon", ["food"]),
      sp("Chinatown & Buddha Tooth Relic Temple", "Chinatown", "afternoon", ["culture", "indoor"]),
      sp("Singapore Botanic Gardens", "Tanglin", "morning", ["nature"]),
      sp("Sentosa beaches", "Sentosa", "afternoon", ["beach"]),
      sp("Night Safari", "Mandai", "evening", ["nature", "adventure"]),
      sp("Lau Pa Sat satay street", "CBD", "evening", ["food"]),
    ],
  },
  {
    key: "london", name: "London", region: "United Kingdom", aliases: ["london"], country: "uk",
    timezone: "Europe/London", climate: "temperate", climateByMonth: { 12: "cold", 1: "cold", 2: "cold" },
    tips: ["Tap in with a contactless card — fares cap daily.", "Many major museums are free; book timed slots anyway."],
    spots: [
      sp("British Museum", "Bloomsbury", "morning", ["culture", "indoor"]),
      sp("Tower of London", "Tower Hill", "morning", ["culture"]),
      sp("Westminster & Big Ben walk", "Westminster", "afternoon", ["culture", "views"]),
      sp("South Bank stroll", "South Bank", "evening", ["views", "food"]),
      sp("Borough Market lunch", "Southwark", "afternoon", ["food"]),
      sp("Camden Market", "Camden", "afternoon", ["shopping", "food"]),
      sp("Hyde Park", "Westminster", "morning", ["nature"]),
      sp("West End show", "Covent Garden", "evening", ["culture", "indoor", "nightlife"]),
      sp("Natural History Museum", "South Kensington", "afternoon", ["culture", "indoor"]),
    ],
  },
];

/** Finds a known destination mentioned in free text, preferring "to X" over "from X". */
export function findDestination(text: string): Destination | null {
  const m = text.toLowerCase();
  const hits: { d: Destination; idx: number }[] = [];
  for (const d of DESTINATIONS) {
    for (const alias of d.aliases) {
      const re = new RegExp(`\\b${alias}\\b`, "i");
      const match = re.exec(m);
      if (match) hits.push({ d, idx: match.index });
    }
  }
  if (!hits.length) return null;
  const notOrigin = hits.filter(({ idx }) => !/from\s+$/.test(m.slice(Math.max(0, idx - 6), idx)));
  return (notOrigin[0] ?? hits[0]).d;
}

export function findDestinationByName(name: string): Destination | null {
  const n = name.toLowerCase();
  return DESTINATIONS.find((d) => d.name.toLowerCase() === n || d.aliases.includes(n)) ?? null;
}

export function climateFor(d: Destination, month: number): Climate {
  return d.climateByMonth?.[month] ?? d.climate;
}

const INTEREST_WORDS: [Tag, RegExp][] = [
  ["nature", /(nature|hike|hiking|waterfall|mountain|outdoor|green|wildlife|forest)/],
  ["cafe", /(cafe|café|coffee)/],
  ["food", /(food|eat|cuisine|street food|foodie)/],
  ["culture", /(temple|history|culture|heritage|museum|monument|spiritual)/],
  ["adventure", /(adventure|trek|rafting|paraglid|thrill)/],
  ["beach", /(beach|sea|island|snorkel)/],
  ["shopping", /(shop|market|bazaar)/],
  ["nightlife", /(nightlife|party|bar|club)/],
  ["views", /(sunset|sunrise|view|photo)/],
];

export function interestsFrom(text: string): Tag[] {
  const m = text.toLowerCase();
  return INTEREST_WORDS.filter(([, re]) => re.test(m)).map(([t]) => t);
}

const SLOT_TIMES: Record<Slot, string[]> = {
  morning: ["09:00", "10:30"],
  afternoon: ["14:00", "15:30"],
  evening: ["18:30", "20:00"],
};

/** Builds a day-by-day plan from real spots, favouring the traveller's interests. Never invents places. */
export function buildItinerary(d: Destination, days: number, interests: Tag[], skip: string[] = []): Omit<ItineraryItem, "id">[] {
  const score = (s: Spot) => s.g.filter((g) => interests.includes(g)).length;
  const used = new Set(skip.map((x) => x.toLowerCase()));
  const pool = (slot: Slot) =>
    d.spots
      .filter((s) => s.s === slot)
      .sort((a, b) => score(b) - score(a));
  const items: Omit<ItineraryItem, "id">[] = [];
  for (let day = 1; day <= days; day++) {
    for (const slot of ["morning", "afternoon", "evening"] as Slot[]) {
      const pick = pool(slot).find((s) => !used.has(s.t.toLowerCase()));
      if (!pick) continue;
      used.add(pick.t.toLowerCase());
      items.push({
        day,
        slot,
        time: SLOT_TIMES[slot][0],
        title: pick.t,
        location: `${pick.a}, ${d.name}`,
        notes: pick.n ?? "",
        cost: 0,
        status: "planned",
      });
    }
  }
  return items;
}

/** An indoor spot not already planned, for rainy-day swaps. */
export function indoorAlternative(d: Destination, planned: string[]): Spot | null {
  const used = new Set(planned.map((p) => p.toLowerCase()));
  return d.spots.find((s) => s.g.includes("indoor") && !used.has(s.t.toLowerCase())) ?? null;
}

export function countryOf(d: Destination): Country {
  return COUNTRIES[d.country];
}

export function cheatSheetFor(d: Destination): CheatSheet {
  const c = countryOf(d);
  return {
    currency: c.sheet.currencyNote,
    voltage: c.sheet.voltage,
    plug: c.sheet.plug,
    tipping: c.sheet.tipping,
    tapWater: c.sheet.tapWater,
    phrases: d.phrases ?? c.phrases,
  };
}

export const SUGGESTED_DESTINATIONS = ["Coorg", "Goa", "Manali", "Jaipur", "Kyoto", "Bali", "Bangkok", "Dubai"];
