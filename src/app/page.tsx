import Link from "next/link";
import { buttonClass } from "@/components/ui";

export default function LandingPage() {
  return (
    <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-maroon-700 px-6 py-16 text-center text-cream">
      <div aria-hidden className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full border-[24px] border-gold-400/20" />
      <div aria-hidden className="pointer-events-none absolute -bottom-28 -right-20 h-72 w-72 rounded-full border-[18px] border-gold-400/15" />

      <p className="mb-4 text-5xl" aria-hidden>
        🪔
      </p>
      <h1 className="font-display text-4xl font-bold leading-tight text-gold-200">Wedding Budget Calculator</h1>
      <p className="mt-4 max-w-xs text-lg text-cream/90">Plan and track your Delhi wedding budget</p>

      <ul className="mt-8 space-y-2 text-left text-base text-cream/90">
        <li>✓ Estimate costs for every function</li>
        <li>✓ Track what the family has paid</li>
        <li>✓ Compare with similar Delhi NCR weddings</li>
      </ul>

      <Link href="/profile" className={buttonClass("primary", "mt-10 w-full max-w-xs bg-gold-400 text-lg text-maroon-900 hover:bg-gold-300")}>
        Start planning
      </Link>
      <p className="mt-4 text-sm text-cream/70">For parents and the couple, together.</p>
    </main>
  );
}
