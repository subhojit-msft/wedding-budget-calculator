"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { CATEGORIES } from "@/lib/sample-data";
import type { CategoryAmounts } from "@/lib/estimate";
import { formatLakhCrore } from "@/lib/format";

export function CategoryDonut({ amounts, total }: { amounts: CategoryAmounts; total: number }) {
  const data = CATEGORIES.filter((c) => amounts[c.id] > 0).map((c) => ({
    name: c.name,
    value: amounts[c.id],
    color: c.color,
  }));

  return (
    <div>
      <div className="relative h-56">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius="58%" outerRadius="90%" paddingAngle={1} stroke="none">
              {data.map((d) => (
                <Cell key={d.name} fill={d.color} />
              ))}
            </Pie>
            <Tooltip formatter={(v) => formatLakhCrore(Number(v))} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xs font-semibold uppercase text-ink/60">Total</span>
          <span className="font-display text-xl font-bold text-maroon-800">{formatLakhCrore(total)}</span>
        </div>
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-sm">
        {data.map((d) => (
          <li key={d.name} className="flex items-center gap-2">
            <span className="h-3 w-3 shrink-0 rounded-sm" style={{ backgroundColor: d.color }} />
            <span className="truncate">{d.name}</span>
            <span className="ml-auto text-ink/60">{Math.round((d.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
