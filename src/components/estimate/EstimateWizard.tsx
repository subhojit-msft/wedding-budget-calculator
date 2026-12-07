"use client";

import { useState } from "react";
import { useWedding } from "../WeddingProvider";
import { Badge, Button, Card, OptionButton, ProgressBar, inputClass } from "../ui";
import { EstimateSummary } from "./EstimateSummary";
import {
  AREA_MULTIPLIER,
  CATERING_RATES,
  FUNCTIONS,
  PRICE_TIERS,
  TIER_CATEGORIES,
  VENUE_TYPES,
  type FunctionId,
  type FunctionPlan,
  type Tier,
  type TierCategoryId,
} from "@/lib/sample-data";
import { categoryName, selectedFunctions, tierCost } from "@/lib/estimate";
import { formatINR, formatLakhCrore } from "@/lib/format";

const STEPS = [
  { title: "Functions", subtitle: "Which functions are you planning, and how many guests at each?" },
  { title: "Venue", subtitle: "Choose a venue type for each function." },
  { title: "Catering", subtitle: "Pick the menu and price level for each function." },
  { title: "Décor, photos & music", subtitle: "Choose a level for each service." },
  { title: "Attire, jewellery & guests", subtitle: "Choose a level for each service." },
  { title: "Estimate summary", subtitle: "Your estimated wedding budget." },
];

const STEP_TIER_CATEGORIES: Record<number, TierCategoryId[]> = {
  3: ["decor", "photo", "music"],
  4: ["attire", "jewellery", "invites", "guests"],
};

const TIER_OPTIONS: { id: Tier; name: string }[] = [{ id: "none", name: "Not needed" }, ...PRICE_TIERS];

