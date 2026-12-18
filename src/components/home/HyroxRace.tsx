"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { Button, WhatsAppButton } from "@/components/ui/Button";
import { Reveal, SectionLabel } from "@/components/ui/motion";

export const HYROX_STATIONS = [
  { name: "SkiErg", spec: "1,000 m", cue: "Hip-driven pulls, steady rhythm." },
  { name: "Sled Push", spec: "50 m", cue: "Low body angle, short powerful steps." },
  { name: "Sled Pull", spec: "50 m", cue: "Hand-over-hand, manage the rope." },
  { name: "Burpee Broad Jumps", spec: "80 m", cue: "Sustainable rhythm, efficient landings." },
  { name: "Rowing", spec: "1,000 m", cue: "Legs-body-arms. Control your split." },
  { name: "Farmers Carry", spec: "200 m", cue: "Tall posture, quick steady steps." },
  { name: "Sandbag Lunges", spec: "100 m", cue: "Stable bag, consistent stride." },
  { name: "Wall Balls", spec: "100 reps", cue: "Full depth, accurate target, smart breaks." },
];

export function HyroxRace({ whatsappMessage }: { whatsappMessage: string }) {
  const ref = useRef<HTMLOListElement>(null);
  const line = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !line.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(line.current, { scaleY: 1 });
        return;
      }
      gsap.fromTo(line.current, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 65%", end: "bottom 65%", scrub: true } });
      el.querySelectorAll("[data-station]").forEach((s) => {
        gsap.fromTo(
          s,
          { opacity: 0.25 },
          { opacity: 1, scrollTrigger: { trigger: s, start: "top 70%", end: "top 50%", scrub: true } },
        );
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section id="hyrox" className="section-y relative">
      <div data-athlete="hybrid" data-athlete-pos="right" data-athlete-intensity="0.45" className="container-x grid gap-14 lg:grid-cols-12">
        <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
          <SectionLabel index="06">HYROX performance</SectionLabel>
          <Reveal>
            <h2 className="display mt-6 text-[clamp(3rem,7vw,6.5rem)]">
              8 runs.
              <br />8 stations.
              <br />
              <span className="text-ember">One finish line.</span>
            </h2>
            <p className="mt-6 max-w-md text-mute">
              Specialised race preparation: running endurance, station technique, compromised running, pacing strategy and recovery — for first-timers and competitors.
            </p>
          </Reveal>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
            <Button href="/programs/hyrox-training" arrow>
              HYROX program
            </Button>
            <WhatsAppButton message={whatsappMessage} />
          </div>
          <p className="mt-6 max-w-md text-[0.7rem] leading-relaxed text-mute/80">
            Standard race format shown. Weights vary by division — check the official rulebook. HYROX is a trademark of its respective owner; we are an independent training provider.
          </p>
        </div>

        <ol ref={ref} className="relative lg:col-span-6 lg:col-start-7">
          <div aria-hidden className="absolute top-2 bottom-2 left-[19px] w-px bg-white/10">
            <div ref={line} className="h-full w-full origin-top bg-ember" />
          </div>
          {HYROX_STATIONS.map((s, i) => (
            <li key={s.name} data-station className="relative pb-2">
              <div className="flex items-center gap-5 py-3">
                <span className="relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/15 bg-ink text-[0.6rem] font-extrabold tracking-wider text-mute">
                  RUN
                </span>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-mute">1 km run</span>
              </div>
              <div className="flex gap-5 py-3">
                <span className="relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ember font-display text-base font-extrabold text-black">
                  {i + 1}
                </span>
                <div className="flex-1 border-b border-white/[0.08] pb-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <h3 className="display text-4xl sm:text-5xl">{s.name}</h3>
                    <span className="font-display text-xl font-bold text-ember">{s.spec}</span>
                  </div>
                  <p className="mt-2 text-sm text-mute">{s.cue}</p>
                </div>
              </div>
            </li>
          ))}
          <li className="relative flex items-center gap-5 pt-3">
            <span className="relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ember bg-ink text-ember">
              ✓
            </span>
            <span className="display text-3xl">Finish</span>
          </li>
        </ol>
      </div>
    </section>
  );
}
