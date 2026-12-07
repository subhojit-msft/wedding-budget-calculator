// All hard-coded sample data and reference rates live here so they can later
// be swapped for Supabase queries without touching the UI components.

export type Area = "Delhi" | "Gurugram" | "Noida" | "Ghaziabad" | "Faridabad";
export type FunctionId = "roka" | "haldi" | "mehendi" | "sangeet" | "wedding" | "reception";
export type VenueType = "banquet" | "farmhouse" | "hotel3" | "hotel5";
export type FoodType = "veg" | "nonveg";
export type PriceTier = "budget" | "mid" | "premium";
export type Tier = "none" | PriceTier;
export type Role = "owner" | "contributor";
export type CategoryId =
  | "venue"
  | "catering"
  | "decor"
  | "photo"
  | "attire"
  | "jewellery"
  | "invites"
  | "guests"
  | "music";
export type TierCategoryId = Exclude<CategoryId, "venue" | "catering">;
export type ExpenseFunction = FunctionId | "general";

export interface WeddingProfile {
  partner1: string;
  partner2: string;
  date: string; // YYYY-MM-DD
  area: Area;
}

export interface FunctionPlan {
  selected: boolean;
  guests: number;
  venue: VenueType;
  food: FoodType;
  cateringTier: PriceTier;
}

export interface EstimateInputs {
  functions: Record<FunctionId, FunctionPlan>;
  tiers: Record<TierCategoryId, Tier>;
}

export interface FamilyMember {
  id: string;
  name: string;
  relation: string;
  role: Role;
}

export interface Expense {
  id: string;
  category: CategoryId;
  functionId: ExpenseFunction;
  vendor: string;
  description: string;
  agreed: number;
  paid: number;
  paymentDate: string; // YYYY-MM-DD
  paidBy: string; // FamilyMember id
  notes: string;
}

export interface BenchmarkSegment {
  id: "standard" | "premium";
  venueLabel: string;
  ranges: Record<CategoryId, [number, number]>; // % of total spend
}

// ---------- Reference lists ----------

export const AREAS: Area[] = ["Delhi", "Gurugram", "Noida", "Ghaziabad", "Faridabad"];

// Relative cost of local services (venue, catering, décor, hospitality) by area.
export const AREA_MULTIPLIER: Record<Area, number> = {
  Delhi: 1,
  Gurugram: 1.1,
  Noida: 0.95,
  Ghaziabad: 0.9,
  Faridabad: 0.9,
};

export const FUNCTIONS: { id: FunctionId; name: string; weight: number }[] = [
  { id: "roka", name: "Roka", weight: 0.4 },
  { id: "haldi", name: "Haldi", weight: 0.4 },
  { id: "mehendi", name: "Mehendi", weight: 0.6 },
  { id: "sangeet", name: "Sangeet", weight: 0.8 },
  { id: "wedding", name: "Wedding", weight: 1.2 },
  { id: "reception", name: "Reception", weight: 1 },
];

export const GENERAL_FUNCTION = { id: "general" as const, name: "Overall" };

export const VENUE_TYPES: { id: VenueType; name: string; base: number; perGuest: number }[] = [
  { id: "banquet", name: "Banquet hall", base: 100000, perGuest: 150 },
  { id: "farmhouse", name: "Farmhouse", base: 250000, perGuest: 250 },
  { id: "hotel3", name: "3-star hotel", base: 150000, perGuest: 300 },
  { id: "hotel5", name: "5-star hotel", base: 400000, perGuest: 600 },
];

export const PRICE_TIERS: { id: PriceTier; name: string }[] = [
  { id: "budget", name: "Budget" },
  { id: "mid", name: "Mid" },
  { id: "premium", name: "Premium" },
];

// Per-plate catering rates (₹).
export const CATERING_RATES: Record<FoodType, Record<PriceTier, number>> = {
  veg: { budget: 900, mid: 1500, premium: 2500 },
  nonveg: { budget: 1100, mid: 1800, premium: 3000 },
};

