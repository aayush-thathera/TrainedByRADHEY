"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ATHLETES } from "@/config/athletes";
import { beastStore } from "@/components/beast/store";
import { useSite } from "@/components/site/SiteProvider";
import { ArrowUpRight, WhatsAppIcon } from "@/components/ui/icons";
import { SectionLabel } from "@/components/ui/motion";
import { waHref } from "@/lib/whatsapp";
import type { Program } from "@/lib/types";

type Card = Pick<Program, "slug" | "name" | "athlete" | "tagline" | "summary" | "frequency" | "level" | "whatsappMessage">;

export function ProgramRail({ programs }: { programs: Card[] }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const { whatsapp } = useSite();

  useEffect(() => {
    const s = section.current;
    const t = track.current;
    if (!s || !t) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const distance = () => Math.max(0, t.scrollWidth - window.innerWidth);
      const tween = gsap.to(t, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: s,
          start: "top top",
          end: () => `+=${distance()}`,
          scrub: 0.8,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
          },
        },
      });
      return () => tween.kill();
    });
    return () => mm.revert();
  }, [programs.length]);

  return (
    <section ref={section} id="programs" data-athlete="sprint" data-athlete-pos="center" data-athlete-intensity="0.45" className="relative overflow-hidden py-20 lg:flex lg:h-svh lg:flex-col lg:justify-center lg:py-0">
      <div className="container-x mb-10 flex flex-col justify-between gap-6 lg:mb-12 lg:flex-row lg:items-end">
        <div>
          <SectionLabel index="03">Adult programs · 18+</SectionLabel>
          <h2 className="display mt-6 text-[clamp(2.8rem,6.5vw,6rem)]">
            {programs.length} programs. <span className="text-ember">Zero guesswork.</span>
          </h2>
        </div>
        <div className="flex items-center gap-4 lg:w-80">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-mute">Scroll</span>
          <div className="h-px flex-1 bg-white/15">
            <div ref={bar} className="h-full origin-left scale-x-0 bg-ember" />
          </div>
        </div>
      </div>

      <div className="no-scrollbar overflow-x-auto lg:overflow-visible">
        <div ref={track} className="flex w-max snap-x snap-mandatory gap-4 px-4 sm:px-8 lg:snap-none lg:gap-6 lg:px-14">
          {programs.map((p, i) => (
            <article
              key={p.slug}
              onPointerEnter={() => beastStore.set({ hover: p.athlete })}
              onPointerLeave={() => beastStore.set({ hover: null })}
              className="group relative flex h-[470px] w-[82vw] max-w-[400px] shrink-0 snap-start flex-col justify-between overflow-hidden border border-white/10 bg-coal/75 p-7 backdrop-blur-md transition-[border-color,transform] duration-500 hover:-translate-y-2 hover:border-ember/60 sm:w-[400px] lg:h-[58vh] lg:max-h-[560px] lg:min-h-[460px]"
            >
              <div aria-hidden className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-ember transition-transform duration-500 group-hover:scale-x-100" />
              <div className="flex items-start justify-between">
                <span className="display text-6xl text-white/10 transition-colors duration-500 group-hover:text-ember/40">{String(i + 1).padStart(2, "0")}</span>
                <span className="border border-white/15 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.2em] text-mute">
                  {ATHLETES[p.athlete].name}
                </span>
              </div>
              <div>
                <p className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-ember">{p.tagline}</p>
                <h3 className="display mt-3 text-[2.8rem]">{p.name}</h3>
                <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-mute">{p.summary}</p>
                <p className="mt-4 text-xs text-white/70">
                  {p.frequency} · {p.level}
                </p>
                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
                  <Link href={`/programs/${p.slug}`} className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] after:absolute after:inset-0 hover:text-ember">
                    Explore program <ArrowUpRight size={14} />
                  </Link>
                  <a
                    href={waHref(whatsapp, p.whatsappMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Enquire about ${p.name} on WhatsApp`}
                    className="relative z-10 grid h-10 w-10 place-items-center rounded-full border border-white/15 text-mute transition-colors hover:border-[#25D366] hover:text-[#25D366]"
                  >
                    <WhatsAppIcon size={18} />
                  </a>
                </div>
              </div>
            </article>
          ))}
          <div className="flex w-[70vw] max-w-[360px] shrink-0 snap-start flex-col justify-center gap-5 p-7 sm:w-[360px]">
            <p className="display text-4xl">Not sure where to start?</p>
            <p className="text-sm text-mute">Book a consultation and we&apos;ll recommend the right program after assessing your goals.</p>
            <Link href="/book" className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-ember">
              Book consultation <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
