import Link from "next/link";
import { Badge, Card, Empty, PageHeader, Stat } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/Button";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { getBookings, getMemberships, getProgress, getSessions } from "@/lib/member";

export default async function DashboardHome() {
  const user = await requireUser();
  const [memberships, bookings, progress, sessions] = await Promise.all([getMemberships(user._id), getBookings(user._id, user.email), getProgress(user._id), getSessions(user._id, 5)]);
  const active = memberships.filter((m) => m.state === "active" || m.state === "upcoming");
  const nextBooking = bookings.find((b) => b.status === "new" || b.status === "contacted" || b.status === "scheduled");
  const lastWeight = [...progress].reverse().find((p) => p.weightKg !== null);
  return (
    <>
      <PageHeader title={`Hey, ${user.name.split(" ")[0]}`} subtitle="Your training at a glance." action={<Button href="/book" size="sm">Book consultation</Button>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Active plans" value={active.length} href="/dashboard/plans" />
        <Stat label="Days left" value={active[0] ? Math.max(0, active[0].daysLeft) : "—"} hint={active[0] ? `Expires ${formatDate(active[0].endDate)}` : "No active plan"} />
        <Stat label="Sessions logged" value={sessions.length ? `${sessions.length}${sessions.length === 5 ? "+" : ""}` : 0} href="/dashboard/history" />
        <Stat label="Latest weight" value={lastWeight ? `${lastWeight.weightKg}` : "—"} hint={lastWeight ? `kg · ${formatDate(lastWeight.date)}` : "Log progress"} href="/dashboard/progress" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Membership" action={<Link href="/dashboard/plans" className="text-xs font-bold uppercase tracking-[0.14em] text-ember">All plans →</Link>}>
          {active.length ? (
            <ul className="space-y-4">
              {active.map((m) => {
                const total = Math.max(1, (new Date(m.endDate).getTime() - new Date(m.startDate).getTime()) / 86_400_000);
                const pct = Math.min(100, Math.max(0, 100 - (m.daysLeft / total) * 100));
                return (
                  <li key={m._id}>
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-bold">{m.programName} · {m.planName}</p>
                      <Badge status={m.state} />
                    </div>
                    <p className="mt-1 text-xs text-mute">{formatDate(m.startDate)} → {formatDate(m.endDate)} · {m.months} month{m.months > 1 ? "s" : ""}</p>
                    <div className="mt-3 h-1.5 bg-white/10"><div className="h-full bg-ember" style={{ width: `${pct}%` }} /></div>
                    <p className="mt-1 text-xs text-mute">{m.daysLeft > 0 ? `${m.daysLeft} days remaining` : "Ends today"}</p>
                  </li>
                );
              })}
            </ul>
          ) : (
            <Empty title="No active plan" text="Choose a program and plan to get started." action={<Button href="/pricing" size="sm" arrow>View plans</Button>} />
          )}
        </Card>
        <Card title="Next consultation" action={<Link href="/dashboard/bookings" className="text-xs font-bold uppercase tracking-[0.14em] text-ember">All →</Link>}>
          {nextBooking ? (
            <div>
              <div className="flex items-center justify-between"><p className="font-bold">{nextBooking.programName}</p><Badge status={nextBooking.status} /></div>
              <p className="mt-1 text-sm text-mute">Preferred date {formatDate(nextBooking.preferredDate)} · Ref {nextBooking.ref}</p>
              <p className="mt-3 text-xs text-mute">We&apos;ll contact you to confirm the exact time.</p>
            </div>
          ) : (
            <Empty title="No upcoming consultation" action={<Button href="/book" size="sm" variant="ghost">Request one</Button>} />
          )}
        </Card>
      </div>
    </>
  );
}
