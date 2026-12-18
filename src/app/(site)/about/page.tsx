import type { Metadata } from "next";
import { Method, TrainerIntro, WhyUs } from "@/components/home/Sections";
import { Button, WhatsAppButton } from "@/components/ui/Button";
import { Reveal, SectionLabel, SplitReveal } from "@/components/ui/motion";
import { ScrubText } from "@/components/ui/ScrubText";
import { WA_MESSAGES } from "@/config/site";
import { BRAND_PILLARS, METHOD_STEPS, WHY_US } from "@/content/site";
import { getSettings, getTrainer } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "About — Philosophy, Methodology & Coach",
  description: "Our fitness philosophy, training methodology, coaching approach and professional standards — and the coach behind every program.",
  alternates: { canonical: "/about" },
};

const STANDARDS = [
  { title: "Health screening", text: "Every member completes a readiness questionnaire. Medical conditions are respected — we ask for clearance where appropriate." },
  { title: "Evidence-informed", text: "Programming draws on established strength & conditioning principles: progressive overload, specificity, recovery and individualisation." },
  { title: "Scope of practice", text: "We coach training and general nutrition habits. We don't diagnose, treat or prescribe — we refer to qualified healthcare professionals." },
  { title: "Youth safeguarding", text: "Parent/guardian consent, qualified supervision and age-appropriate exercise for every athlete under 18." },
  { title: "Honest marketing", text: "No fake reviews, no invented results, no guaranteed outcomes. Ever." },
  { title: "Privacy", text: "Member data is used only to deliver your coaching and is never sold." },
];

const APPROACH = [
  { title: "Individual, not generic", text: "Your plan is built around your goals, history, schedule and recovery capacity." },
  { title: "Coached, not just written", text: "Technique coaching in every supervised session — the details make the difference." },
  { title: "Accountable", text: "Check-ins, progress reviews and direct WhatsApp access keep you on track." },
  { title: "Patient", text: "Sustainable progress beats dramatic short-term change. We play the long game with you." },
];

export default async function AboutPage() {
  const [settings, trainer] = await Promise.all([getSettings(), getTrainer()]);
  return (
    <>
      <section data-athlete="overhead" data-athlete-pos="hero" className="relative flex min-h-[75svh] flex-col justify-end pt-[34svh] pb-16 lg:justify-center lg:pt-20">
        <div className="container-x">
          <SectionLabel>About {settings.brandName}</SectionLabel>
          <SplitReveal as="h1" immediate text={"Built on\ndiscipline."} className="display mt-6 text-[clamp(3.4rem,10vw,9rem)]" lineClasses={["", "text-ember"]} />
          <Reveal delay={0.3}>
            <p className="mt-6 max-w-xl text-lg text-mute">{settings.brandName} is a performance coaching brand built on six values: strength, discipline, performance, transformation, confidence and consistency.</p>
          </Reveal>
        </div>
      </section>

      <section className="section-y relative">
        <div data-athlete="overhead" data-athlete-pos="left" data-athlete-intensity="0.6" className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7 lg:col-start-6">
            <SectionLabel index="01">Fitness philosophy</SectionLabel>
            <ScrubText
              className="display mt-8 text-[clamp(2.2rem,4.8vw,4.4rem)] leading-[0.98]"
              text="Train with purpose. Progress with patience. Measure what matters — and never trade long-term health for short-term results."
              accent={["purpose", "patience", "health"]}
            />
            <ul className="mt-14 grid gap-6 sm:grid-cols-2">
              {BRAND_PILLARS.map((p) => (
                <Reveal as="li" key={p.title} className="border-t border-white/10 pt-4">
                  <p className="font-display text-2xl font-extrabold uppercase">{p.title}</p>
                  <p className="mt-1 text-sm text-mute">{p.text}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <Method steps={METHOD_STEPS} />

      <section className="section-y relative" data-athlete="none">
        <div className="container-x">
          <SectionLabel>Coaching approach</SectionLabel>
          <h2 className="display mt-6 text-[clamp(2.6rem,6vw,5.5rem)]">How we coach</h2>
          <ul className="mt-12 grid gap-px bg-white/[0.08] md:grid-cols-2 lg:grid-cols-4">
            {APPROACH.map((a, i) => (
              <Reveal as="li" key={a.title} delay={i * 0.05} className="bg-ink p-8">
                <span className="font-display text-sm font-bold text-ember">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-6 font-display text-2xl font-extrabold uppercase">{a.title}</h3>
                <p className="mt-3 text-sm text-mute">{a.text}</p>
              </Reveal>
            ))}
          </ul>

          <h2 className="display mt-28 text-[clamp(2.6rem,6vw,5.5rem)]">Professional standards</h2>
          <ul className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {STANDARDS.map((s) => (
              <Reveal as="li" key={s.title} className="border border-white/10 bg-coal p-7">
                <h3 className="font-display text-2xl font-extrabold uppercase">{s.title}</h3>
                <p className="mt-3 text-sm text-mute">{s.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <WhyUs items={WHY_US} />
      <TrainerIntro trainer={trainer} />

      <section data-athlete="physique" data-athlete-pos="center" className="relative py-28 text-center lg:py-40">
        <div className="container-x">
          <h2 className="display mx-auto max-w-5xl text-[clamp(2.8rem,7vw,7rem)]">
            Let&apos;s build your <span className="text-ember">plan.</span>
          </h2>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button href="/book" size="lg" arrow>
              Book consultation
            </Button>
            <WhatsAppButton message={WA_MESSAGES.general} size="lg" />
          </div>
        </div>
      </section>
    </>
  );
}
