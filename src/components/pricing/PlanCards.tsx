"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { useSite } from "@/components/site/SiteProvider";
import { WhatsAppButton } from "@/components/ui/Button";
import { Check } from "@/components/ui/icons";
import { cn, formatINR, monthsLabel, priceKey, PRICE_PLACEHOLDER, totalSessions } from "@/lib/format";
import { DURATIONS, type Duration, type PlanTier } from "@/lib/types";
import { planMessage } from "@/lib/whatsapp";
import { BuyButton } from "./BuyButton";

export function DurationToggle({ value, onChange }: { value: Duration; onChange: (d: Duration) => void }) {
  return (
    <div role="radiogroup" aria-label="Membership duration" className="inline-flex border border-white/15 p-1">
      {DURATIONS.map((d) => (
        <button
          key={d}
          role="radio"
          aria-checked={value === d}
          onClick={() => onChange(d)}
          className={cn(
            "px-4 py-2.5 text-[0.7rem] font-extrabold uppercase tracking-[0.16em] transition-colors sm:px-5",
            value === d ? "bg-ember text-black" : "text-mute hover:text-white",
          )}
        >
          {d} {d === 1 ? "month" : "months"}
        </button>
      ))}
    </div>
  );
}

export function PlanCards({
  programSlug,
  programName,
  plans,
  initialMonths = 3,
  showToggle = true,
  months: controlled,
}: {
  programSlug: string;
  programName: string;
  plans: PlanTier[];
  initialMonths?: Duration;
  showToggle?: boolean;
  months?: Duration;
}) {
  const [own, setOwn] = useState<Duration>(initialMonths);
  const months = controlled ?? own;
  const { razorpay } = useSite();

  return (
    <div>
      {showToggle && (
        <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <DurationToggle value={months} onChange={setOwn} />
          <p className="text-xs text-mute">Prices in INR. Session counts are approximate (4 weeks per month).</p>
        </div>
      )}
      <div className="grid gap-5 lg:grid-cols-3">
        {plans.map((p) => {
          const price = p.prices[priceKey(months)];
          const priced = typeof price === "number" && price > 0;
          return (
            <article
              key={p._id}
              className={cn(
                "relative flex flex-col border bg-coal/85 p-7 backdrop-blur-md transition-colors sm:p-8",
                p.featured ? "border-ember/70 shadow-[0_30px_80px_-40px_rgba(255,107,0,0.6)]" : "border-white/10 hover:border-white/25",
              )}
            >
              {p.featured && (
                <span className="absolute -top-3 left-7 bg-ember px-3 py-1 text-[0.62rem] font-extrabold uppercase tracking-[0.2em] text-black">Recommended</span>
              )}
              <h3 className="display text-4xl">{p.name}</h3>
              <p className="mt-2 min-h-10 text-sm text-mute">{p.tagline}</p>

              <div className="mt-6 border-y border-white/10 py-6">
                <AnimatePresence mode="wait">
                  <motion.div key={`${months}-${price}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
                    <p className="flex items-baseline gap-2">
                      <span className={cn("display text-6xl", !priced && "text-white/70")}>{priced ? formatINR(price) : PRICE_PLACEHOLDER}</span>
                    </p>
                    <p className="mt-1 text-xs font-bold uppercase tracking-[0.16em] text-mute">
                      {monthsLabel(months)} · {priced ? "one-time payment" : "price on enquiry"}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <dl className="mt-6 space-y-3 text-sm">
                {[
                  ["Duration", monthsLabel(months)],
                  ["Sessions", `${p.sessionsPerWeek}× per week · ≈${totalSessions(p.sessionsPerWeek, months)} total`],
                  ["Session length", p.sessionLength],
                  ["Format", p.format],
                  ["Coaching support", p.coachingSupport],
                  ["Progress tracking", p.progressTracking],
                ].map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-3">
                    <dt className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-mute">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-6">
                <p className="label">Included</p>
                <ul className="space-y-2 text-sm">
                  {p.includes.map((i) => (
                    <li key={i} className="flex gap-2.5">
                      <Check size={16} className="mt-0.5 shrink-0 text-ember" /> {i}
                    </li>
                  ))}
                </ul>
              </div>
              {p.benefits.length > 0 && (
                <div className="mt-5">
                  <p className="label">Plan benefits</p>
                  <ul className="space-y-1.5 text-sm text-mute">
                    {p.benefits.map((b) => (
                      <li key={b}>— {b}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-auto space-y-3 pt-8">
                {priced && razorpay && <BuyButton planId={p._id} months={months} label={`Buy · ${formatINR(price)}`} />}
                <WhatsAppButton message={planMessage(programName, p.name, months, price)} variant={priced && razorpay ? "ghost" : "primary"} className="w-full">
                  Enquire on WhatsApp
                </WhatsAppButton>
                <Link
                  href={`/book?program=${programSlug}&plan=${encodeURIComponent(p.name)}`}
                  className="block text-center text-[0.7rem] font-bold uppercase tracking-[0.16em] text-mute transition-colors hover:text-white"
                >
                  Or book a consultation →
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

/** Side-by-side comparison table for one program's tiers. */
export function PlanComparison({ plans, months }: { plans: PlanTier[]; months: Duration }) {
  // Resolve "Everything in <previous tier>" so each column shows its real inclusions.
  const inherits = (s: string) => /^everything in/i.test(s);
  const effective: Set<string>[] = [];
  plans.forEach((p, i) => {
    const set = new Set<string>();
    if (i > 0 && p.includes.some(inherits)) effective[i - 1].forEach((v) => set.add(v));
    p.includes.filter((x) => !inherits(x)).forEach((v) => set.add(v));
    effective.push(set);
  });
  const features = Array.from(new Set(effective.flatMap((s) => Array.from(s))));
  const rows: [string, (p: PlanTier) => React.ReactNode][] = [
    ["Price", (p) => formatINR(p.prices[priceKey(months)])],
    ["Sessions / week", (p) => p.sessionsPerWeek],
    ["Total sessions (≈)", (p) => totalSessions(p.sessionsPerWeek, months)],
    ["Session length", (p) => p.sessionLength],
    ["Format", (p) => p.format],
    ["Coaching support", (p) => p.coachingSupport],
    ["Progress tracking", (p) => p.progressTracking],
  ];
  return (
    <div className="overflow-x-auto border border-white/10 bg-coal/80 backdrop-blur-md" data-lenis-prevent>
      <table className="w-full min-w-[720px] text-left text-sm">
        <caption className="sr-only">Plan comparison for {monthsLabel(months)}</caption>
        <thead>
          <tr className="border-b border-white/10">
            <th scope="col" className="p-5 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-mute">
              {monthsLabel(months)}
            </th>
            {plans.map((p) => (
              <th key={p._id} scope="col" className={cn("p-5 font-display text-2xl font-extrabold uppercase", p.featured && "text-ember")}>
                {p.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, fn]) => (
            <tr key={label} className="border-b border-white/[0.06]">
              <th scope="row" className="p-5 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-mute">
                {label}
              </th>
              {plans.map((p) => (
                <td key={p._id} className="p-5">
                  {fn(p)}
                </td>
              ))}
            </tr>
          ))}
          {features.map((f) => (
            <tr key={f} className="border-b border-white/[0.06]">
              <th scope="row" className="p-5 font-normal text-white/80">
                {f}
              </th>
              {plans.map((p, pi) => (
                <td key={p._id} className="p-5">
                  {effective[pi].has(f) ? (
                    <Check size={18} className="text-ember" aria-label="Included" />
                  ) : (
                    <span className="text-mute" aria-label="Not included">—</span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
