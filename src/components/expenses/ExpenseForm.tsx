"use client";

import { useState, type FormEvent } from "react";
import { useWedding } from "../WeddingProvider";
import { Button, inputClass, labelClass } from "../ui";
import { CATEGORIES, FUNCTIONS, GENERAL_FUNCTION, type Expense } from "@/lib/sample-data";
import { formatINR } from "@/lib/format";

export function emptyExpense(paidBy: string): Expense {
  return {
    id: "",
    category: "venue",
    functionId: "wedding",
    vendor: "",
    description: "",
    agreed: 0,
    paid: 0,
    paymentDate: "",
    paidBy,
    notes: "",
  };
}

export function ExpenseForm({ initial, onClose }: { initial: Expense; onClose: () => void }) {
  const { members, saveExpense, showToast } = useWedding();
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const isNew = !initial.id;
  const set = <K extends keyof Expense>(key: K, value: Expense[K]) => setDraft((d) => ({ ...d, [key]: value }));

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!draft.vendor.trim()) return setError("Please enter the vendor name.");
    if (draft.agreed <= 0) return setError("Please enter the agreed amount.");
    if (draft.paid > draft.agreed) return setError("Amount paid can't be more than the agreed amount.");
    saveExpense({ ...draft, vendor: draft.vendor.trim(), id: draft.id || `e-${Date.now()}` });
    showToast(isNew ? "Expense added" : "Expense updated");
    onClose();
  }

  const amountInput = (key: "agreed" | "paid", id: string) => (
    <input
      id={id}
      type="number"
      inputMode="numeric"
      min={0}
      className={inputClass}
      value={draft[key] || ""}
      onChange={(e) => set(key, Math.max(0, Number(e.target.value) || 0))}
    />
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40" role="dialog" aria-modal="true" aria-labelledby="expense-form-title">
      <form onSubmit={submit} className="flex max-h-[92dvh] w-full max-w-md flex-col rounded-t-3xl bg-cream">
        <div className="flex items-center justify-between border-b border-gold-200 px-4 py-3">
          <h2 id="expense-form-title" className="font-display text-xl font-bold text-maroon-800">
            {isNew ? "Add expense" : "Edit expense"}
          </h2>
          <button type="button" onClick={onClose} className="min-h-12 min-w-12 rounded-full text-2xl text-ink/60" aria-label="Close">
            ×
          </button>
        </div>

        <div className="space-y-3 overflow-y-auto px-4 py-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="x-cat" className={labelClass}>Category</label>
              <select id="x-cat" className={inputClass} value={draft.category} onChange={(e) => set("category", e.target.value as Expense["category"])}>
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="x-fn" className={labelClass}>Function</label>
              <select id="x-fn" className={inputClass} value={draft.functionId} onChange={(e) => set("functionId", e.target.value as Expense["functionId"])}>
                {FUNCTIONS.map((f) => (
                  <option key={f.id} value={f.id}>{f.name}</option>
                ))}
                <option value={GENERAL_FUNCTION.id}>{GENERAL_FUNCTION.name}</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="x-vendor" className={labelClass}>Vendor name</label>
            <input id="x-vendor" className={inputClass} value={draft.vendor} onChange={(e) => set("vendor", e.target.value)} />
          </div>
          <div>
            <label htmlFor="x-desc" className={labelClass}>Description</label>
            <input id="x-desc" className={inputClass} value={draft.description} onChange={(e) => set("description", e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="x-agreed" className={labelClass}>Agreed amount (₹)</label>
              {amountInput("agreed", "x-agreed")}
            </div>
            <div>
              <label htmlFor="x-paid" className={labelClass}>Paid so far (₹)</label>
              {amountInput("paid", "x-paid")}
            </div>
          </div>
          <p className="text-sm text-ink/70">
            Balance due: <strong>{formatINR(Math.max(0, draft.agreed - draft.paid))}</strong>
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="x-date" className={labelClass}>Payment date</label>
              <input id="x-date" type="date" className={inputClass} value={draft.paymentDate} onChange={(e) => set("paymentDate", e.target.value)} />
            </div>
            <div>
              <label htmlFor="x-by" className={labelClass}>Paid by</label>
              <select id="x-by" className={inputClass} value={draft.paidBy} onChange={(e) => set("paidBy", e.target.value)}>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="x-notes" className={labelClass}>Notes</label>
            <textarea id="x-notes" rows={2} className={`${inputClass} py-3`} value={draft.notes} onChange={(e) => set("notes", e.target.value)} />
          </div>
          <Button variant="secondary" className="w-full" onClick={() => showToast("Receipt upload is coming soon")}>
            📎 Attach receipt
          </Button>
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{error}</p>}
        </div>

        <div className="flex gap-3 border-t border-gold-200 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <Button variant="secondary" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" className="flex-1">
            {isNew ? "Add expense" : "Save"}
          </Button>
        </div>
      </form>
    </div>
  );
}