export const CATEGORIES: { id: CategoryId; name: string; color: string }[] = [
  { id: "venue", name: "Venue", color: "#7a1f2b" },
  { id: "catering", name: "Catering", color: "#c9a227" },
  { id: "decor", name: "Décor & Flowers", color: "#d9667a" },
  { id: "photo", name: "Photography & Video", color: "#4f6d7a" },
  { id: "attire", name: "Attire & Beauty", color: "#b5651d" },
  { id: "jewellery", name: "Rings & Jewellery", color: "#e0b84f" },
  { id: "invites", name: "Invitations & Favours", color: "#8c6a9e" },
  { id: "guests", name: "Guest Management", color: "#5c8a5a" },
  { id: "music", name: "Music & Entertainment", color: "#3d3a6b" },
];

// How each tier-based category is priced.
// perFunction: rate x function weight for every selected function.
// perGuest: rate x the largest guest count.
// lumpSum: one amount for the whole wedding.
export const TIER_CATEGORIES: {
  id: TierCategoryId;
  basis: "perFunction" | "perGuest" | "lumpSum";
  hint: string;
  rates: Record<PriceTier, number>;
  localService: boolean;
}[] = [
  {
    id: "decor",
    basis: "perFunction",
    hint: "Stage, mandap, flowers and lighting for each function",
    rates: { budget: 100000, mid: 250000, premium: 500000 },
    localService: true,
  },
  {
    id: "photo",
    basis: "perFunction",
    hint: "Photographer and videographer team for each function",
    rates: { budget: 40000, mid: 80000, premium: 150000 },
    localService: false,
  },
  {
    id: "music",
    basis: "perFunction",
    hint: "DJ, dhol, band or live performers",
    rates: { budget: 30000, mid: 60000, premium: 150000 },
    localService: false,
  },
  {
    id: "attire",
    basis: "lumpSum",
    hint: "Lehenga, sherwani, family outfits, makeup and mehendi artist",
    rates: { budget: 300000, mid: 800000, premium: 1500000 },
    localService: false,
  },
  {
    id: "jewellery",
    basis: "lumpSum",
    hint: "Engagement rings and bridal jewellery",
    rates: { budget: 300000, mid: 800000, premium: 2000000 },
    localService: false,
  },
  {
    id: "invites",
    basis: "perGuest",
    hint: "Cards, e-invites, shagun boxes and return gifts",
    rates: { budget: 150, mid: 400, premium: 1000 },
    localService: false,
  },
  {
    id: "guests",
    basis: "perGuest",
    hint: "Hotel rooms, transport and hospitality desk for outstation guests",
    rates: { budget: 300, mid: 800, premium: 2000 },
    localService: true,
  },
];

// Typical share of total spend (min-max %) for similar Delhi NCR weddings.
// Sample values for the prototype.
export const BENCHMARKS: BenchmarkSegment[] = [
  {
    id: "standard",
    venueLabel: "banquet halls and 3-star hotels",
    ranges: {
      venue: [15, 25],
      catering: [30, 40],
      decor: [8, 12],
      photo: [6, 10],
      attire: [8, 14],
      jewellery: [10, 18],
      invites: [1, 3],
      guests: [2, 5],
      music: [2, 4],
    },
  },
  {
    id: "premium",
    venueLabel: "premium venues",
    ranges: {
      venue: [18, 28],
      catering: [28, 38],
      decor: [10, 15],
      photo: [8, 12],
      attire: [8, 12],
      jewellery: [6, 12],
      invites: [1, 3],
      guests: [3, 6],
      music: [2, 5],
    },
  },
];

// ---------- Sample wedding ----------

export const SAMPLE_PROFILE: WeddingProfile = {
  partner1: "Priya",
  partner2: "Rohan",
  date: "2027-02-14",
  area: "Delhi",
};

