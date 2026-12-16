import Link from "next/link";
import type { NavProgram } from "./SiteProvider";
import type { SiteSettings } from "@/lib/types";
import { ClawMark, WhatsAppIcon } from "@/components/ui/icons";
import { WhatsAppLink } from "@/components/ui/Button";
import { WA_MESSAGES } from "@/config/site";

export function Footer({ settings, programs }: { settings: SiteSettings; programs: NavProgram[] }) {
  const year = new Date().getFullYear();
  const c = settings.contact;
  const socials = Object.entries(settings.socials).filter(([, v]) => v);
  const adult = programs.filter((p) => p.category === "adult");
  return (
    <footer className="relative border-t border-white/[0.06] bg-ink/90 backdrop-blur-sm">
      <div className="container-x pt-20 pb-24 sm:pb-12">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <ClawMark size={40} className="text-ember" />
              <span className="font-display text-4xl font-extrabold tracking-[0.05em]">{settings.brandName}</span>
            </div>
            <p className="mt-5 max-w-sm text-mute">{settings.brandTagline}. Strength, discipline and performance — coached with honesty.</p>
            <WhatsAppLink
              message={WA_MESSAGES.general}
              className="mt-8 inline-flex items-center gap-3 border border-white/15 px-5 py-3 text-xs font-bold uppercase tracking-[0.18em] transition-colors hover:border-ember hover:text-ember"
            >
              <WhatsAppIcon size={18} /> Chat on WhatsApp
            </WhatsAppLink>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-8">
            <div>
              <p className="eyebrow mb-5">Programs</p>
              <ul className="space-y-2.5 text-sm text-mute">
                {adult.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/programs/${p.slug}`} className="transition-colors hover:text-white">
                      {p.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="eyebrow mb-5">Explore</p>
              <ul className="space-y-2.5 text-sm text-mute">
                <li><Link href="/programs/youth-fitness" className="hover:text-white">Youth (10–18)</Link></li>
                <li><Link href="/youth/enquiry" className="hover:text-white">Parent enquiry</Link></li>
                <li><Link href="/pricing" className="hover:text-white">Membership & pricing</Link></li>
                <li><Link href="/about" className="hover:text-white">About & coach</Link></li>
                <li><Link href="/book" className="hover:text-white">Book a consultation</Link></li>
                <li><Link href="/login" className="hover:text-white">Member login</Link></li>
                <li><Link href="/register" className="hover:text-white">Create account</Link></li>
              </ul>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="eyebrow mb-5">Contact</p>
              <ul className="space-y-2.5 text-sm text-mute">
                {c.phone && <li><a href={`tel:${c.phone.replace(/\s/g, "")}`} className="hover:text-white">{c.phone}</a></li>}
                {c.email && <li><a href={`mailto:${c.email}`} className="hover:text-white">{c.email}</a></li>}
                {(c.address || c.city) && <li className="whitespace-pre-line">{[c.address, c.city].filter(Boolean).join(", ")}</li>}
                {c.hours && <li>{c.hours}</li>}
                {!c.phone && !c.email && !c.address && <li>Message us on WhatsApp — we reply as soon as we can.</li>}
              </ul>
              {socials.length > 0 && (
                <ul className="mt-6 flex flex-wrap gap-4 text-xs font-bold uppercase tracking-[0.16em]">
                  {socials.map(([k, v]) => (
                    <li key={k}>
                      <a href={v} target="_blank" rel="noopener noreferrer" className="text-mute hover:text-ember">
                        {k === "x" ? "X" : k}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        <div aria-hidden="true" className="pointer-events-none mt-20 select-none overflow-hidden">
          <p className="display text-outline whitespace-nowrap text-[18vw] leading-[0.8] opacity-40 lg:text-[15vw]">{settings.brandName}</p>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-white/[0.06] pt-8 text-xs text-mute md:flex-row md:items-center md:justify-between">
          <p>© {year} {settings.brandName}. All rights reserved.</p>
          <p className="max-w-xl md:text-center">
            Individual results vary. Nothing on this site is medical advice. HYROX is a trademark of its respective owner; we are an independent training provider.
          </p>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-white">Privacy</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
