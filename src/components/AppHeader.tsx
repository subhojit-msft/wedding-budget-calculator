"use client";

import Link from "next/link";
import { useWedding } from "./WeddingProvider";
import { formatDate } from "@/lib/format";
import type { Role } from "@/lib/sample-data";

export function AppHeader() {
  const { profile, role, setRole } = useWedding();
  const roles: { id: Role; label: string }[] = [
    { id: "owner", label: "Owner" },
    { id: "contributor", label: "Contributor" },
  ];

  return (
    <header className="sticky top-0 z-30 bg-maroon-700 px-4 pb-3 pt-4 text-cream shadow-md">
      <div className="flex items-start justify-between gap-3">
        <Link href="/profile" className="min-w-0" aria-label="Edit wedding profile">
          <p className="font-display text-xl font-bold leading-tight">
            {profile.partner1} &amp; {profile.partner2}
          </p>
          <p className="truncate text-sm text-gold-200">
            {formatDate(profile.date)} · {profile.area} ✎
          </p>
        </Link>
        <div className="shrink-0 text-right">
          <p className="mb-1 text-xs font-medium text-gold-200">View as</p>
          <div role="radiogroup" aria-label="View as" className="flex rounded-full bg-maroon-900 p-1">
            {roles.map((r) => (
              <button
                key={r.id}
                type="button"
                role="radio"
                aria-checked={role === r.id}
                onClick={() => setRole(r.id)}
                className={`min-h-10 rounded-full px-3 text-sm font-semibold transition-colors ${
                  role === r.id ? "bg-gold-400 text-maroon-900" : "text-cream"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
