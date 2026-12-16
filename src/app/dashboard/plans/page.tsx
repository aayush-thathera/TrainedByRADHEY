import { Badge, Empty, PageHeader } from "@/components/dashboard/ui";
import { FormAlert } from "@/components/forms/Field";
import { Button } from "@/components/ui/Button";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { getMemberships } from "@/lib/member";

export default async function PlansPage({ searchParams }: { searchParams: Promise<{ paid?: string }> }) {
  const user = await requireUser("/dashboard/plans");
  const [{ paid }, memberships] = await Promise.all([searchParams, getMemberships(user._id)]);
  return (
    <>
      <PageHeader title="My plans" subtitle="Purchased memberships and their expiry." action={<Button href="/pricing" size="sm">Browse plans</Button>} />
      {paid === "1" && <div className="mb-6"><FormAlert kind="success">Payment verified — your membership has been activated.</FormAlert></div>}
      {memberships.length ? (
        <ul className="grid gap-4 md:grid-cols-2">
          {memberships.map((m) => (
            <li key={m._id} className="border border-white/10 bg-coal p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-ember">{m.programName}</p>
                  <p className="display mt-1 text-3xl">{m.planName}</p>
                </div>
                <Badge status={m.state} />
              </div>
              <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <div><dt className="text-xs text-mute">Duration</dt><dd>{m.months} month{m.months > 1 ? "s" : ""}</dd></div>
                <div><dt className="text-xs text-mute">Source</dt><dd className="capitalize">{m.source === "razorpay" ? "Online payment" : "Added by coach"}</dd></div>
                <div><dt className="text-xs text-mute">Starts</dt><dd>{formatDate(m.startDate)}</dd></div>
                <div><dt className="text-xs text-mute">Expires</dt><dd>{formatDate(m.endDate)}</dd></div>
              </dl>
              {(m.state === "active" || m.state === "upcoming") && <p className="mt-4 text-xs text-mute">{m.daysLeft} days remaining</p>}
              {m.state === "expired" && <div className="mt-4"><Button href={`/programs/${m.programSlug}#plans`} size="sm" variant="ghost">Renew</Button></div>}
            </li>
          ))}
        </ul>
      ) : (
        <Empty title="No plans yet" text="When you buy a plan online, or your coach adds one, it will appear here." action={<Button href="/pricing" arrow>Explore plans</Button>} />
      )}
    </>
  );
}
