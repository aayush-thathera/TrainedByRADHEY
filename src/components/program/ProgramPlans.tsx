"use client";

import { useState } from "react";
import { DurationToggle, PlanCards, PlanComparison } from "@/components/pricing/PlanCards";
import type { Duration, PlanTier } from "@/lib/types";

export function ProgramPlans({ programSlug, programName, plans }: { programSlug: string; programName: string; plans: PlanTier[] }) {
  const [months, setMonths] = useState<Duration>(3);
  if (!plans.length)
    return <p className="border border-dashed border-white/15 p-10 text-center text-mute">Plans for this program are being finalised — enquire on WhatsApp for details.</p>;
  return (
    <div>
      <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <DurationToggle value={months} onChange={setMonths} />
        <p className="text-xs text-mute">Prices in INR · session totals approximate (4 weeks/month)</p>
      </div>
      <PlanCards programSlug={programSlug} programName={programName} plans={plans} months={months} showToggle={false} />
      {plans.length > 1 && (
        <div className="mt-16">
          <h3 className="display mb-6 text-4xl">Compare plans</h3>
          <PlanComparison plans={plans} months={months} />
        </div>
      )}
    </div>
  );
}
