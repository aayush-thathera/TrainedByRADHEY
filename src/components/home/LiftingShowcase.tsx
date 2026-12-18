"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Button, WhatsAppButton } from "@/components/ui/Button";
import { Reveal, SectionLabel } from "@/components/ui/motion";
import { cn } from "@/lib/format";

const LIFTS = [
  { name: "Squat", muscles: "Quads · Glutes · Adductors · Trunk", cues: ["Brace before you descend", "Knees track in line with toes", "Drive the floor away"] },
  { name: "Deadlift", muscles: "Glutes · Hamstrings · Back · Grip", cues: ["Bar over mid-foot", "Pull the slack out of the bar", "Push the floor — hips and shoulders rise together"] },
  { name: "Bench press", muscles: "Chest · Triceps · Front delts", cues: ["Shoulder blades set and stable", "Feet planted, use leg drive", "Controlled touch, press back and up"] },
  { name: "Overhead press", muscles: "Shoulders · Triceps · Upper back", cues: ["Squeeze glutes, brace the trunk", "Keep the bar path close", "Finish with your head through"] },
];
const PILLARS = ["Strength programming", "Proper lifting mechanics", "Mobility & injury prevention", "Performance tracking"];

export function LiftingShowcase({ whatsappMessage }: { whatsappMessage: string }) {
  const [active, setActive] = useState(0);
  return (
    <section id="lifting" className="section-y relative">
      <div data-athlete="deadlift" data-athlete-pos="left" className="container-x grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7 lg:col-start-6">
          <SectionLabel index="05">Weight lifting</SectionLabel>
          <Reveal>
            <h2 className="display mt-6 text-[clamp(3rem,7.5vw,7rem)]">
              Master the <span className="text-ember">big four.</span>
            </h2>
            <p className="mt-5 max-w-xl text-mute">Technique-first barbell coaching. Learn the lifts properly, then build serious strength with structured, progressive programming.</p>
          </Reveal>

          <ul className="mt-12 border-t border-white/10">
            {LIFTS.map((l, i) => (
              <li key={l.name} className="border-b border-white/10">
                <button
                  type="button"
                  onPointerEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => setActive(i)}
                  aria-expanded={active === i}
                  className="group flex w-full items-baseline gap-6 py-5 text-left"
                >
                  <span className={cn("font-display text-base font-bold transition-colors", active === i ? "text-ember" : "text-mute")}>{String(i + 1).padStart(2, "0")}</span>
                  <span className={cn("display text-5xl transition-colors duration-300 sm:text-6xl", active === i ? "text-white" : "text-white/25 group-hover:text-white/60")}>{l.name}</span>
                </button>
                <AnimatePresence initial={false}>
                  {active === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="grid gap-6 pb-7 pl-12 sm:grid-cols-2">
                        <div>
                          <p className="label">Coaching cues</p>
                          <ul className="space-y-2">
                            {l.cues.map((c) => (
                              <li key={c} className="flex gap-3 text-sm">
                                <span className="mt-2 h-px w-4 shrink-0 bg-ember" /> {c}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="label">Primary muscles</p>
                          <p className="text-sm text-mute">{l.muscles}</p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            ))}
          </ul>

          <ul className="mt-10 flex flex-wrap gap-2">
            {PILLARS.map((p) => (
              <li key={p} className="border border-white/15 px-3 py-2 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-mute">
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Button href="/programs/weight-lifting" arrow>
              Weight lifting program
            </Button>
            <WhatsAppButton message={whatsappMessage} />
          </div>
        </div>
      </div>
    </section>
  );
}
