import type { Metadata } from "next";
import { getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Privacy Notice", alternates: { canonical: "/privacy" } };

export default async function PrivacyPage() {
  const s = await getSettings();
  const contact = s.contact.email || "our WhatsApp line";
  return (
    <article data-athlete="none" className="relative bg-ink/90 py-20 lg:py-28">
      <div className="container-x max-w-3xl">
        <p className="eyebrow">Legal</p>
        <h1 className="display mt-4 text-6xl">Privacy notice</h1>
        <p className="mt-4 border border-ember/40 bg-ember/[0.06] p-4 text-sm text-mute">
          Template notice — the business owner should review this with a legal professional and update it to reflect their exact practices before launch.
        </p>
        <div className="mt-10 space-y-8 leading-relaxed text-white/85 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:uppercase [&_h2]:text-white [&_p]:mt-2 [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5">
          <section>
            <h2>Who we are</h2>
            <p>{s.brandName} provides fitness coaching services. For any privacy question, contact us via {contact}.</p>
          </section>
          <section>
            <h2>What we collect</h2>
            <ul>
              <li>Details you submit in booking and enquiry forms (name, age, contact details, goals, messages and, for under-18s, parent/guardian details and consent).</li>
              <li>Account details if you register (name, email, phone, password stored as a secure hash).</li>
              <li>Training data you or your coach record (sessions, progress measurements, schedules).</li>
              <li>Payment records (plan, amount, status and payment reference). Card/UPI details are handled by Razorpay and never stored by us.</li>
            </ul>
          </section>
          <section>
            <h2>How we use it</h2>
            <p>To respond to enquiries, arrange consultations, deliver coaching, process payments and keep your membership records. We do not sell your data.</p>
          </section>
          <section>
            <h2>Third parties</h2>
            <ul>
              <li>Razorpay — payment processing.</li>
              <li>WhatsApp — only when you choose to message us via a WhatsApp button.</li>
              <li>Cloud hosting and database providers that store the site&apos;s data.</li>
            </ul>
          </section>
          <section>
            <h2>Children</h2>
            <p>We only collect information about under-18s from a parent or legal guardian, with their consent.</p>
          </section>
          <section>
            <h2>Your rights</h2>
            <p>You can ask to access, correct or delete your personal data by contacting us via {contact}.</p>
          </section>
        </div>
      </div>
    </article>
  );
}
