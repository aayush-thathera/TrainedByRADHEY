"use client";

import { ATHLETES, ATHLETE_ORDER } from "@/config/athletes";
import { beastStore, useBeast } from "@/components/beast/store";
import { Button } from "@/components/ui/Button";
import { Reveal, SectionLabel } from "@/components/ui/motion";
import { ScrubText } from "@/components/ui/ScrubText";
import { cn } from "@/lib/format";
import type { TitledText } from "@/lib/types";

export function BrandIntro({ brand, pillars }: { brand: string; pillars: TitledText[] }) {
  const hover = useBeast((s) => s.hover);
  return (
    <section id="brand" className="section-y relative">
      <div data-athlete="overhead" data-athlete-pos="left" className="container-x grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7 lg:col-start-6">
          <SectionLabel index="01">The {brand} standard</SectionLabel>
          <ScrubText
            className="display mt-8 text-[clamp(2.4rem,5.6vw,5.2rem)] leading-[0.95]"
            text="We don't sell workouts. We build athletes — through structured coaching, measurable progress and relentless consistency."
            accent={["athletes", "consistency"]}
          />
          <Reveal className="mt-10 grid gap-8 sm:grid-cols-2">
            <p className="text-mute leading-relaxed">
              Every member starts with an assessment, follows a structured plan and is coached on technique in every supervised session. Progress is measured, reviewed and acted on.
            </p>
            <p className="text-mute leading-relaxed">
              No crash diets. No guaranteed numbers. No shortcuts. Just honest coaching, intelligent programming and the discipline to show up — the way real transformations are built.
            </p>
          </Reveal>
          <Reveal className="mt-10" delay={0.1}>
            <Button href="/about" variant="ghost" arrow>
              Our philosophy
            </Button>
          </Reveal>
        </div>
      </div>

      {/* Pantheon */}
      <div data-athlete="overhead" data-athlete-pos="center" data-athlete-intensity="0.6" className="container-x mt-28 lg:mt-40">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <Reveal>
            <p className="eyebrow mb-4">Six athletes · Six disciplines</p>
            <h2 className="display text-[clamp(2.6rem,6vw,5.5rem)]">
              Find your <span className="text-ember">athlete</span> within.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="max-w-sm text-mute">Every program is led by an athlete who embodies its demands. Hover or tap to bring one forward.</p>
          </Reveal>
        </div>
        <ul className="mt-12 grid grid-cols-2 border-t border-l border-white/[0.08] md:grid-cols-3 lg:grid-cols-6">
          {ATHLETE_ORDER.map((a, i) => {
            const m = ATHLETES[a];
            const active = hover === a;
            return (
              <li key={a} className="border-r border-b border-white/[0.08]">
                <button
                  type="button"
                  onPointerEnter={() => beastStore.set({ hover: a })}
                  onPointerLeave={() => beastStore.set({ hover: null })}
                  onFocus={() => beastStore.set({ hover: a })}
                  onBlur={() => beastStore.set({ hover: null })}
                  onClick={() => beastStore.set({ hover: hover === a ? null : a })}
                  className={cn(
                    "group flex h-full min-h-44 w-full flex-col justify-between p-5 text-left transition-colors duration-500 sm:min-h-56 sm:p-6",
                    active ? "bg-ember text-black" : "bg-ink/40 hover:bg-white/[0.03]",
                  )}
                  aria-pressed={active}
                >
                  <span className={cn("font-display text-sm font-bold", active ? "text-black/60" : "text-mute")}>{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="display block text-4xl sm:text-5xl">{m.name}</span>
                    <span className={cn("mt-2 block text-[0.68rem] font-bold uppercase tracking-[0.18em]", active ? "text-black" : "text-ember")}>{m.trait}</span>
                    <span className={cn("mt-2 block text-xs", active ? "text-black/70" : "text-mute")}>{m.virtue}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
          {pillars.map((p) => (
            <li key={p.title} className="flex items-baseline gap-3">
              <span className="font-display text-lg font-extrabold uppercase">{p.title}</span>
              <span className="text-sm text-mute">{p.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
