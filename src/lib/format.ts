/** Indian digit grouping: 1250000 -> "₹12,50,000". */
export function formatINR(amount: number): string {
  const rounded = Math.round(Math.abs(amount));
  const digits = String(rounded);
  const lastThree = digits.slice(-3);
  const rest = digits.slice(0, -3);
  const grouped = rest ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + lastThree : lastThree;
  return `${amount < 0 ? "-" : ""}₹${grouped}`;
}

function trimDecimals(value: number, decimals: number): string {
  const fixed = value.toFixed(decimals);
  return fixed.includes(".") ? fixed.replace(/\.?0+$/, "") : fixed;
}

/** Short lakh/crore label: 1250000 -> "₹12.5 lakh", 12000000 -> "₹1.2 crore". */
export function formatLakhCrore(amount: number): string {
  const sign = amount < 0 ? "-" : "";
  const abs = Math.abs(amount);
  if (abs >= 1_00_00_000) return `${sign}₹${trimDecimals(abs / 1_00_00_000, 2)} crore`;
  if (abs >= 1_00_000) return `${sign}₹${trimDecimals(abs / 1_00_000, 1)} lakh`;
  return formatINR(amount);
}

/** "2027-02-14" -> "14 Feb 2027" (timezone-safe). */
export function formatDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${d} ${months[m - 1]} ${y}`;
}

export function formatPercent(value: number): string {
  return `${trimDecimals(value, 1)}%`;
}
