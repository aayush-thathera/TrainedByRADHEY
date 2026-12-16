import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteRow, MembershipForm, MembershipStatus, ScheduleEditor } from "@/components/admin/Widgets";
import { SessionForm } from "@/components/dashboard/MemberForms";
import { ProgressChart } from "@/components/dashboard/ProgressChart";
import { Badge, Card, PageHeader, Table } from "@/components/dashboard/ui";
import { findOne } from "@/lib/db";
import { getPlans, getPrograms } from "@/lib/data";
import { formatDate, formatINR } from "@/lib/format";
import { getBookings, getMemberships, getPayments, getProgress, getSchedule, getSessions } from "@/lib/member";
import type { User } from "@/lib/types";

export default async function AdminCustomer({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await findOne<User>("users", { _id: id });
  if (!user) notFound();
  const [memberships, payments, sessions, progress, schedule, bookings, plans, programs] = await Promise.all([
    getMemberships(id),
    getPayments(id),
    getSessions(id, 50),
    getProgress(id),
    getSchedule(id),
    getBookings(id, user.email),
    getPlans(),
    getPrograms(true),
  ]);
  const progName = (slug: string) => programs.find((p) => p.slug === slug)?.name ?? slug;
  const planOptions = plans.map((p) => ({ _id: p._id, label: `${progName(p.programSlug)} — ${p.name}` }));
  const weights = progress.filter((p) => p.weightKg !== null).map((p) => ({ date: p.date, value: p.weightKg as number }));
  return (
    <>
      <Link href="/admin/customers" className="text-xs font-bold uppercase tracking-[0.14em] text-mute hover:text-white">← Customers</Link>
      <PageHeader title={user.name} subtitle={`${user.email} · ${user.phone} · ${user.role} · joined ${formatDate(user.createdAt)}${user.age ? ` · age ${user.age}` : ""}`} />
      {user.goals && <p className="-mt-4 mb-6 text-sm text-mute">Goals: {user.goals}</p>}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Memberships" className="lg:col-span-2">
          {memberships.length > 0 && (
            <div className="mb-6">
              <Table head={["Program / plan", "Period", "Source", "State", "Set status", ""]}>
                {memberships.map((m) => (
                  <tr key={m._id}>
                    <td><b>{m.programName}</b><br /><span className="text-xs text-mute">{m.planName} · {m.months} mo</span></td>
                    <td className="text-xs">{formatDate(m.startDate)} → {formatDate(m.endDate)}</td>
                    <td className="text-xs capitalize">{m.source}</td>
                    <td><Badge status={m.state} /></td>
                    <td className="w-36"><MembershipStatus id={m._id} status={m.status} /></td>
                    <td><DeleteRow url={`/api/admin/memberships/${m._id}`} /></td>
                  </tr>
                ))}
              </Table>
            </div>
          )}
          <p className="label">Add membership</p>
          <MembershipForm userId={id} plans={planOptions} />
        </Card>
        <Card title="Workout schedule" className="lg:col-span-2"><ScheduleEditor userId={id} initial={schedule?.days ?? []} /></Card>
        <Card title="Log a coached session">
          <SessionForm endpoint={`/api/admin/customers/${id}/sessions`} submitLabel="Log session" />
          <ul className="mt-6 divide-y divide-white/[0.06] text-sm">
            {sessions.map((s) => (
              <li key={s._id} className="flex items-center justify-between gap-3 py-2.5">
                <span><b>{formatDate(s.date)}</b> · {s.title} <span className="text-xs text-mute">({s.loggedBy}{s.durationMin ? `, ${s.durationMin} min` : ""})</span></span>
                <DeleteRow url={`/api/admin/sessions/${s._id}`} />
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Progress"><ProgressChart points={weights} unit="kg" label="Body weight" /></Card>
        <Card title="Payments">
          {payments.length ? (
            <ul className="divide-y divide-white/[0.06] text-sm">
              {payments.map((p) => (
                <li key={p._id} className="flex justify-between py-2.5"><span>{formatDate(p.paidAt ?? p.createdAt)} · {p.planName} ({p.months} mo) · {p.method}</span><span className="font-bold">{formatINR(p.amount)} <Badge status={p.status} /></span></li>
              ))}
            </ul>
          ) : <p className="text-sm text-mute">No payments recorded.</p>}
        </Card>
        <Card title="Consultation bookings">
          {bookings.length ? (
            <ul className="divide-y divide-white/[0.06] text-sm">
              {bookings.map((b) => (
                <li key={b._id} className="flex justify-between py-2.5"><span>{b.ref} · {b.programName} · {formatDate(b.preferredDate)}</span><Badge status={b.status} /></li>
              ))}
            </ul>
          ) : <p className="text-sm text-mute">No bookings.</p>}
        </Card>
      </div>
    </>
  );
}