export function EstimateWizard() {
  const { inputs, setInputs, estimate, approval, profile } = useWedding();
  const [step, setStep] = useState(approval ? STEPS.length - 1 : 0);
  const locked = approval !== null;
  const area = profile.area;
  const mult = AREA_MULTIPLIER[area];
  const chosen = selectedFunctions(inputs);
  const isLast = step === STEPS.length - 1;
  const canProceed = step !== 0 || (chosen.length > 0 && chosen.every((f) => inputs.functions[f.id].guests > 0));

  const updateFn = (id: FunctionId, patch: Partial<FunctionPlan>) =>
    setInputs((prev) => ({
      ...prev,
      functions: { ...prev.functions, [id]: { ...prev.functions[id], ...patch } },
    }));

  const setTier = (id: TierCategoryId, tier: Tier) =>
    setInputs((prev) => ({ ...prev, tiers: { ...prev.tiers, [id]: tier } }));

  const go = (delta: number) => {
    setStep((s) => Math.min(STEPS.length - 1, Math.max(0, s + delta)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-2 flex items-center justify-between text-sm font-semibold text-ink/70">
          <span>
            Step {step + 1} of {STEPS.length}
          </span>
          <span>
            Total: <span className="text-maroon-700">{formatLakhCrore(estimate.total)}</span>
          </span>
        </div>
        <ProgressBar value={((step + 1) / STEPS.length) * 100} />
        <h1 className="mt-4 font-display text-2xl font-bold text-maroon-800">{STEPS[step].title}</h1>
        <p className="text-ink/70">{STEPS[step].subtitle}</p>
      </div>

      {locked && !isLast && (
        <div className="rounded-xl border border-gold-300 bg-gold-100 p-3 text-sm text-gold-800">
          The budget is approved, so these choices are locked. The Owner can unlock it from the summary to make changes.
        </div>
      )}

      <fieldset disabled={locked && !isLast} className="space-y-3">
        {step === 0 &&
          FUNCTIONS.map((f) => {
            const plan = inputs.functions[f.id];
            return (
              <Card key={f.id} className={plan.selected ? "border-maroon-200" : ""}>
                <label className="flex min-h-12 cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    className="h-6 w-6 accent-maroon-700"
                    checked={plan.selected}
                    onChange={(e) => updateFn(f.id, { selected: e.target.checked })}
                  />
                  <span className="text-lg font-semibold">{f.name}</span>
                </label>
                {plan.selected && (
                  <div className="mt-2 flex items-center gap-3">
                    <label htmlFor={`guests-${f.id}`} className="text-sm font-semibold text-ink/80">
                      Guests
                    </label>
                    <input
                      id={`guests-${f.id}`}
                      type="number"
                      inputMode="numeric"
                      min={1}
                      className={`${inputClass} max-w-36`}
                      value={plan.guests || ""}
                      onChange={(e) => updateFn(f.id, { guests: Math.max(0, Number(e.target.value) || 0) })}
                    />
                  </div>
                )}
              </Card>
            );
          })}

        {step === 1 &&
          chosen.map((f) => {
            const plan = inputs.functions[f.id];
            return (
              <Card key={f.id}>
                <p className="mb-2 text-lg font-semibold">
                  {f.name} <span className="text-sm font-normal text-ink/60">· {plan.guests} guests</span>
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {VENUE_TYPES.map((v) => (
                    <OptionButton
                      key={v.id}
                      title={v.name}
                      subtitle={`≈ ${formatLakhCrore((v.base + v.perGuest * plan.guests) * mult)}`}
                      selected={plan.venue === v.id}
                      onClick={() => updateFn(f.id, { venue: v.id })}
                    />
                  ))}
                </div>
              </Card>
            );
          })}

        {step === 2 && (
          <>
            {chosen.map((f) => {
              const plan = inputs.functions[f.id];
              const row = estimate.cateringRows.find((r) => r.functionId === f.id);
              return (
                <Card key={f.id}>
                  <p className="mb-2 text-lg font-semibold">{f.name}</p>
                  <div className="mb-2 grid grid-cols-2 gap-2">
                    <OptionButton title="Veg" selected={plan.food === "veg"} onClick={() => updateFn(f.id, { food: "veg" })} />
                    <OptionButton
                      title="Non-veg"
                      selected={plan.food === "nonveg"}
                      onClick={() => updateFn(f.id, { food: "nonveg" })}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {PRICE_TIERS.map((t) => (
                      <OptionButton
                        key={t.id}
                        title={t.name}
                        subtitle={`${formatINR(CATERING_RATES[plan.food][t.id] * mult)}/plate`}
                        selected={plan.cateringTier === t.id}
                        onClick={() => updateFn(f.id, { cateringTier: t.id })}
                      />
                    ))}
                  </div>
                  {row && (
                    <p className="mt-3 rounded-lg bg-cream px-3 py-2 text-base">
                      {formatINR(row.rate)} × {row.guests} guests ={" "}
                      <strong className="text-maroon-700">{formatINR(row.amount)}</strong>
                    </p>
                  )}
                </Card>
              );
            })}
            <Card className="bg-gold-100">
              <p className="flex justify-between text-lg font-semibold">
                <span>Total catering</span>
                <span className="text-maroon-700">{formatINR(estimate.byCategory.catering)}</span>
              </p>
            </Card>
          </>
        )}

        {(step === 3 || step === 4) &&
          STEP_TIER_CATEGORIES[step].map((catId) => {
            const cat = TIER_CATEGORIES.find((c) => c.id === catId)!;
            return (
              <Card key={catId}>
                <p className="text-lg font-semibold">{categoryName(catId)}</p>
                <p className="mb-3 text-sm text-ink/70">{cat.hint}</p>
                <div className="grid grid-cols-2 gap-2">
                  {TIER_OPTIONS.map((t) => (
                    <OptionButton
                      key={t.id}
                      title={t.name}
                      subtitle={t.id === "none" ? "₹0" : `≈ ${formatLakhCrore(tierCost(inputs, catId, t.id, area))}`}
                      selected={inputs.tiers[catId] === t.id}
                      onClick={() => setTier(catId, t.id)}
                    />
                  ))}
                </div>
              </Card>
            );
          })}
      </fieldset>

      {isLast && (
        <>
          {approval && (
            <div>
              <Badge tone="green">✓ Budget approved</Badge>
            </div>
          )}
          <EstimateSummary />
        </>
      )}

      <div className="flex gap-3 pt-2">
        <Button variant="secondary" className="flex-1" onClick={() => go(-1)} disabled={step === 0}>
          Back
        </Button>
        <Button className="flex-1" onClick={() => go(1)} disabled={isLast || !canProceed}>
          Next
        </Button>
      </div>
      {step === 0 && !canProceed && (
        <p className="text-sm text-red-700">Select at least one function and enter guests for each.</p>
      )}
    </div>
  );
}