export const SAMPLE_INPUTS: EstimateInputs = {
  functions: {
    roka: { selected: true, guests: 80, venue: "banquet", food: "veg", cateringTier: "mid" },
    haldi: { selected: true, guests: 100, venue: "banquet", food: "veg", cateringTier: "budget" },
    mehendi: { selected: true, guests: 150, venue: "farmhouse", food: "veg", cateringTier: "mid" },
    sangeet: { selected: true, guests: 300, venue: "hotel3", food: "nonveg", cateringTier: "mid" },
    wedding: { selected: true, guests: 450, venue: "hotel5", food: "veg", cateringTier: "premium" },
    reception: { selected: true, guests: 400, venue: "hotel5", food: "nonveg", cateringTier: "premium" },
  },
  tiers: {
    decor: "mid",
    photo: "mid",
    music: "mid",
    attire: "premium",
    jewellery: "mid",
    invites: "mid",
    guests: "mid",
  },
};

export const SAMPLE_APPROVAL = {
  approved: true,
  approvedBy: "Sunita Sharma",
  approvedOn: "20 Oct 2026",
};

export const SAMPLE_MEMBERS: FamilyMember[] = [
  { id: "m1", name: "Sunita Sharma", relation: "Mother of the bride", role: "owner" },
  { id: "m2", name: "Rajesh Sharma", relation: "Father of the bride", role: "contributor" },
  { id: "m3", name: "Priya Sharma", relation: "Bride", role: "contributor" },
  { id: "m4", name: "Rohan Malhotra", relation: "Groom", role: "contributor" },
  { id: "m5", name: "Kavita Malhotra", relation: "Mother of the groom", role: "contributor" },
];

