"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { cn } from "@/lib/format";
import type { Duration, PlanTier } from "@/lib/types";
import { DurationToggle, PlanCards, PlanComparison } from "./PlanCards";

export interface PricingProgram {
  slug: string;
  name: string;
  category: "youth" | "adult";
}

/** Program selector → tiers → comparison. Used on the homepage and /pricing. */
export function PricingExplorer({
  programs,
  plans,
  initial,
  compare = false,
}: {
  programs: PricingProgram[];
  plans: PlanTier[];
  initial?: string;
  compare?: boolean;
}) {
  const [slug, setSlug] = useState(initial && programs.some((p) => p.slug === initial) ? initial : (programs.find((p) => p.category === "adult")?.slug ?? programs[0]?.slug));
  const [months, setMonths] = useState<Duration>(3);
  const program = programs.find((p) => p.slug === slug) ?? programs[0];
  const tiers = useMemo(() => plans.filter((p) => p.programSlug === program?.slug).sort((a, b) => a.order - b.order), [plans, program]);
  if (!program) return null;

  return (
    <div>
      <div className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0" data-lenis-prevent>
        <div role="tablist" aria-label="Choose a program" className="flex w-max gap-2 pb-2">
          {programs.map((p) => (
            <button
              key={p.slug}
              role="tab"
              aria-selected={p.slug === program.slug}
              onClick={() => setSlug(p.slug)}
              className={cn(
                "border px-4 py-2.5 text-[0.7rem] font-extrabold uppercase tracking-[0.14em] whitespace-nowrap transition-colors",
                p.slug === program.slug ? "border-ember bg-ember text-black" : "border-white/15 text-mute hover:border-white/40 hover:text-white",
              )}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <DurationToggle value={months} onChange={setMonths} />
        <Link href={`/programs/${program.slug}`} className="text-xs font-bold uppercase tracking-[0.16em] text-mute hover:text-ember">
          About the {program.name} program →
        </Link>
      </div>

      {tiers.length ? (
        <PlanCards programSlug={program.slug} programName={program.name} plans={tiers} months={months} showToggle={false} />
      ) : (
        <p className="border border-dashed border-white/15 p-10 text-center text-mute">Plans for this program are being finalised — enquire on WhatsApp for details.</p>
      )}

      {compare && tiers.length > 1 && (
        <div className="mt-16">
          <h3 className="display mb-6 text-4xl">Compare {program.name} plans</h3>
          <PlanComparison plans={tiers} months={months} />
        </div>
      )}
      <p className="mt-6 text-xs text-mute">
        All prices in INR.
        {tiers.some((t) => Object.values(t.prices).some((v) => !v)) && " Prices marked ₹XXXX are being finalised — enquire on WhatsApp for current pricing."} Individual results vary; no outcome
        is guaranteed.
      </p>
    </div>
  );
}
