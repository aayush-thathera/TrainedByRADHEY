import Link from "next/link";
import { Badge, Card, PageHeader, Stat } from "@/components/dashboard/ui";
import { count, findMany } from "@/lib/db";
import { getPlans, getSettings, getTrainer, razorpayEnabled, resolveWhatsApp } from "@/lib/data";
import { formatDate, formatINR } from "@/lib/format";
import { membershipState } from "@/lib/member";
import type { Booking, Enquiry, Membership, Payment } from "@/lib/types";
import { cloudinaryEnabled } from "@/lib/uploads";
import { isWhatsAppConfigured } from "@/lib/whatsapp";

export default async function AdminHome() {
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();
  const [settings, trainer, plans, customers, newBookings, newEnquiries, memberships, paidThisMonth, bookings, enquiries] = await Promise.all([
    getSettings(),
    getTrainer(),
    getPlans(),
    count("users", { role: "customer" }),
    count("bookings", { status: "new" }),
    count("enquiries", { status: "new" }),
    findMany<Membership>("memberships", {}),
    findMany<Payment>("payments", { status: "paid", paidAt: { $gte: monthStart } }),
    findMany<Booking>("bookings", {}, { sort: { createdAt: -1 }, limit: 6 }),
    findMany<Enquiry>("enquiries", {}, { sort: { createdAt: -1 }, limit: 4 }),
  ]);
  const active = memberships.map(membershipState).filter((m) => m.state === "active");
  const expiringSoon = active.filter((m) => m.daysLeft <= 14);
  const revenue = paidThisMonth.reduce((s, p) => s + p.amount, 0);
  const unpriced = plans.filter((p) => Object.values(p.prices).every((v) => v === null)).length;
  const checks = [
    { ok: isWhatsAppConfigured(resolveWhatsApp(settings)), label: "WhatsApp number configured", href: "/admin/settings" },
    { ok: unpriced === 0, label: unpriced ? `${unpriced} plans still show ₹XXXX` : "All plans priced", href: "/admin/pricing" },
    { ok: !/^\[/.test(trainer.name), label: "Trainer profile completed", href: "/admin/trainer" },
    { ok: !!settings.contact.email || !!settings.contact.phone, label: "Contact details added", href: "/admin/settings" },
    { ok: razorpayEnabled(), label: "Razorpay online payments (RAZORPAY_KEY_ID / SECRET)", href: "/admin/payments" },
    {
      ok: cloudinaryEnabled(),
      label: process.env.VERCEL ? "Cloudinary image hosting (required on Vercel for uploads)" : "Cloudinary image hosting (optional — local storage in use)",
      href: "/admin/transformations",
    },
  ];
  return (
    <>
      <PageHeader title="Overview" subtitle={`Today is ${formatDate(new Date().toISOString(), { weekday: "long", day: "numeric", month: "long" })}`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="New bookings" value={newBookings} href="/admin/bookings?status=new" />
        <Stat label="New youth enquiries" value={newEnquiries} href="/admin/enquiries?status=new" />
        <Stat label="Active memberships" value={active.length} hint={`${expiringSoon.length} expiring within 14 days`} href="/admin/customers" />
        <Stat label="Revenue this month" value={formatINR(revenue).replace("₹XXXX", "₹0")} hint={`${customers} customers`} href="/admin/payments" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="Latest bookings" className="lg:col-span-2" action={<Link href="/admin/bookings" className="text-xs font-bold uppercase tracking-[0.14em] text-ember">All →</Link>}>
          {bookings.length ? (
            <ul className="divide-y divide-white/[0.06]">
              {bookings.map((b) => (
                <li key={b._id} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-bold">{b.fullName} <span className="font-normal text-mute">· {b.programName}</span></p>
                    <p className="text-xs text-mute">{b.ref} · preferred {formatDate(b.preferredDate)} · {b.phone}</p>
                  </div>
                  <Badge status={b.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-mute">No bookings yet.</p>
          )}
        </Card>
        <Card title="Launch checklist">
          <ul className="space-y-3 text-sm">
            {checks.map((c) => (
              <li key={c.label}>
                <Link href={c.href} className="flex items-start gap-3 hover:text-ember">
                  <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-[0.65rem] font-bold ${c.ok ? "bg-emerald-500/20 text-emerald-300" : "bg-ember text-black"}`}>{c.ok ? "✓" : "!"}</span>
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <Card title="Latest youth enquiries" className="mt-6" action={<Link href="/admin/enquiries" className="text-xs font-bold uppercase tracking-[0.14em] text-ember">All →</Link>}>
        {enquiries.length ? (
          <ul className="divide-y divide-white/[0.06]">
            {enquiries.map((e) => (
              <li key={e._id} className="flex items-center justify-between gap-4 py-3 text-sm">
                <p><b>{e.parentName}</b> <span className="text-mute">for {e.childName} ({e.childAge}) · {e.ref}</span></p>
                <Badge status={e.status} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-mute">No enquiries yet.</p>
        )}
      </Card>
    </>
  );
}
