import type { Metadata } from "next";
import { BeastCanvas } from "@/components/beast/BeastCanvas";
import { BeastDirector } from "@/components/beast/BeastDirector";
import { AnnouncementBar } from "@/components/site/AnnouncementBar";
import { Cursor, DevNotice, WhatsAppFloat } from "@/components/site/Floating";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { Preloader } from "@/components/site/Preloader";
import { SiteProvider, type SiteContextValue } from "@/components/site/SiteProvider";
import { SmoothScroll } from "@/components/site/SmoothScroll";
import { getCurrentUser } from "@/lib/auth";
import { getPrograms, getSettings, razorpayEnabled, resolveWhatsApp } from "@/lib/data";
import { isWhatsAppConfigured } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    title: { absolute: s.seo.title, template: `%s | ${s.brandName}` },
    description: s.seo.description,
    openGraph: { type: "website", siteName: s.brandName, title: s.seo.title, description: s.seo.description, locale: "en_IN" },
    twitter: { card: "summary_large_image", title: s.seo.title, description: s.seo.description },
  };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, programs, user] = await Promise.all([getSettings(), getPrograms(), getCurrentUser().catch(() => null)]);
  const whatsapp = resolveWhatsApp(settings);
  const ctx: SiteContextValue = {
    brandName: settings.brandName,
    brandTagline: settings.brandTagline,
    whatsapp,
    whatsappConfigured: isWhatsAppConfigured(whatsapp),
    razorpay: razorpayEnabled(),
    user: user ? { name: user.name, role: user.role } : null,
    programs: programs.map((p) => ({
      slug: p.slug,
      name: p.name,
      category: p.category,
      athlete: p.athlete,
      tagline: p.tagline,
      whatsappMessage: p.whatsappMessage,
    })),
  };

  return (
    <SiteProvider value={ctx}>
      <Preloader brand={settings.brandName} />
      <SmoothScroll />
      <BeastCanvas />
      <BeastDirector />
      <div className="grain relative z-10 flex min-h-dvh flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-ember focus:px-4 focus:py-2 focus:text-black">
          Skip to content
        </a>
        {settings.announcement.enabled && (
          <AnnouncementBar text={settings.announcement.text} linkLabel={settings.announcement.linkLabel} linkHref={settings.announcement.linkHref} />
        )}
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer settings={settings} programs={ctx.programs} />
      </div>
      <WhatsAppFloat />
      <Cursor />
      <DevNotice />
    </SiteProvider>
  );
}
