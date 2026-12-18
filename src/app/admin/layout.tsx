import type { Metadata } from "next";
import { Shell } from "@/components/dashboard/Shell";
import { SiteProvider } from "@/components/site/SiteProvider";
import { requireAdmin } from "@/lib/auth";
import { count } from "@/lib/db";
import { getPrograms, getSettings, razorpayEnabled, resolveWhatsApp } from "@/lib/data";
import { isWhatsAppConfigured } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin("/admin");
  const [settings, programs, newBookings, newEnquiries] = await Promise.all([getSettings(), getPrograms(true), count("bookings", { status: "new" }), count("enquiries", { status: "new" })]);
  const whatsapp = resolveWhatsApp(settings);
  const nav = [
    { href: "/admin", label: "Overview" },
    { href: "/admin/bookings", label: "Bookings", badge: newBookings },
    { href: "/admin/enquiries", label: "Youth enquiries", badge: newEnquiries },
    { href: "/admin/customers", label: "Customers" },
    { href: "/admin/payments", label: "Payments" },
    { href: "/admin/programs", label: "Programs" },
    { href: "/admin/pricing", label: "Pricing plans" },
    { href: "/admin/trainer", label: "Trainer" },
    { href: "/admin/transformations", label: "Transformations" },
    { href: "/admin/testimonials", label: "Testimonials" },
    { href: "/admin/settings", label: "Site settings" },
  ];
  const configured = isWhatsAppConfigured(whatsapp);
  return (
    <SiteProvider
      value={{
        brandName: settings.brandName,
        brandTagline: settings.brandTagline,
        whatsapp,
        whatsappConfigured: configured,
        razorpay: razorpayEnabled(),
        user: { name: user.name, role: user.role },
        programs: programs.map((p) => ({ slug: p.slug, name: p.name, category: p.category, athlete: p.athlete, tagline: p.tagline, whatsappMessage: p.whatsappMessage })),
      }}
    >
      <Shell
        area="Admin"
        brand={settings.brandName}
        user={{ name: user.name, email: user.email }}
        nav={nav}
        banner={
          !configured ? (
            <a href="/admin/settings" className="block bg-ember px-4 py-2 text-center text-xs font-bold uppercase tracking-[0.14em] text-black">
              WhatsApp number not set — enquiry buttons won&apos;t reach you. Set it in Site settings →
            </a>
          ) : null
        }
      >
        {children}
      </Shell>
    </SiteProvider>
  );
}
