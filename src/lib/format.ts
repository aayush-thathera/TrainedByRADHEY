const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

/** Placeholder until the owner sets a real price. */
export const PRICE_PLACEHOLDER = "₹XXXX";

export function formatINR(amount: number | null | undefined) {
  return typeof amount === "number" && amount > 0 ? inr.format(amount) : PRICE_PLACEHOLDER;
}

export function formatDate(iso: string | null | undefined, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString("en-IN", opts);
}

export function monthsLabel(m: number) {
  return m === 12 ? "12 months" : `${m} month${m > 1 ? "s" : ""}`;
}

export function priceKey(m: number) {
  return `m${m}` as "m1" | "m3" | "m6" | "m12";
}

/** Approximate total sessions over a duration (4 weeks per month basis). */
export function totalSessions(perWeek: number, months: number) {
  return perWeek * 4 * months;
}

export function daysUntil(iso: string) {
  return Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000);
}

export function cn(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

/**
 * Column classes for a tiled `gap-px` grid so it never leaves empty (lighter) cells:
 * picks 3 or 4 columns on desktop and stretches the last tile over any leftover space.
 */
export function tileGrid(count: number) {
  const lg = count % 3 === 0 ? 3 : count % 4 === 0 ? 4 : 3;
  const lgRem = count % lg;
  const smOdd = count % 2 === 1;
  const list = cn("sm:grid-cols-2", lg === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3");
  const last = cn(smOdd && "sm:col-span-2", lgRem === 1 ? "lg:col-span-3" : lgRem === 2 ? "lg:col-span-2" : smOdd && "lg:col-span-1");
  return { list, item: (i: number) => (i === count - 1 ? last : "") };
}
