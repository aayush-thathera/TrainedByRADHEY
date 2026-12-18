"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Shield } from "@/components/ui/icons";
import { Reveal, SectionLabel } from "@/components/ui/motion";
import { cn } from "@/lib/format";
import type { NavProgram } from "@/components/site/SiteProvider";

const YOUTH_POINTS = ["Athletic development", "Mobility & flexibility", "Bodyweight fitness", "Coordination & balance", "Sports conditioning", "Healthy lifestyle education"];

export function AgePaths({ adult }: { adult: NavProgram[] }) {
  const [active, setActive] = useState<"youth" | "adult" | null>(null);
  return (
    <section id="paths" data-athlete="jump" data-athlete-pos="center" data-athlete-intensity="0.3" className="section-y relative">
      <div className="container-x">
        <SectionLabel index="02">Choose your path</SectionLabel>
        <Reveal>
          <h2 className="display mt-6 text-[clamp(2.8rem,7vw,6.5rem)]">
            Two paths. <span className="text-outline">One standard.</span>
          </h2>
        </Reveal>

        <div className="mt-14 flex flex-col gap-4 lg:h-[640px] lg:flex-row">
          {/* YOUTH */}
          <article
            onPointerEnter={() => setActive("youth")}
            onPointerLeave={() => setActive(null)}
            className={cn(
              "group relative flex flex-col justify-between overflow-hidden border border-white/10 bg-coal/70 p-7 backdrop-blur-sm transition-[flex-grow,border-color] duration-700 ease-[var(--ease-expo)] sm:p-10",
              active === "youth" ? "lg:grow-[1.5] border-ember/50" : active === "adult" ? "lg:grow-[0.8]" : "lg:grow",
              "lg:basis-0",
            )}
          >
            <span aria-hidden className="display pointer-events-none absolute -right-4 -bottom-10 text-[16rem] leading-none text-white/[0.04] transition-colors duration-700 group-hover:text-ember/10 sm:text-[20rem]">
              10–18
            </span>
            <div className="relative">
              <p className="eyebrow">Category A · Ages 10–18</p>
              <h3 className="display mt-5 text-5xl sm:text-6xl">Youth fitness</h3>
              <p className="mt-3 font-display text-2xl font-bold uppercase text-ember">Build strong foundations.</p>
              <ul className="mt-7 grid max-w-lg grid-cols-1 gap-x-6 gap-y-2 text-sm text-mute sm:grid-cols-2">
                {YOUTH_POINTS.map((p) => (
                  <li key={p} className="flex items-center gap-2">
                    <span className="h-1 w-3 bg-ember" /> {p}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative mt-10">
              <p className="mb-6 flex items-start gap-2 text-xs text-mute">
                <Shield size={16} className="mt-0.5 shrink-0 text-ember" />
                Parent/guardian consent · Qualified supervision · Age-appropriate exercise · No unsafe heavy lifting
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button href="/programs/youth-fitness" arrow>
                  Youth program
                </Button>
                <Button href="/youth/enquiry" variant="ghost">
                  Parent enquiry
                </Button>
              </div>
            </div>
          </article>

          {/* ADULT */}
          <article
            onPointerEnter={() => setActive("adult")}
            onPointerLeave={() => setActive(null)}
            className={cn(
              "group relative flex flex-col justify-between overflow-hidden border border-white/10 bg-coal/70 p-7 backdrop-blur-sm transition-[flex-grow,border-color] duration-700 ease-[var(--ease-expo)] sm:p-10",
              active === "adult" ? "lg:grow-[1.5] border-ember/50" : active === "youth" ? "lg:grow-[0.8]" : "lg:grow",
              "lg:basis-0",
            )}
          >
            <span aria-hidden className="display pointer-events-none absolute -right-4 -bottom-10 text-[16rem] leading-none text-white/[0.04] transition-colors duration-700 group-hover:text-ember/10 sm:text-[20rem]">
              18+
            </span>
            <div className="relative">
              <p className="eyebrow">Category B · Ages 18+</p>
              <h3 className="display mt-5 text-5xl sm:text-6xl">Adult fitness</h3>
              <p className="mt-3 font-display text-2xl font-bold uppercase text-ember">Transform your performance.</p>
              <ul className="mt-7 flex max-w-xl flex-wrap gap-2">
                {adult.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/programs/${p.slug}`} className="inline-block border border-white/15 px-3 py-1.5 text-[0.7rem] font-bold uppercase tracking-[0.12em] text-mute transition-colors hover:border-ember hover:text-white">
                      {p.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative mt-10 flex flex-col gap-3 sm:flex-row">
              <Button href="#programs" arrow>
                Explore programs
              </Button>
              <Button href="/book" variant="ghost">
                Book consultation
              </Button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
