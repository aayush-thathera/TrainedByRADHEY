import type { Metadata } from "next";
import { YouthEnquiryForm } from "@/components/forms/YouthEnquiryForm";
import { Check, Shield } from "@/components/ui/icons";
import { SectionLabel, SplitReveal } from "@/components/ui/motion";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Parent Enquiry — Youth Fitness (10–18)",
  description: "Parent and guardian enquiry for our supervised, age-appropriate youth athletic development program for ages 10–18.",
  alternates: { canonical: "/youth/enquiry" },
};

const COMMITMENTS = [
  "Parent/guardian consent for every athlete under 18",
  "Qualified supervision in every session",
  "Age-appropriate exercise selection",
  "No unsafe heavy lifting",
  "No aggressive weight-loss or bodybuilding promises",
  "Weight-management support only with healthcare professional guidance",
];

export default function YouthEnquiryPage() {
  return (
    <section data-athlete="jump" data-athlete-pos="left" data-athlete-intensity="0.35" className="relative pt-16 pb-28 lg:pt-24">
      <div className="container-x grid gap-14 lg:grid-cols-12">
        <aside className="lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
          <SectionLabel>Youth · Ages 10–18</SectionLabel>
          <SplitReveal as="h1" immediate text={"Parent\nenquiry."} className="display mt-6 text-[clamp(2.8rem,4.6vw,5rem)]" lineClasses={["", "text-ember"]} />
          <p className="mt-6 text-mute">A separate enquiry and consultation process for parents and guardians. We&apos;ll arrange a relaxed consultation and movement screen with you present.</p>
          <div className="mt-10 border border-ember/40 bg-ember/[0.05] p-6">
            <p className="flex items-center gap-2 font-display text-xl font-extrabold uppercase">
              <Shield size={20} className="text-ember" /> Our commitments
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {COMMITMENTS.map((c) => (
                <li key={c} className="flex gap-2.5">
                  <Check size={16} className="mt-0.5 shrink-0 text-ember" /> {c}
                </li>
              ))}
            </ul>
          </div>
        </aside>
        <div className="border border-white/10 bg-coal/85 p-6 backdrop-blur-md sm:p-10 lg:col-span-7 lg:col-start-6">
          <YouthEnquiryForm />
        </div>
      </div>
    </section>
  );
}
