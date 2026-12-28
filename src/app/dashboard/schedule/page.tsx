import { Empty, PageHeader } from "@/components/dashboard/ui";
import { WhatsAppButton } from "@/components/ui/Button";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { getSchedule } from "@/lib/member";

export default async function SchedulePage() {
  const user = await requireUser("/dashboard/schedule");
  const schedule = await getSchedule(user._id);
  return (
    <>
      <PageHeader title="Workout schedule" subtitle={schedule ? `Set by your coach · updated ${formatDate(schedule.updatedAt)}` : "Your weekly training plan."} />
      {schedule?.days.length ? (
        <ol className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {schedule.days.map((d, i) => {
            const rest = /rest/i.test(d.focus);
            return (
              <li key={i} className={`border p-5 ${rest ? "border-white/[0.06]" : "border-white/10 bg-coal"}`}>
                <p className={`font-display text-2xl font-extrabold uppercase ${rest ? "text-white/30" : "text-ember"}`}>{d.day}</p>
                <p className="mt-2 font-bold">{d.focus}</p>
                <p className="mt-1 whitespace-pre-line text-sm text-mute">{d.detail}</p>
              </li>
            );
          })}
        </ol>
      ) : (
        <Empty title="Schedule coming soon" text="Your coach adds your personalised weekly schedule after your consultation and assessment." action={<WhatsAppButton message={`Namaste Radhey ji, this is ${user.name}. Could you share my workout schedule?`} size="sm">Ask your coach</WhatsAppButton>} />
      )}
    </>
  );
}
