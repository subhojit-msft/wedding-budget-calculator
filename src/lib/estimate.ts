import {
  AREA_MULTIPLIER,
  BENCHMARKS,
  CATEGORIES,
  CATERING_RATES,
  FUNCTIONS,
  GENERAL_FUNCTION,
  TIER_CATEGORIES,
  VENUE_TYPES,
  type Area,
  type BenchmarkSegment,
  type CategoryId,
  type EstimateInputs,
  type Expense,
  type ExpenseFunction,
  type FunctionId,
  type Tier,
  type TierCategoryId,
} from "./sample-data";

export type CategoryAmounts = Record<CategoryId, number>;

export interface CateringRow {
  functionId: FunctionId;
  rate: number;
  guests: number;
  amount: number;
}

export interface Estimate {
  total: number;
  byCategory: CategoryAmounts;
  byFunction: { id: ExpenseFunction; name: string; amount: number }[];
  cateringRows: CateringRow[];
}

export function emptyAmounts(): CategoryAmounts {
  return Object.fromEntries(CATEGORIES.map((c) => [c.id, 0])) as CategoryAmounts;
}

export function categoryName(id: CategoryId): string {
  return CATEGORIES.find((c) => c.id === id)?.name ?? id;
}

export function functionName(id: ExpenseFunction): string {
  if (id === "general") return GENERAL_FUNCTION.name;
  return FUNCTIONS.find((f) => f.id === id)?.name ?? id;
}

export function selectedFunctions(inputs: EstimateInputs) {
  return FUNCTIONS.filter((f) => inputs.functions[f.id].selected);
}

export function maxGuests(inputs: EstimateInputs): number {
  return Math.max(0, ...selectedFunctions(inputs).map((f) => inputs.functions[f.id].guests));
}

export function venueCost(inputs: EstimateInputs, fnId: FunctionId, area: Area): number {
  const plan = inputs.functions[fnId];
  const venue = VENUE_TYPES.find((v) => v.id === plan.venue)!;
  return Math.round((venue.base + venue.perGuest * plan.guests) * AREA_MULTIPLIER[area]);
}

export function cateringRate(inputs: EstimateInputs, fnId: FunctionId, area: Area): number {
  const plan = inputs.functions[fnId];
  return Math.round(CATERING_RATES[plan.food][plan.cateringTier] * AREA_MULTIPLIER[area]);
}

/** Cost of a tier category split by function ("general" for lump-sum / per-guest items). */
export function tierCostByFunction(
  inputs: EstimateInputs,
  catId: TierCategoryId,
  tier: Tier,
  area: Area,
): { functionId: ExpenseFunction; amount: number }[] {
  if (tier === "none") return [];
  const cat = TIER_CATEGORIES.find((c) => c.id === catId)!;
  const mult = cat.localService ? AREA_MULTIPLIER[area] : 1;
  const rate = cat.rates[tier];
  if (cat.basis === "perFunction") {
    return selectedFunctions(inputs).map((f) => ({
      functionId: f.id,
      amount: Math.round(rate * f.weight * mult),
    }));
  }
  if (cat.basis === "perGuest") {
    return [{ functionId: "general", amount: Math.round(rate * maxGuests(inputs) * mult) }];
  }
  return [{ functionId: "general", amount: Math.round(rate * mult) }];
}

export function tierCost(inputs: EstimateInputs, catId: TierCategoryId, tier: Tier, area: Area): number {
  return tierCostByFunction(inputs, catId, tier, area).reduce((s, r) => s + r.amount, 0);
}

export function computeEstimate(inputs: EstimateInputs, area: Area): Estimate {
  const byCategory = emptyAmounts();
  const fnTotals = new Map<ExpenseFunction, number>();
  const add = (cat: CategoryId, fn: ExpenseFunction, amount: number) => {
    byCategory[cat] += amount;
    fnTotals.set(fn, (fnTotals.get(fn) ?? 0) + amount);
  };

  const cateringRows: CateringRow[] = [];
  for (const f of selectedFunctions(inputs)) {
    add("venue", f.id, venueCost(inputs, f.id, area));
    const rate = cateringRate(inputs, f.id, area);
    const guests = inputs.functions[f.id].guests;
    cateringRows.push({ functionId: f.id, rate, guests, amount: rate * guests });
    add("catering", f.id, rate * guests);
  }

  for (const cat of TIER_CATEGORIES) {
    for (const row of tierCostByFunction(inputs, cat.id, inputs.tiers[cat.id], area)) {
      add(cat.id, row.functionId, row.amount);
    }
  }

  const fnOrder: ExpenseFunction[] = [...FUNCTIONS.map((f) => f.id), "general"];
  const byFunction = fnOrder
    .filter((id) => (fnTotals.get(id) ?? 0) > 0)
    .map((id) => ({ id, name: functionName(id), amount: fnTotals.get(id) ?? 0 }));

  const total = Object.values(byCategory).reduce((s, v) => s + v, 0);
  return { total, byCategory, byFunction, cateringRows };
}

// ---------- Tracking & insights ----------

export function committedByCategory(expenses: Expense[]): CategoryAmounts {
  const totals = emptyAmounts();
  for (const e of expenses) totals[e.category] += e.agreed;
  return totals;
}

export type BudgetStatus = "within" | "slightlyOver" | "over";

/** green: within budget, amber: up to 10% over, red: more than 10% over. */
export function budgetStatus(budget: number, committed: number): BudgetStatus {
  if (committed <= budget) return "within";
  if (budget > 0 && committed <= budget * 1.1) return "slightlyOver";
  return "over";
}

export const STATUS_COLORS: Record<BudgetStatus, string> = {
  within: "#2f855a",
  slightlyOver: "#d69e2e",
  over: "#c53030",
};

export interface ComparisonGroup {
  segment: BenchmarkSegment;
  description: string;
}

export function comparisonGroup(inputs: EstimateInputs): ComparisonGroup {
  const guests = maxGuests(inputs);
  const bucket =
    guests < 150 ? "under 150" : guests < 300 ? "150-300" : guests <= 500 ? "300-500" : "500+";
  const mainEvents: FunctionId[] = ["wedding", "reception"];
  const premium = mainEvents.some((id) => {
    const plan = inputs.functions[id];
    return plan.selected && (plan.venue === "hotel5" || plan.venue === "farmhouse");
  });
  const segment = BENCHMARKS.find((b) => b.id === (premium ? "premium" : "standard"))!;
  return {
    segment,
    description: `Weddings with ${bucket} guests at ${segment.venueLabel} in Delhi NCR`,
  };
}

/**
 * Spend used for "share of total" comparisons: committed amount where vendors are
 * booked, otherwise the budget (so unbooked categories don't look like 0%).
 */
export function projectedSpend(budget: CategoryAmounts, committed: CategoryAmounts): CategoryAmounts {
  const result = emptyAmounts();
  for (const c of CATEGORIES) result[c.id] = committed[c.id] > 0 ? committed[c.id] : budget[c.id];
  return result;
}
