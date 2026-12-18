import { AgePaths } from "@/components/home/AgePaths";
import { BrandIntro } from "@/components/home/BrandIntro";
import { GoalSwitch } from "@/components/home/GoalSwitch";
import { Hero } from "@/components/home/Hero";
import { HyroxRace } from "@/components/home/HyroxRace";
import { LiftingShowcase } from "@/components/home/LiftingShowcase";
import { ProgramRail } from "@/components/home/ProgramRail";
import { FaqSection, FinalCta, Method, Testimonials, Transformations, TrainerIntro, WhyUs } from "@/components/home/Sections";
import { Stats } from "@/components/home/Stats";
import { PricingExplorer } from "@/components/pricing/PricingExplorer";
import { JsonLd } from "@/components/site/JsonLd";
import { SectionLabel, SplitReveal } from "@/components/ui/motion";
import { SITE_URL } from "@/config/site";
import { BRAND_PILLARS, METHOD_STEPS, WHY_US } from "@/content/site";
import { getPlans, getPrograms, getSettings, getTestimonials, getTrainer, getTransformations, resolveWhatsApp } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, programs, plans, trainer, testimonials, transformations] = await Promise.all([
    getSettings(),
    getPrograms(),
    getPlans(),
    getTrainer(),
    getTestimonials(),
    getTransformations(),
  ]);
  const adult = programs.filter((p) => p.category === "adult");
  const bySlug = (s: string) => programs.find((p) => p.slug === s);
  const lose = bySlug("weight-loss");
  const gain = bySlug("weight-gain");
  const lifting = bySlug("weight-lifting");
  const hyrox = bySlug("hyrox-training");

  const stats = settings.stats.length
    ? settings.stats
    : [
        { value: adult.length, suffix: "", label: "Specialised adult programs" },
        { value: 0, suffix: "", label: "Youth pathway age range", display: "10–18" },
        { value: 4, suffix: "", label: "Membership durations to choose from" },
        { value: 8, suffix: "", label: "HYROX race stations coached" },
      ];

  const navPrograms = programs.map((p) => ({ slug: p.slug, name: p.name, category: p.category, athlete: p.athlete, tagline: p.tagline, whatsappMessage: p.whatsappMessage }));

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "HealthClub",
            name: settings.brandName,
            description: settings.seo.description,
            url: SITE_URL,
            ...(settings.contact.phone ? { telephone: settings.contact.phone } : {}),
            ...(settings.contact.email ? { email: settings.contact.email } : {}),
            ...(settings.contact.address ? { address: { "@type": "PostalAddress", streetAddress: settings.contact.address, addressLocality: settings.contact.city, addressCountry: "IN" } } : {}),
            sameAs: Object.values(settings.socials).filter(Boolean),
            contactPoint: { "@type": "ContactPoint", contactType: "customer service", url: `https://wa.me/${resolveWhatsApp(settings).replace(/\D/g, "")}` },
          },
          { "@context": "https://schema.org", "@type": "WebSite", name: settings.brandName, url: SITE_URL },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: settings.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          },
        ]}
      />

      <Hero hero={settings.hero} disciplines={adult.map((p) => p.name)} />
      <BrandIntro brand={settings.brandName} pillars={BRAND_PILLARS} />
      <Stats stats={stats} />
      <AgePaths adult={navPrograms.filter((p) => p.category === "adult")} />
      <ProgramRail programs={adult} />
      {lose && gain && <GoalSwitch lose={lose} gain={gain} plans={plans} />}
      {lifting && <LiftingShowcase whatsappMessage={lifting.whatsappMessage} />}
      {hyrox && <HyroxRace whatsappMessage={hyrox.whatsappMessage} />}
      <WhyUs items={WHY_US} />
      <Method steps={METHOD_STEPS} />
      <Transformations items={transformations} />
      <TrainerIntro trainer={trainer} />

      <section id="pricing" data-athlete="none" className="section-y relative bg-ink/70">
        <div className="container-x">
          <SectionLabel index="11">Membership & pricing</SectionLabel>
          <div className="mt-6 mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SplitReveal text={"Every program.\nIts own plans."} className="display text-[clamp(2.8rem,6.5vw,6rem)]" lineClasses={["", "text-ember"]} />
            <p className="max-w-md text-mute">Pick a program, choose a duration and compare plans. Each program has its own tiers, sessions and pricing.</p>
          </div>
          <PricingExplorer programs={programs.map((p) => ({ slug: p.slug, name: p.name, category: p.category }))} plans={plans} />
          <div className="mt-10">
            <a href="/pricing" className="text-xs font-bold uppercase tracking-[0.16em] text-ember hover:underline">
              Full comparison for every program →
            </a>
          </div>
        </div>
      </section>

      <Testimonials items={testimonials} />
      <FaqSection faqs={settings.faqs} />
      <FinalCta />
    </>
  );
}
