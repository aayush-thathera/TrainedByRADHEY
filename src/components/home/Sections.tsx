import Image from "next/image";
import { Button, WhatsAppButton } from "@/components/ui/Button";
import { ClawMark } from "@/components/ui/icons";
import { ClipReveal, Reveal, SectionLabel, SplitReveal } from "@/components/ui/motion";
import { WA_MESSAGES } from "@/config/site";
import type { Testimonial, TitledText, Trainer, Transformation } from "@/lib/types";
import { Faq } from "./Faq";

export function isPlaceholder(v: string) {
  return /^\[.*\]$/.test(v.trim());
}

/** Use next/image optimisation for Cloudinary; local uploads are served as-is. */
export function SmartImage({ src, alt, className, sizes, priority }: { src: string; alt: string; className?: string; sizes?: string; priority?: boolean }) {
  return <Image src={src} alt={alt} fill sizes={sizes ?? "(min-width: 1024px) 50vw, 100vw"} className={className} unoptimized={src.startsWith("/api/media")} priority={priority} />;
}

export function WhyUs({ items }: { items: TitledText[] }) {
  return (
    <section id="why" data-athlete="overhead" data-athlete-pos="center" data-athlete-intensity="0.3" className="section-y relative">
      <div className="container-x">
        <SectionLabel index="07">Why choose us</SectionLabel>
        <SplitReveal text={"Coaching you can\ntrust your body with."} className="display mt-6 text-[clamp(2.8rem,6.5vw,6rem)]" lineClasses={["", "text-outline"]} />
        <ul className="mt-16 grid border-t border-l border-white/[0.08] sm:grid-cols-2 lg:grid-cols-3">
          {items.map((w, i) => (
            <Reveal as="li" key={w.title} delay={(i % 3) * 0.08} className="group relative border-r border-b border-white/[0.08] bg-ink/50 p-8 backdrop-blur-sm transition-colors duration-500 hover:bg-coal lg:p-10">
              <span className="font-display text-sm font-bold text-ember">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-10 font-display text-3xl font-extrabold uppercase leading-none">{w.title}</h3>
              <p className="mt-4 text-sm leading-relaxed text-mute">{w.text}</p>
              <span aria-hidden className="absolute bottom-0 left-0 h-0.5 w-0 bg-ember transition-all duration-500 group-hover:w-full" />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Method({ steps }: { steps: { step: string; title: string; text: string }[] }) {
  return (
    <section id="method" className="section-y relative">
      <div data-athlete="jump" data-athlete-pos="right" className="container-x grid gap-14 lg:grid-cols-12">
        <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
          <SectionLabel index="08">Training methodology</SectionLabel>
          <SplitReveal text={"Assess.\nPlan. Train.\nMeasure."} className="display mt-6 text-[clamp(3rem,7vw,6.5rem)]" highlight={["measure."]} />
          <Reveal>
            <p className="mt-6 max-w-md text-mute">A simple, repeatable system — applied with rigour to every member, every program and every block.</p>
          </Reveal>
        </div>
        <ol className="lg:col-span-6 lg:col-start-7">
          {steps.map((s, i) => (
            <Reveal as="li" key={s.step} delay={i * 0.05} className="grid grid-cols-[auto_1fr] gap-6 border-b border-white/10 py-10 first:pt-0">
              <span className="display text-7xl text-transparent [-webkit-text-stroke:1.5px_var(--color-ember)]">{s.step}</span>
              <div className="pt-2">
                <h3 className="font-display text-3xl font-extrabold uppercase">{s.title}</h3>
                <p className="mt-3 leading-relaxed text-mute">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Transformations({ items }: { items: Transformation[] }) {
  return (
    <section id="transformations" data-athlete="none" className="section-y relative bg-ink/60">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <SectionLabel index="09">Transformation gallery</SectionLabel>
            <SplitReveal text="Earned. Not staged." className="display mt-6 text-[clamp(2.8rem,6.5vw,6rem)]" highlight={["staged."]} />
          </div>
          <p className="max-w-sm text-sm text-mute">Every transformation shown is a real member, published with their written consent. Individual results vary.</p>
        </div>

        {items.length === 0 ? (
          <Reveal className="mt-14 grid place-items-center border border-dashed border-white/15 px-6 py-20 text-center">
            <ClawMark size={44} className="text-ember/70" />
            <p className="display mt-6 text-4xl">Your story could be the first.</p>
            <p className="mt-3 max-w-md text-mute">We only publish genuine member transformations with their permission. This gallery fills up one hard-earned result at a time.</p>
            <div className="mt-8">
              <Button href="/book" arrow>
                Start your transformation
              </Button>
            </div>
          </Reveal>
        ) : (
          <ul className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((t) => (
              <li key={t._id} className="border border-white/10 bg-coal/80">
                <ClipReveal className="grid grid-cols-2">
                  <div className="relative aspect-[3/4]">
                    <SmartImage src={t.beforeImage} alt={`${t.title} — before`} className="object-cover" sizes="(min-width:1024px) 16vw, 50vw" />
                    <span className="absolute top-3 left-3 bg-black/70 px-2 py-1 text-[0.6rem] font-bold uppercase tracking-[0.2em]">Before</span>
                  </div>
                  <div className="relative aspect-[3/4]">
                    <SmartImage src={t.afterImage} alt={`${t.title} — after`} className="object-cover" sizes="(min-width:1024px) 16vw, 50vw" />
                    <span className="absolute top-3 left-3 bg-ember px-2 py-1 text-[0.6rem] font-bold uppercase tracking-[0.2em] text-black">After</span>
                  </div>
                </ClipReveal>
                <div className="p-6">
                  <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-ember">
                    {t.program}
                    {t.duration && ` · ${t.duration}`}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-extrabold uppercase">{t.title}</h3>
                  {t.story && <p className="mt-2 text-sm text-mute">{t.story}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export function TrainerIntro({ trainer }: { trainer: Trainer }) {
  const lists: [string, string[]][] = [
    ["Qualifications", trainer.qualifications],
    ["Certifications", trainer.certifications],
    ["Achievements", trainer.achievements],
  ];
  return (
    <section id="coach" className="section-y relative">
      <div data-athlete="overhead" data-athlete-pos="center" data-athlete-intensity="0.25" className="container-x grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ClipReveal className="relative aspect-[4/5] overflow-hidden border border-white/10 bg-coal">
            {trainer.photo ? (
              <SmartImage src={trainer.photo} alt={`${trainer.name}, ${trainer.role}`} className="object-cover" sizes="(min-width:1024px) 40vw, 100vw" />
            ) : (
              <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_40%,rgba(255,107,0,0.18),transparent_60%)]">
                <div className="text-center">
                  <ClawMark size={90} className="mx-auto text-ember" />
                  <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-mute">Coach photo — upload in Admin › Trainer</p>
                </div>
              </div>
            )}
          </ClipReveal>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <SectionLabel index="10">Meet your coach</SectionLabel>
          <Reveal>
            <h2 className={`display mt-6 text-[clamp(2.8rem,6vw,5.5rem)] ${isPlaceholder(trainer.name) ? "text-white/60" : ""}`}>{trainer.name}</h2>
            <p className="mt-2 text-sm font-bold uppercase tracking-[0.2em] text-ember">{trainer.role}</p>
            <p className={`mt-6 leading-relaxed ${isPlaceholder(trainer.bio) ? "text-mute/70 italic" : "text-mute"}`}>{trainer.bio}</p>
            {trainer.experience && <p className="mt-4 text-sm"><span className="label inline">Experience · </span><span className={isPlaceholder(trainer.experience) ? "italic text-mute/70" : ""}>{trainer.experience}</span></p>}
          </Reveal>
          <Reveal className="mt-8 border-l-2 border-ember pl-6">
            <p className="font-display text-2xl font-bold uppercase leading-tight">“{trainer.philosophy}”</p>
          </Reveal>
          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            {lists.map(([label, items]) => (
              <Reveal key={label}>
                <p className="label">{label}</p>
                <ul className="space-y-2 text-sm">
                  {items.map((q) => (
                    <li key={q} className={isPlaceholder(q) ? "italic text-mute/60" : "text-white/90"}>
                      {q}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
          {trainer.specialties.length > 0 && (
            <ul className="mt-10 flex flex-wrap gap-2">
              {trainer.specialties.map((s) => (
                <li key={s} className="border border-white/15 px-3 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-mute">
                  {s}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-10">
            <Button href="/about" variant="ghost" arrow>
              Full coach profile
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Testimonials({ items }: { items: Testimonial[] }) {
  return (
    <section id="testimonials" data-athlete="none" className="section-y relative bg-ink/60">
      <div className="container-x">
        <SectionLabel index="12">Member voices</SectionLabel>
        <SplitReveal text="In their words." className="display mt-6 text-[clamp(2.8rem,6.5vw,6rem)]" />
        {items.length === 0 ? (
          <Reveal className="mt-14 border border-dashed border-white/15 p-10 text-center sm:p-16">
            <p className="font-display text-3xl font-bold uppercase">Real reviews only.</p>
            <p className="mx-auto mt-3 max-w-lg text-mute">
              We don&apos;t publish invented testimonials. Reviews from our members will appear here as they&apos;re shared — with their permission.
            </p>
          </Reveal>
        ) : (
          <ul className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((t, i) => (
              <Reveal as="li" key={t._id} delay={(i % 3) * 0.08} className="flex flex-col justify-between border border-white/10 bg-coal/80 p-8">
                <blockquote className="text-lg leading-relaxed">“{t.quote}”</blockquote>
                <div className="mt-8 flex items-center gap-4">
                  {t.image ? (
                    <span className="relative h-12 w-12 overflow-hidden rounded-full">
                      <SmartImage src={t.image} alt={t.name} className="object-cover" sizes="48px" />
                    </span>
                  ) : (
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-ember font-display text-xl font-extrabold text-black">{t.name[0]}</span>
                  )}
                  <div>
                    <p className="font-bold">{t.name}</p>
                    {t.program && <p className="text-xs uppercase tracking-[0.14em] text-mute">{t.program}</p>}
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export function FaqSection({ faqs }: { faqs: { q: string; a: string }[] }) {
  return (
    <section id="faq" className="section-y relative">
      <div data-athlete="hybrid" data-athlete-pos="left" data-athlete-intensity="0.5" className="container-x grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7 lg:col-start-6">
          <SectionLabel index="13">FAQ</SectionLabel>
          <SplitReveal text="Questions, answered." className="display mt-6 text-[clamp(2.8rem,6vw,5.5rem)]" />
          <div className="mt-12">
            <Faq items={faqs} />
          </div>
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section id="start" data-athlete="physique" data-athlete-pos="center" className="relative flex min-h-[90svh] items-center overflow-hidden py-28">
      <div className="container-x relative text-center">
        <p className="eyebrow">Your move</p>
        <SplitReveal
          text={"This is not just fitness.\nThis is a performance lifestyle."}
          className="display mx-auto mt-8 max-w-6xl text-[clamp(2.8rem,8vw,8.5rem)]"
          lineClasses={["", "text-ember"]}
        />
        <Reveal className="mt-12 flex flex-col items-center justify-center gap-3 sm:flex-row" delay={0.2}>
          <Button href="/book" size="lg" arrow>
            Book your consultation
          </Button>
          <WhatsAppButton message={WA_MESSAGES.general} size="lg">
            Message us on WhatsApp
          </WhatsAppButton>
        </Reveal>
      </div>
    </section>
  );
}
