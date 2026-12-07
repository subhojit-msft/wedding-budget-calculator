"use client";

import { useMemo, useState } from "react";
import { useWedding } from "../WeddingProvider";
import { Badge, Button, Card, ProgressBar, inputClass } from "../ui";
import { ExpenseForm, emptyExpense } from "./ExpenseForm";
import { CATEGORIES, FUNCTIONS, GENERAL_FUNCTION, type Expense, type ExpenseFunction } from "@/lib/sample-data";
import { functionName } from "@/lib/estimate";
import { formatDate, formatINR, formatLakhCrore } from "@/lib/format";

export function ExpensesView() {
  const { expenses, budget, budgetTotal, approval, members, deleteExpense, showToast } = useWedding();
  const [query, setQuery] = useState("");
  const [fnFilter, setFnFilter] = useState<ExpenseFunction | "all">("all");
  const [editing, setEditing] = useState<Expense | null>(null);

  const committed = expenses.reduce((s, e) => s + e.agreed, 0);
  const paid = expenses.reduce((s, e) => s + e.paid, 0);
  const remaining = budgetTotal - committed;
  const memberName = (id: string) => members.find((m) => m.id === id)?.name ?? "—";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return expenses.filter(
      (e) =>
        (fnFilter === "all" || e.functionId === fnFilter) &&
        (!q || [e.vendor, e.description, e.notes].some((t) => t.toLowerCase().includes(q))),
    );
  }, [expenses, query, fnFilter]);

  const groups = CATEGORIES.map((c) => ({
    ...c,
    items: filtered.filter((e) => e.category === c.id),
    committed: expenses.filter((e) => e.category === c.id).reduce((s, e) => s + e.agreed, 0),
  })).filter((g) => g.items.length > 0);

  const stats = [
    { label: "Committed", value: committed, hint: "Sum of agreed amounts" },
    { label: "Paid", value: paid },
    { label: "Balance due", value: committed - paid },
    { label: "Remaining budget", value: remaining, warn: remaining < 0 },
  ];

  return (
    <div className="space-y-4">
      <Card className="bg-maroon-700 text-cream">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold uppercase tracking-wide text-gold-200">
            {approval ? "Approved budget" : "Draft budget (not approved)"}
          </p>
          {approval && <Badge tone="gold">✓ Approved</Badge>}
        </div>
        <p className="font-display text-3xl font-bold">{formatLakhCrore(budgetTotal)}</p>
        <div className="my-3">
          <ProgressBar value={(committed / budgetTotal) * 100} color={committed > budgetTotal ? "#f87171" : "#e6c873"} />
          <p className="mt-1 text-xs text-cream/80">{Math.round((committed / budgetTotal) * 100)}% of budget committed</p>
        </div>
        <dl className="grid grid-cols-2 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl bg-maroon-900/50 p-3">
              <dt className="text-xs text-gold-200">{s.label}</dt>
              <dd className={`text-lg font-bold ${s.warn ? "text-red-300" : ""}`}>{formatLakhCrore(s.value)}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Button className="w-full" onClick={() => setEditing(emptyExpense(members[0]?.id ?? ""))}>
        ＋ Add expense
      </Button>

      <div className="space-y-2">
        <input
          type="search"
          placeholder="Search vendor, description or notes"
          aria-label="Search expenses"
          className={inputClass}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label="Filter by function"
          className={inputClass}
          value={fnFilter}
          onChange={(e) => setFnFilter(e.target.value as ExpenseFunction | "all")}
        >
          <option value="all">All functions</option>
          {FUNCTIONS.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
          <option value={GENERAL_FUNCTION.id}>{GENERAL_FUNCTION.name}</option>
        </select>
      </div>

      {groups.length === 0 && <p className="py-8 text-center text-ink/60">No expenses match your search.</p>}

      {groups.map((g) => (
        <section key={g.id} aria-labelledby={`cat-${g.id}`}>
          <div className="mb-2 flex items-baseline justify-between">
            <h2 id={`cat-${g.id}`} className="flex items-center gap-2 text-lg font-bold text-maroon-800">
              <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: g.color }} />
              {g.name}
            </h2>
            <span className={`text-sm ${g.committed > budget[g.id] ? "font-semibold text-red-700" : "text-ink/70"}`}>
              {formatLakhCrore(g.committed)} / {formatLakhCrore(budget[g.id])}
            </span>
          </div>
          <div className="space-y-2">
            {g.items.map((e) => {
              const due = e.agreed - e.paid;
              return (
                <Card key={e.id} className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold">{e.vendor}</p>
                      <p className="text-sm text-ink/70">{e.description}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-gold-100 px-2 py-0.5 text-xs font-semibold text-gold-800">
                      {functionName(e.functionId)}
                    </span>
                  </div>
                  <div className="mt-2">
                    <ProgressBar value={(e.paid / e.agreed) * 100} color="#2f855a" />
                  </div>
                  <dl className="mt-2 grid grid-cols-3 gap-1 text-sm">
                    <div>
                      <dt className="text-ink/60">Agreed</dt>
                      <dd className="font-semibold">{formatINR(e.agreed)}</dd>
                    </div>
                    <div>
                      <dt className="text-ink/60">Paid</dt>
                      <dd className="font-semibold text-emerald-700">{formatINR(e.paid)}</dd>
                    </div>
                    <div>
                      <dt className="text-ink/60">Balance due</dt>
                      <dd className={`font-semibold ${due > 0 ? "text-maroon-700" : "text-emerald-700"}`}>
                        {due > 0 ? formatINR(due) : "Fully paid"}
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-2 text-xs text-ink/60">
                    Paid by {memberName(e.paidBy)}
                    {e.paymentDate && ` · ${formatDate(e.paymentDate)}`}
                  </p>
                  {e.notes && <p className="mt-1 text-sm italic text-ink/70">“{e.notes}”</p>}
                  <div className="mt-2 flex gap-2">
                    <Button variant="ghost" className="min-h-11 flex-1 text-sm" onClick={() => setEditing(e)}>
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      className="min-h-11 flex-1 text-sm text-red-700 hover:bg-red-50"
                      onClick={() => {
                        if (window.confirm(`Delete expense from ${e.vendor}?`)) {
                          deleteExpense(e.id);
                          showToast("Expense deleted");
                        }
                      }}
                    >
                      Delete
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      ))}

      {editing && <ExpenseForm key={editing.id || "new"} initial={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
