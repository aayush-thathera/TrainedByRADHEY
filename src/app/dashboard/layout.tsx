import type { Metadata } from "next";
import { Shell } from "@/components/dashboard/Shell";
import { SiteProvider } from "@/components/site/SiteProvider";
import { requireUser } from "@/lib/auth";
import { getPrograms, getSettings, razorpayEnabled, resolveWhatsApp } from "@/lib/data";
import { isWhatsAppConfigured } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Member Dashboard", robots: { index: false, follow: false } };

const NAV = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/plans", label: "My plans" },
  { href: "/dashboard/schedule", label: "Workout schedule" },
  { href: "/dashboard/history", label: "Training history" },
  { href: "/dashboard/progress", label: "Progress" },
  { href: "/dashboard/bookings", label: "Consultations" },
  { href: "/dashboard/payments", label: "Payments" },
  { href: "/dashboard/profile", label: "Profile" },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/dashboard");
  const [settings, programs] = await Promise.all([getSettings(), getPrograms()]);
  const whatsapp = resolveWhatsApp(settings);
  const nav = user.role === "admin" ? [...NAV, { href: "/admin", label: "→ Admin dashboard" }] : NAV;
  return (
    <SiteProvider
      value={{
        brandName: settings.brandName,
        brandTagline: settings.brandTagline,
        whatsapp,
        whatsappConfigured: isWhatsAppConfigured(whatsapp),
        razorpay: razorpayEnabled(),
        user: { name: user.name, role: user.role },
        programs: programs.map((p) => ({ slug: p.slug, name: p.name, category: p.category, athlete: p.athlete, tagline: p.tagline, whatsappMessage: p.whatsappMessage })),
      }}
    >
      <Shell area="Member" brand={settings.brandName} user={{ name: user.name, email: user.email }} nav={nav}>
        {children}
      </Shell>
    </SiteProvider>
  );
}
