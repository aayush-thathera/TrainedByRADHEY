import type { Metadata } from "next";
import { Faq } from "@/components/home/Faq";
import { PricingExplorer } from "@/components/pricing/PricingExplorer";
import { Button, WhatsAppButton } from "@/components/ui/Button";
import { Reveal, SectionLabel, SplitReveal } from "@/components/ui/motion";
import { WA_MESSAGES } from "@/config/site";
import { getPlans, getPrograms, razorpayEnabled } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Membership & Pricing",
  description: "Membership plans for every program — 1, 3, 6 and 12-month options with sessions, coaching support and progress tracking compared side by side.",
  alternates: { canonical: "/pricing" },
};

export default async function PricingPage({ searchParams }: { searchParams: Promise<{ program?: string }> }) {
  const [{ program }, programs, plans] = await Promise.all([searchParams, getPrograms(), getPlans()]);
  const online = razorpayEnabled();
  const hasUnpriced = plans.some((p) => Object.values(p.prices).some((v) => !v));
  return (
    <>
      <section data-athlete="deadlift" data-athlete-pos="hero" className="relative flex min-h-[60svh] flex-col justify-end pt-[32svh] pb-12 lg:justify-center lg:pt-20">
        <div className="container-x">
          <SectionLabel>Membership & pricing</SectionLabel>
          <SplitReveal as="h1" immediate text={"Invest in\nyour performance."} className="display mt-6 text-[clamp(3.2rem,9vw,8.5rem)]" lineClasses={["", "text-ember"]} />
          <Reveal delay={0.3}>
            <p className="mt-6 max-w-xl text-lg text-mute">Each program has its own plans. Choose a program, pick 1, 3, 6 or 12 months, and compare what&apos;s included.</p>
          </Reveal>
        </div>
      </section>

      <section data-athlete="none" className="relative bg-ink/80 py-16 pb-28">
        <div className="container-x">
          <PricingExplorer programs={programs.map((p) => ({ slug: p.slug, name: p.name, category: p.category }))} plans={plans} initial={program} compare />
        </div>
      </section>

      <section className="section-y relative">
        <div data-athlete="hybrid" data-athlete-pos="left" data-athlete-intensity="0.45" className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7 lg:col-start-6">
            <SectionLabel>Payments</SectionLabel>
            <h2 className="display mt-6 mb-10 text-[clamp(2.4rem,5vw,4.5rem)]">Good to know</h2>
            <Faq
              items={[
                {
                  q: "How do I pay?",
                  a: online
                    ? "Create an account, choose a plan and pay securely via Razorpay (UPI, cards, net banking and wallets). Your membership activates once the payment is verified."
                    : "Enquire on WhatsApp or book a consultation — we'll share payment options for your chosen plan.",
                },
                ...(hasUnpriced ? [{ q: "Why do some prices show ₹XXXX?", a: "Pricing for that plan is being finalised. Message us on WhatsApp for current pricing." }] : []),
                { q: "Which plan should I choose?", a: "Most people benefit from the recommended tier. If you're unsure, book a consultation and we'll suggest the right fit." },
                { q: "Do you offer refunds or pauses?", a: "Membership policies are explained during your consultation. Ask us on WhatsApp for details." },
              ]}
            />
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Button href="/book" arrow>
                Book consultation
              </Button>
              <WhatsAppButton message={WA_MESSAGES.pricing} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
