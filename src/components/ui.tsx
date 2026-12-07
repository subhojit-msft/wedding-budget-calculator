import type { ButtonHTMLAttributes, ReactNode } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-gold-200 bg-white p-4 shadow-sm ${className}`}>
      {children}
    </section>
  );
}

type Variant = "primary" | "secondary" | "ghost" | "danger";

const variants: Record<Variant, string> = {
  primary: "bg-maroon-700 text-cream hover:bg-maroon-800 disabled:bg-maroon-700/40",
  secondary: "border-2 border-maroon-700 text-maroon-700 bg-white hover:bg-maroon-50 disabled:opacity-40",
  ghost: "text-maroon-700 hover:bg-maroon-50 disabled:opacity-40",
  danger: "border-2 border-red-700 text-red-700 bg-white hover:bg-red-50",
};

export function buttonClass(variant: Variant = "primary", extra = "") {
  return `inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 text-base font-semibold transition-colors disabled:cursor-not-allowed ${variants[variant]} ${extra}`;
}

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type="button" className={buttonClass(variant, className)} {...props} />;
}

export function ProgressBar({ value, color = "#7a1f2b" }: { value: number; color?: string }) {
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-cream-dark">
      <div
        className="h-full rounded-full transition-all"
        style={{ width: `${Math.min(100, Math.max(0, value))}%`, backgroundColor: color }}
      />
    </div>
  );
}

export function Badge({ children, tone = "gold" }: { children: ReactNode; tone?: "gold" | "green" | "maroon" }) {
  const tones = {
    gold: "bg-gold-100 text-gold-800 border-gold-300",
    green: "bg-emerald-50 text-emerald-800 border-emerald-300",
    maroon: "bg-maroon-50 text-maroon-800 border-maroon-200",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-sm font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}

export const inputClass =
  "min-h-12 w-full rounded-xl border-2 border-gold-200 bg-white px-4 text-base text-ink focus:border-maroon-700 focus:outline-none disabled:bg-cream-dark disabled:text-ink/60";

export const labelClass = "mb-1 block text-sm font-semibold text-ink/80";

/** Large tappable radio-style option. */
export function OptionButton({
  selected,
  onClick,
  title,
  subtitle,
  disabled,
}: {
  selected: boolean;
  onClick: () => void;
  title: string;
  subtitle?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={`min-h-12 rounded-xl border-2 px-3 py-2 text-left transition-colors disabled:cursor-not-allowed ${
        selected
          ? "border-maroon-700 bg-maroon-50 text-maroon-900"
          : "border-gold-200 bg-white text-ink hover:border-gold-400"
      }`}
    >
      <span className="block text-base font-semibold">{title}</span>
      {subtitle && <span className="block text-sm text-ink/70">{subtitle}</span>}
    </button>
  );
}
