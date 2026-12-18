"use client";

import { motion, useReducedMotion } from "framer-motion";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { ATHLETES } from "@/config/athletes";
import { useSiteLoaded } from "@/components/site/Preloader";
import { Button } from "@/components/ui/Button";
import { SplitReveal } from "@/components/ui/motion";
import type { SiteSettings } from "@/lib/types";

const EASE = [0.16, 1, 0.3, 1] as const;
const HeroAthlete = dynamic(() => import("@/components/athlete/HeroAthlete"), { ssr: false });

export function Hero({ hero, disciplines }: { hero: SiteSettings["hero"]; disciplines: string[] }) {
  const loaded = useSiteLoaded();
  const reduce = useReducedMotion();
  const meta = ATHLETES.deadlift;
  // mount the 3D athlete after first paint so it never blocks the page
  const [show3d, setShow3d] = useState(false);
  useEffect(() => {
    const go = () => setShow3d(true);
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(go, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(go, 500);
    return () => window.clearTimeout(id);
  }, []);
  const fade = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    animate: loaded ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 1.1, delay, ease: EASE },
  });
  const supportParts = hero.support.split(".").map((s) => s.trim()).filter(Boolean);

  return (
    <section
      data-athlete="none"
      className="relative flex min-h-[calc(100svh-var(--header-h))] flex-col justify-end pt-[38svh] pb-10 lg:justify-center lg:pt-10 lg:pb-24"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[44svh] lg:inset-y-0 lg:right-0 lg:left-auto lg:h-auto lg:w-[54%]">
        <motion.div initial={{ opacity: 0 }} animate={show3d ? { opacity: 1 } : undefined} transition={{ duration: 1.6, ease: EASE }} className="absolute inset-0">
          {show3d && <HeroAthlete />}
        </motion.div>
        <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_60%_45%,transparent_55%,#080808_100%)]" />
      </div>
      <div className="container-x relative">
        <div className="max-w-[62rem]">
          <motion.div {...fade(0.1)} className="mb-6 flex items-center gap-4">
            <span className="h-px w-12 bg-ember" />
            <span className="eyebrow">{hero.eyebrow}</span>
          </motion.div>

          <SplitReveal
            as="h1"
            text={`${hero.line1}\n${hero.line2}`}
            immediate={loaded}
            delay={0.15}
            className="display text-[clamp(3.5rem,10.5vw,6.5rem)] sm:text-[clamp(4.5rem,10vw,7rem)] lg:text-[clamp(6rem,9.2vw,9.8rem)]"
            lineClasses={["", "text-ember"]}
          />

          <motion.p {...fade(0.55)} className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.78rem] font-extrabold uppercase tracking-[0.2em] text-white sm:text-sm">
            {supportParts.map((p, i) => (
              <span key={p} className="flex items-center gap-3">
                {i > 0 && <span className="h-1 w-1 rotate-45 bg-ember" aria-hidden />}
                {p}.
              </span>
            ))}
          </motion.p>

          <motion.p {...fade(0.7)} className="mt-5 max-w-xl text-base leading-relaxed text-mute sm:text-lg">
            {hero.description}
          </motion.p>

          <motion.div {...fade(0.85)} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button href="/book" size="lg" arrow>
              Start your transformation
            </Button>
            <Button href="#programs" variant="ghost" size="lg">
              Explore programs
            </Button>
          </motion.div>
        </div>

        {/* HUD — current specimen */}
        <motion.div
          {...fade(1.1)}
          aria-hidden="true"
          className="pointer-events-none absolute right-14 bottom-0 hidden w-64 text-right lg:block xl:right-24"
        >
          <div className="mb-3 ml-auto h-px w-full bg-gradient-to-l from-ember/80 to-transparent" />
          <p className="font-display text-xs font-bold tracking-[0.35em] text-mute">YOUR ATHLETE</p>
          <p className="font-display text-4xl font-extrabold uppercase">{meta.name}</p>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-ember">{meta.trait}</p>
        </motion.div>
      </div>

      {/* scroll cue */}
      <motion.div {...fade(1.2)} className="container-x mt-14 hidden items-center gap-4 lg:flex" aria-hidden="true">
        <span className="relative h-12 w-px overflow-hidden bg-white/15">
          <span className="absolute inset-0 bg-ember animate-scroll-cue" />
        </span>
        <span className="text-[0.65rem] font-bold uppercase tracking-[0.3em] text-mute">Scroll to explore</span>
      </motion.div>

      {/* discipline marquee */}
      <div className="relative mt-12 overflow-hidden border-y border-white/[0.07] py-4 lg:mt-16" aria-hidden="true">
        <div className="flex w-max animate-marquee">
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0 items-center">
              {disciplines.map((d) => (
                <span key={`${k}-${d}`} className="flex items-center">
                  <span className="display px-8 text-3xl text-white/80 sm:text-4xl">{d}</span>
                  <span className="h-2 w-2 rotate-45 bg-ember" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
