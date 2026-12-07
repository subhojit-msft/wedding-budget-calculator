"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useWedding } from "./WeddingProvider";
import { Button, Card, OptionButton, inputClass, labelClass } from "./ui";
import { AREAS } from "@/lib/sample-data";

export function ProfileForm() {
  const { profile, setProfile } = useWedding();
  const router = useRouter();
  const [draft, setDraft] = useState(profile);

  const valid = draft.partner1.trim() && draft.partner2.trim() && draft.date;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid) return;
    setProfile({ ...draft, partner1: draft.partner1.trim(), partner2: draft.partner2.trim() });
    router.push("/estimate");
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Card>
        <div className="space-y-4">
          <div>
            <label htmlFor="p1" className={labelClass}>
              Bride / partner name
            </label>
            <input
              id="p1"
              className={inputClass}
              value={draft.partner1}
              onChange={(e) => setDraft({ ...draft, partner1: e.target.value })}
              required
            />
          </div>
          <div>
            <label htmlFor="p2" className={labelClass}>
              Groom / partner name
            </label>
            <input
              id="p2"
              className={inputClass}
              value={draft.partner2}
              onChange={(e) => setDraft({ ...draft, partner2: e.target.value })}
              required
            />
          </div>
          <div>
            <label htmlFor="date" className={labelClass}>
              Wedding date
            </label>
            <input
              id="date"
              type="date"
              className={inputClass}
              value={draft.date}
              onChange={(e) => setDraft({ ...draft, date: e.target.value })}
              required
            />
          </div>
        </div>
      </Card>

      <Card>
        <p className={labelClass} id="area-label">
          Area
        </p>
        <div role="radiogroup" aria-labelledby="area-label" className="grid grid-cols-2 gap-2">
          {AREAS.map((a) => (
            <OptionButton key={a} title={a} selected={draft.area === a} onClick={() => setDraft({ ...draft, area: a })} />
          ))}
        </div>
        <p className="mt-2 text-sm text-ink/70">Venue, catering and décor rates are adjusted for your area.</p>
      </Card>

      <div className="flex gap-3">
        <Link href="/" className="inline-flex min-h-12 flex-1 items-center justify-center rounded-xl border-2 border-maroon-700 bg-white px-5 font-semibold text-maroon-700">
          Back
        </Link>
        <Button type="submit" className="flex-1" disabled={!valid}>
          Next: Estimate
        </Button>
      </div>
    </form>
  );
}
