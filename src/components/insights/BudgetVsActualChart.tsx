"use client";

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { STATUS_COLORS, type BudgetStatus } from "@/lib/estimate";
import { formatLakhCrore } from "@/lib/format";

export interface BudgetRow {
  name: string;
  budget: number;
  committed: number;
  status: BudgetStatus;
}

export function BudgetVsActualChart({ rows }: { rows: BudgetRow[] }) {
  return (
    <div style={{ height: rows.length * 56 + 40 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 12, bottom: 4, left: 4 }} barGap={2}>
          <CartesianGrid horizontal={false} stroke="#f3e9d6" />
          <XAxis
            type="number"
            tickFormatter={(v: number) => formatLakhCrore(v).replace(" lakh", "L").replace(" crore", "Cr")}
            tick={{ fontSize: 11, fill: "#2b1a1d99" }}
          />
          <YAxis type="category" dataKey="name" width={104} tick={{ fontSize: 12, fill: "#2b1a1d" }} interval={0} />
          <Tooltip formatter={(v) => formatLakhCrore(Number(v))} />
          <Bar dataKey="budget" name="Budget" fill="#efdfae" radius={[0, 4, 4, 0]} barSize={14} />
          <Bar dataKey="committed" name="Committed" radius={[0, 4, 4, 0]} barSize={14}>
            {rows.map((r) => (
              <Cell key={r.name} fill={STATUS_COLORS[r.status]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
