"use client";

import Link from "next/link";
import { useWedding } from "../WeddingProvider";
import { Button, Card, buttonClass } from "../ui";
import { CategoryDonut } from "./CategoryDonut";
import { CATEGORIES } from "@/lib/sample-data";
import { formatDate, formatINR, formatLakhCrore } from "@/lib/format";

function csvCell(value: string | number) {
  return `"${String(value).replace(/"/g, '""')}"`;
}

export function EstimateSummary() {
  const { estimate, approval, approve, unlock, role, profile, showToast } = useWedding();
  const isOwner = role === "owner";
  const categoryAmounts = approval?.budget ?? estimate.byCategory;
  const total = approval?.total ?? estimate.total;
  const couple = `${profile.partner1} & ${profile.partner2}`;
  const categoryRows = CATEGORIES.filter((c) => categoryAmounts[c.id] > 0);

  function exportCsv() {
    const rows: (string | number)[][] = [
      [`Wedding budget estimate - ${couple}`, ""],
      [`${formatDate(profile.date)}, ${profile.area}`, ""],
      ["", ""],
      ["Category", approval ? "Approved budget (INR)" : "Estimate (INR)"],
      ...categoryRows.map((c) => [c.name, categoryAmounts[c.id]]),
      ["Total", total],
      ["", ""],
      ["Function", "Estimate (INR)"],
      ...estimate.byFunction.map((f) => [f.name, f.amount]),
      ["Total", estimate.total],
    ];
    const csv = rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wedding-budget-${profile.partner1}-${profile.partner2}.csv`.toLowerCase().replace(/\s+/g, "-");
    a.click();
    URL.revokeObjectURL(url);
    showToast("CSV downloaded");
  }

  async function share() {
    const text = [
      `${couple}'s wedding – ${formatDate(profile.date)}, ${profile.area}`,
      `${approval ? "Approved budget" : "Estimated budget"}: ${formatLakhCrore(total)} (${formatINR(total)})`,
      "",
      ...categoryRows.map((c) => `• ${c.name}: ${formatLakhCrore(categoryAmounts[c.id])}`),
    ].join("\n");

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "Wedding budget summary", text });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast("Summary copied to clipboard");
    } catch {
      showToast("Couldn't share or copy the summary");
    }
  }

  return (
    <div className="space-y-4">
      <Card className="bg-maroon-700 text-cream">
        <p className="text-sm font-semibold uppercase tracking-wide text-gold-200">
          {approval ? "Approved budget" : "Estimated total"}
        </p>
        <p className="font-display text-4xl font-bold">{formatLakhCrore(total)}</p>
        <p className="text-cream/80">{formatINR(total)}</p>
        {approval && (
          <p className="mt-2 text-sm text-gold-200">
            Approved by {approval.approvedBy} on {approval.approvedOn}
          </p>
        )}
      </Card>

      <Card>
        <h2 className="mb-2 text-lg font-semibold">Category split</h2>
        <CategoryDonut amounts={categoryAmounts} total={total} />
      </Card>

      <Card>
        <h2 className="mb-2 text-lg font-semibold">
          {approval ? "Locked budget by category" : "By category"} {approval && <span aria-hidden>🔒</span>}
        </h2>
        <table className="w-full text-base">
          <tbody>
            {categoryRows.map((c) => (
              <tr key={c.id} className="border-b border-cream-dark last:border-0">
                <td className="py-2 pr-2">
                  <span className="mr-2 inline-block h-3 w-3 rounded-sm align-middle" style={{ backgroundColor: c.color }} />
                  {c.name}
                </td>
                <td className="py-2 text-right font-semibold tabular-nums">{formatINR(categoryAmounts[c.id])}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-gold-300">
              <td className="pt-2 font-bold">Total</td>
              <td className="pt-2 text-right font-bold tabular-nums text-maroon-700">{formatINR(total)}</td>
            </tr>
          </tfoot>
        </table>
      </Card>

      <Card>
        <h2 className="mb-2 text-lg font-semibold">By function</h2>
        <table className="w-full text-base">
          <tbody>
            {estimate.byFunction.map((f) => (
              <tr key={f.id} className="border-b border-cream-dark last:border-0">
                <td className="py-2 pr-2">{f.name}</td>
                <td className="py-2 text-right font-semibold tabular-nums">{formatINR(f.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-sm text-ink/60">“Overall” covers attire, jewellery, invitations and guest stay.</p>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Button variant="secondary" onClick={exportCsv}>
          Export CSV
        </Button>
        <Button variant="secondary" onClick={share}>
          Share summary
        </Button>
      </div>

      <Card className="border-gold-300 bg-gold-100">
        {approval ? (
          <div className="space-y-3">
            <p className="text-base">This budget is locked. Expenses and insights are measured against it.</p>
            <Link href="/expenses" className={buttonClass("primary", "w-full")}>
              Track expenses
            </Link>
            {isOwner && (
              <Button variant="ghost" className="w-full" onClick={unlock}>
                Unlock to revise estimate
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-base">
              Happy with this estimate? Approving it locks the budget for each category so the family can track spending.
            </p>
            <Button
              className="w-full"
              onClick={() => {
                approve();
                showToast("Budget approved");
              }}
              disabled={!isOwner}
            >
              Approve as budget
            </Button>
            {!isOwner && (
              <p className="text-sm text-ink/70">Only the Owner can approve the budget. Switch “View as” to Owner.</p>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
