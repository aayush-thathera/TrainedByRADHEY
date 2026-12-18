"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Button, WhatsAppButton } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/motion";
import { cn } from "@/lib/format";
import type { PlanTier, Program } from "@/lib/types";

type G = Pick<Program, "slug" | "name" | "athlete" | "headline" | "summary" | "focus" | "whatsappMessage">;

export function GoalSwitch({ lose, gain, plans }: { lose: G; gain: G; plans: PlanTier[] }) {
  const [goal, setGoal] = useState<"lose" | "gain">("lose");
  const p = goal === "lose" ? lose : gain;
  const tiers = plans.filter((t) => t.programSlug === p.slug);

  // Nudge the 3D director so the athlete switches immediately.
  useEffect(() => {
    window.dispatchEvent(new Event("scroll"));
  }, [goal]);

  return (
    <section id="goals" data-athlete={p.athlete} data-athlete-pos="right" className="section-y relative">
      <div className="container-x grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SectionLabel index="04">Body composition</SectionLabel>
          <h2 className="display mt-6 text-[clamp(3rem,8vw,7.5rem)]">
            <span className={cn("transition-colors duration-500", goal === "lose" ? "text-white" : "text-white/20")}>Lose fat.</span>
            <br />
            <span className={cn("transition-colors duration-500", goal === "gain" ? "text-white" : "text-white/20")}>Gain mass.</span>
          </h2>

          <div role="tablist" aria-label="Choose your goal" className="mt-10 inline-flex border border-white/15 p-1">
            {(["lose", "gain"] as const).map((g) => (
              <button
                key={g}
                role="tab"
                aria-selected={goal === g}
                aria-controls="goal-panel"
                onClick={() => setGoal(g)}
                className={cn(
                  "px-5 py-3 text-xs font-extrabold uppercase tracking-[0.18em] transition-colors sm:px-7",
                  goal === g ? "bg-ember text-black" : "text-mute hover:text-white",
                )}
              >
                {g === "lose" ? "Weight loss" : "Weight gain"}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={p.slug}
              id="goal-panel"
              role="tabpanel"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="mt-10"
            >
              <p className="font-display text-3xl font-bold uppercase leading-tight">{p.headline}</p>
              <p className="mt-4 max-w-xl text-mute">{p.summary}</p>
              <ol className="mt-8 grid gap-x-8 sm:grid-cols-2">
                {p.focus.items.slice(0, 6).map((f, i) => (
                  <li key={f.title} className="flex gap-4 border-b border-white/[0.08] py-4">
                    <span className="font-display text-sm font-bold text-ember">{String(i + 1).padStart(2, "0")}</span>
                    <span>
                      <span className="block font-bold">{f.title}</span>
                      <span className="mt-1 block text-sm text-mute">{f.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
              {tiers.length > 0 && (
                <p className="mt-8 text-xs font-bold uppercase tracking-[0.16em] text-mute">
                  Plans: <span className="text-white">{tiers.map((t) => t.name).join(" · ")}</span>
                </p>
              )}
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button href={`/programs/${p.slug}`} arrow>
                  {p.name} program
                </Button>
                <WhatsAppButton message={p.whatsappMessage} />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
