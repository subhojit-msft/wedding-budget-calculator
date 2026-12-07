"use client";

import { useWedding } from "./WeddingProvider";
import { Badge, Button, Card } from "./ui";

const PERMISSIONS = [
  { action: "View estimate, expenses and insights", owner: true, contributor: true },
  { action: "Add, edit or delete expenses", owner: true, contributor: true },
  { action: "Approve the budget", owner: true, contributor: false },
];

export function FamilyView() {
  const { members, role, showToast } = useWedding();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-2xl font-bold text-maroon-800">Family</h1>
        <p className="text-ink/70">Everyone planning this wedding together.</p>
      </div>

      <Card className="p-0">
        <ul className="divide-y divide-cream-dark">
          {members.map((m) => (
            <li key={m.id} className="flex items-center gap-3 px-4 py-3">
              <span
                aria-hidden
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-maroon-100 text-lg font-bold text-maroon-800"
              >
                {m.name
                  .split(" ")
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{m.name}</p>
                <p className="text-sm text-ink/70">{m.relation}</p>
              </div>
              <Badge tone={m.role === "owner" ? "maroon" : "gold"}>{m.role === "owner" ? "Owner" : "Contributor"}</Badge>
            </li>
          ))}
        </ul>
      </Card>

      <Button className="w-full" onClick={() => showToast("Invites are coming soon")}>
        ＋ Invite family member
      </Button>

      <Card>
        <h2 className="mb-1 text-lg font-semibold">What each role can do</h2>
        <p className="mb-3 text-sm text-ink/70">
          You are viewing as <strong>{role === "owner" ? "Owner" : "Contributor"}</strong>. Use the toggle at the top to switch.
        </p>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-ink/60">
              <th className="py-1 font-medium">Action</th>
              <th className="py-1 text-center font-medium">Owner</th>
              <th className="py-1 text-center font-medium">Contributor</th>
            </tr>
          </thead>
          <tbody>
            {PERMISSIONS.map((p) => (
              <tr key={p.action} className="border-t border-cream-dark">
                <td className="py-2 pr-2">{p.action}</td>
                <td className="py-2 text-center text-lg">{p.owner ? "✅" : "—"}</td>
                <td className="py-2 text-center text-lg">{p.contributor ? "✅" : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
