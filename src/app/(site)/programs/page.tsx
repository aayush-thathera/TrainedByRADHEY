import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { ArrowUpRight, Shield } from "@/components/ui/icons";
import { Reveal, SectionLabel, SplitReveal } from "@/components/ui/motion";
import { ATHLETES } from "@/config/athletes";
import { getPrograms } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Training Programs",
  description: "Explore youth (10–18) and adult (18+) fitness programs: weight loss, weight gain, muscle building, weight lifting, strength, HYROX, personal training, functional, endurance and mobility.",
  alternates: { canonical: "/programs" },
};

export default async function ProgramsPage() {
  const programs = await getPrograms();
  const youth = programs.filter((p) => p.category === "youth");
  const adult = programs.filter((p) => p.category === "adult");
  return (
    <>
      <section data-athlete="sprint" data-athlete-pos="hero" className="relative flex min-h-[70svh] flex-col justify-end pt-[34svh] pb-16 lg:justify-center lg:pt-20">
        <div className="container-x">
          <SectionLabel>All programs</SectionLabel>
          <SplitReveal as="h1" immediate text={"Choose your\ndiscipline."} className="display mt-6 text-[clamp(3.4rem,10vw,9rem)]" lineClasses={["", "text-ember"]} />
          <Reveal delay={0.3}>
            <p className="mt-6 max-w-xl text-lg text-mute">Every program has its own methodology, weekly structure, plans and pricing. Not sure? Book a consultation and we&apos;ll recommend one.</p>
          </Reveal>
        </div>
      </section>

      <section data-athlete="jump" data-athlete-pos="right" data-athlete-intensity="0.5" className="relative py-16">
        <div className="container-x">
          <p className="eyebrow mb-6">Category A · Youth 10–18</p>
          {youth.map((p) => (
            <Link key={p.slug} href={`/programs/${p.slug}`} className="group grid gap-8 border border-white/10 bg-coal/80 p-8 backdrop-blur-sm transition-colors hover:border-ember/60 lg:grid-cols-12 lg:p-12">
              <div className="lg:col-span-7">
                <span className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-mute">{ATHLETES[p.athlete].name} · {p.ageRange}</span>
                <h2 className="display mt-4 text-[clamp(2.6rem,6vw,5rem)]">{p.name}</h2>
                <p className="mt-2 font-display text-2xl font-bold uppercase text-ember">{p.tagline}</p>
                <p className="mt-5 max-w-xl text-mute">{p.summary}</p>
              </div>
              <div className="flex flex-col justify-between gap-6 lg:col-span-4 lg:col-start-9">
                <p className="flex gap-3 text-sm text-mute">
                  <Shield size={20} className="shrink-0 text-ember" /> Parent/guardian consent, qualified supervision, age-appropriate exercise and no unsafe heavy lifting.
                </p>
                <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-ember">
                  Explore youth program <ArrowUpRight size={14} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="relative py-16 pb-28">
        <div data-athlete="physique" data-athlete-pos="center" data-athlete-intensity="0.3" className="container-x">
          <p className="eyebrow mb-6">Category B · Adult 18+</p>
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {adult.map((p, i) => (
              <Reveal as="li" key={p.slug} delay={(i % 3) * 0.05}>
                <Link href={`/programs/${p.slug}`} className="group flex h-full min-h-80 flex-col justify-between border border-white/10 bg-coal/80 p-7 backdrop-blur-sm transition-colors hover:border-ember/60">
                  <div className="flex items-start justify-between">
                    <span className="display text-5xl text-white/10 group-hover:text-ember/40">{String(i + 1).padStart(2, "0")}</span>
                    <span className="border border-white/15 px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-[0.2em] text-mute">{ATHLETES[p.athlete].name}</span>
                  </div>
                  <div>
                    <p className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-ember">{p.tagline}</p>
                    <h2 className="display mt-2 text-4xl">{p.name}</h2>
                    <p className="mt-3 line-clamp-3 text-sm text-mute">{p.summary}</p>
                    <span className="mt-5 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em]">
                      View program <ArrowUpRight size={14} />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </ul>
          <div className="mt-16 flex flex-col items-start gap-3 sm:flex-row">
            <Button href="/book" arrow>
              Book a consultation
            </Button>
            <Button href="/pricing" variant="ghost">
              Compare pricing
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
