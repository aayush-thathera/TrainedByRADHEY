import type { Metadata } from "next";
import { getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Terms of Service", alternates: { canonical: "/terms" } };

export default async function TermsPage() {
  const s = await getSettings();
  return (
    <article data-athlete="none" className="relative bg-ink/90 py-20 lg:py-28">
      <div className="container-x max-w-3xl">
        <p className="eyebrow">Legal</p>
        <h1 className="display mt-4 text-6xl">Terms of service</h1>
        <p className="mt-4 border border-ember/40 bg-ember/[0.06] p-4 text-sm text-mute">
          Template terms — the business owner must review these with a legal professional and add their membership, cancellation and refund policies before launch.
        </p>
        <div className="mt-10 space-y-8 leading-relaxed text-white/85 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:uppercase [&_h2]:text-white [&_p]:mt-2">
          <section>
            <h2>Health & readiness</h2>
            <p>Exercise involves risk. You agree to complete our health questionnaire honestly, tell your coach about any medical condition, injury or medication, and obtain medical clearance where advised. Under-18s may only train with parent/guardian consent.</p>
          </section>
          <section>
            <h2>No guaranteed results</h2>
            <p>Results vary between individuals. {s.brandName} does not guarantee any specific outcome. Nothing on this website is medical advice.</p>
          </section>
          <section>
            <h2>Memberships & payments</h2>
            <p>Plan durations, sessions and inclusions are as described on each plan. Online payments are processed by Razorpay; a membership activates only after a payment is verified. [Add cancellation, pause and refund policy here.]</p>
          </section>
          <section>
            <h2>Bookings</h2>
            <p>Consultation requests submitted online are requests only and are confirmed once we contact you.</p>
          </section>
          <section>
            <h2>Contact</h2>
            <p>Questions about these terms? Message us on WhatsApp{ s.contact.email ? ` or email ${s.contact.email}` : ""}.</p>
          </section>
        </div>
      </div>
    </article>
  );
}
