import { formatPercent } from "@/lib/format";

/** Shows the user's share (%) against a typical min-max range on a shared 0..scaleMax axis. */
export function RangeBar({
  label,
  share,
  range,
  scaleMax,
}: {
  label: string;
  share: number;
  range: [number, number];
  scaleMax: number;
}) {
  const [min, max] = range;
  const pos = (v: number) => `${Math.min(100, (v / scaleMax) * 100)}%`;
  const state = share < min ? "under" : share > max ? "over" : "within";
  const markerColor = state === "within" ? "#2f855a" : state === "over" ? "#c53030" : "#d69e2e";

  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <span className="font-semibold">{label}</span>
        <span className="text-sm" style={{ color: markerColor }}>
          {formatPercent(share)}
          {state !== "within" && (state === "over" ? " ▲" : " ▼")}
        </span>
      </div>
      <div className="relative h-4 rounded-full bg-cream-dark" role="img" aria-label={`${label}: your share ${formatPercent(share)}, typical ${min}-${max}%`}>
        <div className="absolute inset-y-0 rounded-full bg-gold-300" style={{ left: pos(min), width: `calc(${pos(max)} - ${pos(min)})` }} />
        <div
          className="absolute top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow"
          style={{ left: pos(share), backgroundColor: markerColor }}
        />
      </div>
      <p className="mt-1 text-xs text-ink/60">
        Typical {min}–{max}%
      </p>
    </div>
  );
}