export const SAMPLE_EXPENSES: Expense[] = [
  {
    id: "e1",
    category: "venue",
    functionId: "wedding",
    vendor: "The Leela Ambience",
    description: "Ballroom booking for pheras and dinner",
    agreed: 650000,
    paid: 300000,
    paymentDate: "2026-10-25",
    paidBy: "m2",
    notes: "Balance due 15 days before the wedding",
  },
  {
    id: "e2",
    category: "venue",
    functionId: "reception",
    vendor: "Taj Palace",
    description: "Durbar hall for reception",
    agreed: 620000,
    paid: 200000,
    paymentDate: "2026-11-02",
    paidBy: "m4",
    notes: "",
  },
  {
    id: "e3",
    category: "venue",
    functionId: "mehendi",
    vendor: "Green Acres Farmhouse, Chattarpur",
    description: "Day booking with lawn",
    agreed: 290000,
    paid: 100000,
    paymentDate: "2026-11-05",
    paidBy: "m2",
    notes: "",
  },
  {
    id: "e4",
    category: "venue",
    functionId: "sangeet",
    vendor: "Hotel Pride Plaza",
    description: "Banquet for sangeet night",
    agreed: 240000,
    paid: 80000,
    paymentDate: "2026-11-10",
    paidBy: "m1",
    notes: "",
  },
  {
    id: "e5",
    category: "catering",
    functionId: "wedding",
    vendor: "The Leela Ambience",
    description: "Premium veg menu, 450 plates",
    agreed: 1170000,
    paid: 400000,
    paymentDate: "2026-10-25",
    paidBy: "m2",
    notes: "Includes live chaat counter",
  },
  {
    id: "e6",
    category: "catering",
    functionId: "reception",
    vendor: "Taj Palace",
    description: "Premium non-veg buffet, 400 plates",
    agreed: 1260000,
    paid: 300000,
    paymentDate: "2026-11-02",
    paidBy: "m4",
    notes: "",
  },
  {
    id: "e7",
    category: "catering",
    functionId: "sangeet",
    vendor: "Punjabi Rasoi Caterers",
    description: "Non-veg menu with bar snacks, 300 plates",
    agreed: 560000,
    paid: 150000,
    paymentDate: "2026-11-12",
    paidBy: "m1",
    notes: "",
  },
  {
    id: "e8",
    category: "catering",
    functionId: "mehendi",
    vendor: "Punjabi Rasoi Caterers",
    description: "Veg lunch and chaat, 150 plates",
    agreed: 235000,
    paid: 50000,
    paymentDate: "2026-11-12",
    paidBy: "m1",
    notes: "",
  },
  {
    id: "e9",
    category: "decor",
    functionId: "wedding",
    vendor: "Ferns N Petals Weddings",
    description: "Mandap, entrance and floral décor",
    agreed: 700000,
    paid: 300000,
    paymentDate: "2026-11-15",
    paidBy: "m2",
    notes: "Upgraded to fresh orchids",
  },
  {
    id: "e10",
    category: "decor",
    functionId: "sangeet",
    vendor: "Ferns N Petals Weddings",
    description: "Stage, LED wall and lighting",
    agreed: 350000,
    paid: 100000,
    paymentDate: "2026-11-15",
    paidBy: "m2",
    notes: "",
  },
  {
    id: "e11",
    category: "decor",
    functionId: "reception",
    vendor: "Ferns N Petals Weddings",
    description: "Reception stage and table centrepieces",
    agreed: 300000,
    paid: 0,
    paymentDate: "2026-11-15",
    paidBy: "m2",
    notes: "",
  },
  {
    id: "e12",
    category: "photo",
    functionId: "general",
    vendor: "Click Studio Lajpat Nagar",
    description: "Photo + video for wedding and reception",
    agreed: 220000,
    paid: 60000,
    paymentDate: "2026-11-18",
    paidBy: "m3",
    notes: "Drone and pre-wedding shoot not included",
  },
  {
    id: "e13",
    category: "attire",
    functionId: "general",
    vendor: "Designer boutique, Chandni Chowk",
    description: "Bridal lehenga and two outfits",
    agreed: 650000,
    paid: 325000,
    paymentDate: "2026-10-30",
    paidBy: "m1",
    notes: "",
  },
  {
    id: "e14",
    category: "attire",
    functionId: "general",
    vendor: "Menswear store, Rajouri Garden",
    description: "Sherwani and groom's outfits",
    agreed: 280000,
    paid: 280000,
    paymentDate: "2026-11-08",
    paidBy: "m5",
    notes: "",
  },
  {
    id: "e15",
    category: "attire",
    functionId: "general",
    vendor: "Glam by Neha",
    description: "Bridal makeup for 4 functions + family",
    agreed: 320000,
    paid: 80000,
    paymentDate: "2026-11-20",
    paidBy: "m3",
    notes: "",
  },
  {
    id: "e16",
    category: "attire",
    functionId: "general",
    vendor: "Family outfits (various)",
    description: "Outfits for parents and siblings",
    agreed: 350000,
    paid: 200000,
    paymentDate: "2026-11-22",
    paidBy: "m1",
    notes: "",
  },
  {
    id: "e17",
    category: "jewellery",
    functionId: "general",
    vendor: "Family jeweller, Karol Bagh",
    description: "Engagement rings and bridal set",
    agreed: 720000,
    paid: 500000,
    paymentDate: "2026-11-01",
    paidBy: "m2",
    notes: "Old gold exchanged",
  },
  {
    id: "e18",
    category: "invites",
    functionId: "general",
    vendor: "Wedding card shop, Chawri Bazar",
    description: "450 boxed invites with sweets",
    agreed: 165000,
    paid: 165000,
    paymentDate: "2026-11-25",
    paidBy: "m1",
    notes: "",
  },
  {
    id: "e19",
    category: "guests",
    functionId: "general",
    vendor: "Hotel Shanti Palace",
    description: "25 rooms for outstation guests, 3 nights",
    agreed: 310000,
    paid: 100000,
    paymentDate: "2026-11-28",
    paidBy: "m5",
    notes: "",
  },
  {
    id: "e20",
    category: "music",
    functionId: "sangeet",
    vendor: "DJ Sumit & Dhol Crew",
    description: "DJ, sound and dhol for sangeet",
    agreed: 180000,
    paid: 50000,
    paymentDate: "2026-11-30",
    paidBy: "m4",
    notes: "",
  },
  {
    id: "e21",
    category: "music",
    functionId: "wedding",
    vendor: "Band Baaja Brothers",
    description: "Baraat band and ghodi",
    agreed: 150000,
    paid: 30000,
    paymentDate: "2026-12-01",
    paidBy: "m2",
    notes: "",
  },
];
