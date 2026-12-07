"use client";

import { useWedding } from "../WeddingProvider";
import { Card } from "../ui";
import { BudgetVsActualChart, type BudgetRow } from "./BudgetVsActualChart";
import { RangeBar } from "./RangeBar";
import { CATEGORIES } from "@/lib/sample-data";
import { STATUS_COLORS, budgetStatus, committedByCategory, comparisonGroup, projectedSpend } from "@/lib/estimate";
import { formatLakhCrore, formatPercent } from "@/lib/format";

interface Flag {
  kind: "under" | "over" | "budget";
  title: string;
  text: string;
}

const STATUS_LABEL = { within: "Within budget", slightlyOver: "Up to 10% over", over: "More than 10% over" };

export function InsightsView() {
  const { expenses, budget, inputs, approval } = useWedding();
  const committed = committedByCategory(expenses);
  const projected = projectedSpend(budget, committed);
  const projectedTotal = Object.values(projected).reduce((s, v) => s + v, 0);
  const group = comparisonGroup(inputs);
  const peerLabel = group.segment.id === "premium" ? "similar premium weddings" : "similar weddings";

  const rows: BudgetRow[] = CATEGORIES.filter((c) => budget[c.id] > 0 || committed[c.id] > 0).map((c) => ({
    name: c.name,
    budget: budget[c.id],
    committed: committed[c.id],
    status: budgetStatus(budget[c.id], committed[c.id]),
  }));

  const shares = CATEGORIES.map((c) => ({
    ...c,
    share: projectedTotal > 0 ? (projected[c.id] / projectedTotal) * 100 : 0,
    range: group.segment.ranges[c.id],
  }));
  const scaleMax = Math.ceil(Math.max(...shares.map((s) => Math.max(s.share, s.range[1]))) / 5) * 5;

  const flags: Flag[] = [];
  for (const s of shares) {
    const [min, max] = s.range;
    if (s.share < min) {
      flags.push({
        kind: "under",
        title: `${s.name} may be under-budgeted`,
        text: `${s.name} is ${formatPercent(s.share)} of your spend; ${peerLabel} typically spend ${min}-${max}%. You may be under-budgeting.`,
      });
    } else if (s.share > max) {
      flags.push({
        kind: "over",
        title: `${s.name} is higher than usual`,
        text: `${s.name} is ${formatPercent(s.share)} of your spend; ${peerLabel} typically spend ${min}-${max}%. Consider where you could trim.`,
      });
    }
  }
  for (const r of rows) {
    if (r.status === "over") {
      const pct = r.budget > 0 ? Math.round(((r.committed - r.budget) / r.budget) * 100) : 100;
      flags.push({
        kind: "budget",
        title: `${r.name} is over budget`,
        text: `You've committed ${formatLakhCrore(r.committed)} against a budget of ${formatLakhCrore(r.budget)} (${pct}% over).`,
      });
    }
  }

  const flagStyle = {
    under: { icon: "▼", cls: "border-amber-300 bg-amber-50", iconCls: "bg-amber-500" },
    over: { icon: "▲", cls: "border-red-300 bg-red-50", iconCls: "bg-red-600" },
    budget: { icon: "!", cls: "border-red-300 bg-red-50", iconCls: "bg-red-600" },
  };

  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-bold text-maroon-800">Insights</h1>

      <Card>
        <h2 className="text-lg font-semibold">Budget vs actual</h2>
        <p className="mb-2 text-sm text-ink/70">
          {approval ? "Approved budget" : "Draft budget"} compared with what you&apos;ve committed to vendors.
        </p>
        <ul className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
          <li className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-gold-200" /> Budget
          </li>
          {(Object.keys(STATUS_LABEL) as (keyof typeof STATUS_LABEL)[]).map((k) => (
            <li key={k} className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: STATUS_COLORS[k] }} /> {STATUS_LABEL[k]}
            </li>
          ))}
        </ul>
        <BudgetVsActualChart rows={rows} />
      </Card>

      <Card>
        <h2 className="text-lg font-semibold">Compared with similar weddings</h2>
        <p className="mb-4 rounded-lg bg-cream px-3 py-2 text-sm text-ink/80">{group.description}.</p>
        <div className="space-y-4">
          {shares.map((s) => (
            <RangeBar key={s.id} label={s.name} share={s.share} range={s.range} scaleMax={scaleMax} />
          ))}
        </div>
        <p className="mt-4 text-xs text-ink/60">
          Your share uses committed amounts where vendors are booked, and the budget otherwise. Gold band = typical range.
        </p>
      </Card>

      <section aria-labelledby="flags-title" className="space-y-2">
        <h2 id="flags-title" className="text-lg font-semibold">
          Flags {flags.length > 0 && <span className="text-ink/60">({flags.length})</span>}
        </h2>
        {flags.length === 0 && (
          <Card className="border-emerald-300 bg-emerald-50">All categories are within budget and the typical range. 🎉</Card>
        )}
        {flags.map((f) => (
          <div key={f.title} className={`flex gap-3 rounded-2xl border p-4 ${flagStyle[f.kind].cls}`}>
            <span
              aria-hidden
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${flagStyle[f.kind].iconCls}`}
            >
              {flagStyle[f.kind].icon}
            </span>
            <div>
              <p className="font-semibold">{f.title}</p>
              <p className="text-sm text-ink/80">{f.text}</p>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
