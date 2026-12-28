import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Faq } from "@/components/home/Faq";
import { SmartImage } from "@/components/home/Sections";
import { MobileCta, SubNav } from "@/components/program/SubNav";
import { ProgramPlans } from "@/components/program/ProgramPlans";
import { JsonLd } from "@/components/site/JsonLd";
import { Button, WhatsAppButton } from "@/components/ui/Button";
import { ArrowUpRight, Check, Shield } from "@/components/ui/icons";
import { ClipReveal, Reveal, SectionLabel, SplitReveal } from "@/components/ui/motion";
import { ATHLETES } from "@/config/athletes";
import { SITE_URL } from "@/config/site";
import { getPlans, getProgram, getPrograms, getSettings } from "@/lib/data";
import { cn, priceKey, tileGrid } from "@/lib/format";
import { PlayerClient } from "@/components/workout/PlayerClient";
import { exercisesFor, type BodyPartId } from "@/content/exercises";

/** Programs with their own set of 3D demos in the Body Workout library. */
const DEMOS: Record<string, { group: BodyPartId; title: string; text: string; lead: string }> = {
  yoga: { group: "yoga", title: "See every pose in 3D.", text: "Rotate the athlete, slow it down and stop at the final position. Ten asanas, each with steps, breathing and common mistakes.", lead: "warrior-2" },
  "marathon-training": { group: "marathon", title: "Study your stride in 3D.", text: "Slow the runner down and look from the side. Ten running drills and strength moves from the plan.", lead: "easy-run" },
};

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProgram(slug);
  if (!p) return { title: "Program not found" };
  const title = p.seoTitle || `${p.name} Program`;
  const description = p.seoDescription || p.summary;
  return {
    title,
    description,
    alternates: { canonical: `/programs/${p.slug}` },
    openGraph: { title, description, url: `/programs/${p.slug}`, ...(p.heroImage && !p.heroImage.startsWith("/api") ? { images: [p.heroImage] } : {}) },
  };
}

