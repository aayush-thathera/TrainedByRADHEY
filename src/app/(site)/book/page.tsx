import type { Metadata } from "next";
import { BookingForm } from "@/components/forms/BookingForm";
import { WhatsAppButton } from "@/components/ui/Button";
import { Shield } from "@/components/ui/icons";
import { SectionLabel, SplitReveal } from "@/components/ui/motion";
import { WA_MESSAGES } from "@/config/site";
import { getCurrentUser } from "@/lib/auth";
import { getPlans, getPrograms } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Book a Consultation",
  description: "Request a fitness consultation. Tell us your goals, choose a program and preferred date — we'll contact you to confirm.",
  alternates: { canonical: "/book" },
};

export default async function BookPage({ searchParams }: { searchParams: Promise<{ program?: string; plan?: string }> }) {
  const [{ program, plan }, programs, plans, user] = await Promise.all([searchParams, getPrograms(), getPlans(), getCurrentUser().catch(() => null)]);
  return (
    <section data-athlete="overhead" data-athlete-pos="left" data-athlete-intensity="0.35" className="relative pt-16 pb-28 lg:pt-24">
      <div className="container-x grid gap-14 lg:grid-cols-12">
        <aside className="lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
          <SectionLabel>Consultation</SectionLabel>
          <SplitReveal as="h1" immediate text={"Book your\nconsultation."} className="display mt-6 text-[clamp(2.8rem,4.2vw,4.6rem)]" lineClasses={["", "text-ember"]} />
          <p className="mt-6 text-mute">Tell us about your goals. We&apos;ll review your request and contact you to confirm a consultation time.</p>
          <ol className="mt-10 space-y-5 border-l border-white/10 pl-6">
            {[
              ["Request", "Send your details and goals."],
              ["Call / chat", "We contact you to confirm a time."],
              ["Consultation", "Health check, goals and movement review."],
              ["Your plan", "We recommend the right program and plan."],
            ].map(([t, d], i) => (
              <li key={t} className="relative">
                <span className="absolute -left-[31px] top-1 grid h-4 w-4 place-items-center rounded-full bg-ember text-[0.55rem] font-extrabold text-black">{i + 1}</span>
                <p className="font-display text-xl font-extrabold uppercase">{t}</p>
                <p className="text-sm text-mute">{d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 border border-white/10 bg-coal/80 p-6 backdrop-blur-sm">
            <p className="font-bold">Prefer to chat?</p>
            <p className="mt-1 text-sm text-mute">Message us directly on WhatsApp.</p>
            <WhatsAppButton message={WA_MESSAGES.general} className="mt-4 w-full" />
          </div>
          <p className="mt-6 flex gap-2 text-xs text-mute">
            <Shield size={16} className="shrink-0 text-ember" /> Booking for someone aged 10–17? Use the <a href="/youth/enquiry" className="text-ember underline">parent enquiry form</a>.
          </p>
        </aside>
        <div className="border border-white/10 bg-coal/85 p-6 backdrop-blur-md sm:p-10 lg:col-span-7 lg:col-start-6">
          <BookingForm
            programs={programs.map((p) => ({ slug: p.slug, name: p.name, category: p.category }))}
            plans={plans.map((p) => ({ programSlug: p.programSlug, name: p.name }))}
            initialProgram={program}
            initialPlan={plan}
            prefill={user ? { name: user.name, email: user.email, phone: user.phone, age: user.age } : undefined}
          />
        </div>
      </div>
    </section>
  );
}
