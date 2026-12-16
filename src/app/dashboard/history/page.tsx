import { DeleteButton, SessionForm } from "@/components/dashboard/MemberForms";
import { Badge, Card, PageHeader, Table } from "@/components/dashboard/ui";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { getSessions } from "@/lib/member";

export default async function HistoryPage() {
  const user = await requireUser("/dashboard/history");
  const sessions = await getSessions(user._id);
  return (
    <>
      <PageHeader title="Training history" subtitle="Sessions logged by you and your coach." />
      <Card title="Log a workout" className="mb-6"><SessionForm /></Card>
      <Table head={["Date", "Session", "Duration", "Notes", "Logged by", ""]} empty={!sessions.length}>
        {sessions.map((s) => (
          <tr key={s._id}>
            <td className="whitespace-nowrap">{formatDate(s.date)}</td>
            <td className="font-bold">{s.title}</td>
            <td>{s.durationMin ? `${s.durationMin} min` : "—"}</td>
            <td className="max-w-xs text-mute">{s.notes || "—"}</td>
            <td><Badge status={s.loggedBy === "coach" ? "scheduled" : "created"} /> <span className="ml-1 text-xs text-mute">{s.loggedBy}</span></td>
            <td className="text-right">{s.loggedBy === "self" && <DeleteButton url={`/api/me/sessions/${s._id}`} />}</td>
          </tr>
        ))}
      </Table>
    </>
  );
}