export default async function ProgramPage({ params }: Props) {
  const { slug } = await params;
  const [program, plans, all, settings] = await Promise.all([getProgram(slug), getPlans(slug), getPrograms(), getSettings()]);
  if (!program) notFound();
  const demos = DEMOS[slug];
  const lead = demos && exercisesFor(demos.group).find((e) => e.slug === demos.lead);
  const p = program;
  const beast = ATHLETES[p.athlete];
  const youth = p.category === "youth";
  const benefitGrid = tileGrid(p.benefits.length);
  const related = all.filter((o) => o.slug !== p.slug && o.category === "adult").sort((a, b) => Number(b.athlete === p.athlete) - Number(a.athlete === p.athlete)).slice(0, 3);
  const bookHref = youth ? "/youth/enquiry" : `/book?program=${p.slug}`;

  const nav = [
    { id: "overview", label: "Overview" },
    { id: "method", label: "Method" },
    { id: "week", label: "Weekly plan" },
    ...(p.nutrition.enabled ? [{ id: "nutrition", label: "Nutrition" }] : []),
    { id: "progress", label: "Progress" },
    { id: "plans", label: "Plans & pricing" },
    { id: "faq", label: "FAQ" },
  ];

  const offers = plans.flatMap((t) =>
    ([1, 3, 6, 12] as const)
      .map((m) => ({ m, price: t.prices[priceKey(m)] }))
      .filter((x) => typeof x.price === "number" && x.price > 0)
      .map((x) => ({ "@type": "Offer", name: `${t.name} — ${x.m} month${x.m > 1 ? "s" : ""}`, price: x.price, priceCurrency: "INR", url: `${SITE_URL}/programs/${p.slug}#plans` })),
  );

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: p.name,
            serviceType: "Fitness coaching",
            description: p.summary,
            provider: { "@type": "HealthClub", name: settings.brandName, url: SITE_URL },
            audience: { "@type": "PeopleAudience", suggestedMinAge: youth ? 10 : 18, ...(youth ? { suggestedMaxAge: 18 } : {}) },
            ...(offers.length ? { offers } : {}),
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
              { "@type": "ListItem", position: 2, name: "Programs", item: `${SITE_URL}/programs` },
              { "@type": "ListItem", position: 3, name: p.name, item: `${SITE_URL}/programs/${p.slug}` },
            ],
          },
          ...(p.faqs.length
            ? [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: p.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }]
            : []),
        ]}
      />

      {/* HERO */}
      <section data-athlete={p.athlete} data-athlete-pos="hero" className="relative flex min-h-[calc(92svh-var(--header-h))] flex-col justify-end pt-[36svh] pb-14 lg:justify-center lg:pt-16 lg:pb-20">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <nav aria-label="Breadcrumb" className="mb-8 text-[0.68rem] font-bold uppercase tracking-[0.2em] text-mute">
              <Link href="/" className="hover:text-white">Home</Link>
              <span className="mx-2">/</span>
              <Link href="/programs" className="hover:text-white">Programs</Link>
              <span className="mx-2">/</span>
              <span className="text-white">{p.name}</span>
            </nav>
            <div className="mb-5 flex items-center gap-4">
              <span className="h-px w-12 bg-ember" />
              <span className="eyebrow">
                The {beast.name} program · {youth ? "Youth 10–18" : "Adult 18+"}
              </span>
            </div>
            <SplitReveal as="h1" text={p.name} immediate className="display text-[clamp(3.4rem,10vw,9rem)]" />
            <Reveal delay={0.25}>
              <p className="mt-6 max-w-2xl font-display text-[clamp(1.5rem,2.6vw,2.4rem)] font-bold uppercase leading-[1.05] text-ember">{p.headline}</p>
              <p className="mt-5 max-w-xl text-mute sm:text-lg">{p.summary}</p>
            </Reveal>
            <Reveal delay={0.4} className="mt-8 flex flex-wrap gap-2">
              {[p.level, p.frequency, p.sessionLength, `Ages ${p.ageRange}`].filter(Boolean).map((m) => (
                <span key={m} className="border border-white/15 bg-ink/50 px-3 py-2 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-white/85 backdrop-blur-sm">
                  {m}
                </span>
              ))}
            </Reveal>
            <Reveal delay={0.5} className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button href={bookHref} size="lg" arrow>
                {youth ? "Parent enquiry" : "Book consultation"}
              </Button>
              <WhatsAppButton message={p.whatsappMessage} size="lg" />
            </Reveal>
          </div>
          {p.heroImage && (
            <div className="lg:col-span-4 lg:col-start-9">
              <ClipReveal className="relative aspect-[4/5] overflow-hidden border border-white/10">
                <SmartImage src={p.heroImage} alt={`${p.name} training`} className="object-cover" priority sizes="(min-width:1024px) 33vw, 100vw" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
              </ClipReveal>
            </div>
          )}
        </div>
      </section>

      <SubNav items={nav} />

      {/* OVERVIEW */}
      <section id="overview" className="section-y relative">
        <div data-athlete={p.athlete} data-athlete-pos="left" data-athlete-intensity="0.55" className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7 lg:col-start-6">
            <SectionLabel index="01">Introduction</SectionLabel>
            <div className="mt-8 space-y-6">
              {p.intro.map((para, i) => (
                <Reveal key={i} delay={i * 0.05}>
                  <p className={i === 0 ? "font-display text-[clamp(1.7rem,3vw,2.6rem)] font-bold uppercase leading-[1.05]" : "text-lg leading-relaxed text-mute"}>{para}</p>
                </Reveal>
              ))}
            </div>
            <div id="for" className="mt-16">
              <p className="eyebrow mb-6">Who this program is for</p>
              <ul className="grid gap-3 sm:grid-cols-2">
                {p.whoFor.map((w) => (
                  <Reveal as="li" key={w} className="flex gap-3 border border-white/10 bg-ink/60 p-5 backdrop-blur-sm">
                    <Check size={18} className="mt-0.5 shrink-0 text-ember" />
                    <span>{w}</span>
                  </Reveal>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 3D DEMOS */}
      {demos && lead && (
        <section aria-labelledby="demos-h" data-athlete="none" className="section-y relative bg-ink/80">
          <div className="container-x grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <PlayerClient pattern={lead.pattern} params={lead.params} primary={lead.glow} secondary={lead.glow2} phases={lead.phases} className="h-[62svh] min-h-[440px] w-full" />
            </div>
            <div className="lg:col-span-5">
              <h2 id="demos-h" className="display text-[clamp(2.4rem,5vw,4.2rem)]">{demos.title}</h2>
              <p className="mt-5 text-mute">{demos.text}</p>
              <ul className="mt-8 border-t border-white/[0.08]">
                {exercisesFor(demos.group).map((e) => (
                  <li key={e.slug}>
                    <Link href={`/body-workout/${demos.group}/${e.slug}`} className="group flex items-center justify-between gap-4 border-b border-white/[0.08] py-3 transition-colors hover:border-ember/50">
                      <span className="font-display text-lg font-bold transition-colors group-hover:text-ember">{e.name}</span>
                      <ArrowUpRight size={14} className="shrink-0 text-ember" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* BENEFITS */}
      <section aria-labelledby="benefits-h" data-athlete="none" className="relative border-y border-white/[0.07] bg-coal/80 py-20 backdrop-blur-sm lg:py-28">
        <div className="container-x">
          <h2 id="benefits-h" className="display text-[clamp(2.4rem,5vw,4.5rem)]">
            Benefits
          </h2>
          <ul className={cn("mt-12 grid gap-px bg-white/[0.07]", benefitGrid.list)}>
            {p.benefits.map((b, i) => (
              <Reveal as="li" key={b.title} delay={(i % 4) * 0.06} className={cn("bg-coal p-8", benefitGrid.item(i))}>
                <span className="font-display text-sm font-bold text-ember">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-6 font-display text-2xl font-extrabold uppercase">{b.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-mute">{b.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* METHOD */}
      <section id="method" className="section-y relative">
        <div data-athlete={p.athlete} data-athlete-pos="right" data-athlete-intensity="0.5" className="container-x">
          <SectionLabel index="02">Training methodology</SectionLabel>
          <div className="mt-8 grid gap-14 lg:grid-cols-12">
            <ol className="lg:col-span-6">
              {p.methodology.map((m, i) => (
                <Reveal as="li" key={m.title} delay={i * 0.04} className="grid grid-cols-[auto_1fr] gap-6 border-b border-white/10 py-7 first:pt-0">
                  <span className="display text-5xl text-transparent [-webkit-text-stroke:1.2px_var(--color-ember)]">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="font-display text-2xl font-extrabold uppercase">{m.title}</h3>
                    <p className="mt-2 text-mute">{m.text}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
          <div className="mt-24">
            <h2 className="display text-[clamp(2.4rem,5vw,4.8rem)]">{p.focus.title}</h2>
            {p.focus.intro && <p className="mt-4 max-w-2xl text-mute">{p.focus.intro}</p>}
            <ul className="mt-10 grid border-t border-l border-white/[0.08] sm:grid-cols-2 lg:grid-cols-4">
              {p.focus.items.map((f, i) => (
                <Reveal as="li" key={f.title} delay={(i % 4) * 0.05} className="border-r border-b border-white/[0.08] bg-ink/70 p-7 backdrop-blur-sm">
                  <span className="font-display text-sm font-bold text-ember">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-5 font-display text-2xl font-extrabold uppercase leading-none">{f.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-mute">{f.text}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* WEEK */}
      <section id="week" data-athlete="none" className="section-y relative bg-ink/70">
        <div className="container-x">
          <SectionLabel index="03">Weekly workout structure</SectionLabel>
          <h2 className="display mt-6 text-[clamp(2.4rem,5vw,4.8rem)]">A typical week</h2>
          <p className="mt-3 max-w-xl text-sm text-mute">An example structure. Your coach personalises your week after your assessment.</p>
          <ol className="mt-12 grid gap-3 md:grid-cols-7">
            {p.weekly.map((d) => {
              const rest = /rest/i.test(d.focus);
              return (
                <Reveal as="li" key={d.day} className={`flex flex-col border p-5 ${rest ? "border-white/[0.06] bg-transparent" : "border-white/10 bg-coal"}`}>
                  <span className={`font-display text-3xl font-extrabold uppercase ${rest ? "text-white/30" : "text-ember"}`}>{d.day}</span>
                  <span className="mt-4 text-sm font-bold uppercase tracking-wide">{d.focus}</span>
                  <span className="mt-2 text-xs leading-relaxed text-mute">{d.detail}</span>
                </Reveal>
              );
            })}
          </ol>

          <div className="mt-20 grid gap-10 lg:grid-cols-3">
            <Reveal>
              <p className="label">Training frequency</p>
              <p className="font-display text-3xl font-extrabold uppercase">{p.frequency}</p>
              <p className="mt-2 text-sm text-mute">Sessions of {p.sessionLength}. Level: {p.level}.</p>
            </Reveal>
            <Reveal delay={0.05}>
              <p className="label">Equipment requirements</p>
              <ul className="space-y-2 text-sm">
                {p.equipment.map((e) => (
                  <li key={e} className="flex gap-2.5">
                    <span className="mt-2 h-px w-3 shrink-0 bg-ember" /> {e}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="label">Trainer support</p>
              <ul className="space-y-2 text-sm">
                {p.trainerSupport.map((e) => (
                  <li key={e} className="flex gap-2.5">
                    <Check size={16} className="mt-0.5 shrink-0 text-ember" /> {e}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* NUTRITION */}
      {p.nutrition.enabled && (
        <section id="nutrition" className="section-y relative">
          <div data-athlete={p.athlete} data-athlete-pos="left" data-athlete-intensity="0.45" className="container-x grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6 lg:col-start-7">
              <SectionLabel index="04">Nutrition guidance</SectionLabel>
              <h2 className="display mt-6 text-[clamp(2.4rem,5vw,4.8rem)]">Fuel the work</h2>
              <ul className="mt-10 space-y-3">
                {p.nutrition.points.map((n) => (
                  <Reveal as="li" key={n} className="flex gap-3 border-b border-white/10 pb-3">
                    <Check size={18} className="mt-0.5 shrink-0 text-ember" /> {n}
                  </Reveal>
                ))}
              </ul>
              <p className="mt-8 border-l-2 border-ember/60 pl-4 text-sm text-mute">{p.nutrition.intro}</p>
            </div>
          </div>
        </section>
      )}

      {/* PROGRESS */}
      <section id="progress" data-athlete="none" className="section-y relative bg-ink/70">
        <div className="container-x">
          <SectionLabel index="05">Expected progress indicators</SectionLabel>
          <h2 className="display mt-6 text-[clamp(2.4rem,5vw,4.8rem)]">What progress commonly looks like</h2>
          <ol className="mt-12 grid gap-px bg-white/[0.08] md:grid-cols-3">
            {p.progress.map((s, i) => (
              <Reveal as="li" key={s.phase} delay={i * 0.08} className="bg-ink p-8">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-ember">{s.phase}</span>
                <h3 className="mt-4 font-display text-3xl font-extrabold uppercase">{s.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-mute">{s.text}</p>
              </Reveal>
            ))}
          </ol>
          <p className="mt-6 text-xs text-mute">
            These are common indicators, not guarantees. Individual results vary with consistency, nutrition, sleep, health, genetics and starting point.
          </p>

          {p.safety.length > 0 && (
            <Reveal className={`mt-16 border p-8 ${youth ? "border-ember/50 bg-ember/[0.06]" : "border-white/10 bg-coal"}`}>
              <p className="flex items-center gap-3 font-display text-2xl font-extrabold uppercase">
                <Shield size={22} className="text-ember" /> {youth ? "Our youth safety commitments" : "Safety first"}
              </p>
              <ul className="mt-6 grid gap-3 md:grid-cols-2">
                {p.safety.map((s) => (
                  <li key={s} className="flex gap-3 text-sm">
                    <Check size={16} className="mt-0.5 shrink-0 text-ember" /> {s}
                  </li>
                ))}
              </ul>
              {youth && (
                <div className="mt-8">
                  <Button href="/youth/enquiry" arrow>
                    Start the parent enquiry
                  </Button>
                </div>
              )}
            </Reveal>
          )}
        </div>
      </section>

      {/* PLANS */}
      <section id="plans" data-athlete="none" className="section-y relative">
        <div className="container-x">
          <SectionLabel index="06">Membership plans</SectionLabel>
          <h2 className="display mt-6 mb-12 text-[clamp(2.4rem,5vw,4.8rem)]">
            {p.name} <span className="text-ember">plans & pricing</span>
          </h2>
          <ProgramPlans programSlug={p.slug} programName={p.name} plans={plans} />
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="section-y relative">
        <div data-athlete={p.athlete} data-athlete-pos="left" data-athlete-intensity="0.45" className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7 lg:col-start-6">
            <SectionLabel index="07">FAQ</SectionLabel>
            <h2 className="display mt-6 mb-10 text-[clamp(2.4rem,5vw,4.8rem)]">{p.name} questions</h2>
            <Faq items={[...p.faqs, ...settings.faqs.slice(0, 2)]} />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section data-athlete={p.athlete} data-athlete-pos="center" className="relative py-28 text-center lg:py-40">
        <div className="container-x">
          <p className="eyebrow">{beast.trait}</p>
          <h2 className="display mx-auto mt-6 max-w-5xl text-[clamp(2.8rem,7vw,7rem)]">
            Ready to start <span className="text-ember">{p.name}?</span>
          </h2>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button href={bookHref} size="lg" arrow>
              {youth ? "Parent enquiry" : "Book consultation"}
            </Button>
            <WhatsAppButton message={p.whatsappMessage} size="lg" />
          </div>
        </div>
      </section>

      {/* RELATED */}
      <section data-athlete="none" className="relative border-t border-white/[0.07] bg-ink/80 py-20">
        <div className="container-x">
          <p className="eyebrow mb-8">Explore other programs</p>
          <ul className="grid gap-4 md:grid-cols-3">
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={`/programs/${r.slug}`} className="group flex h-full flex-col justify-between border border-white/10 bg-coal p-7 transition-colors hover:border-ember/60">
                  <span className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-mute">{ATHLETES[r.athlete].name}</span>
                  <span className="display mt-6 text-4xl">{r.name}</span>
                  <span className="mt-3 text-sm text-mute">{r.tagline}</span>
                  <span className="mt-6 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-ember">
                    View program <ArrowUpRight size={14} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <MobileCta href={bookHref} label={youth ? "Parent enquiry" : "Book consultation"} />
    </>
  );
}
