import { Badge, PageHeader, Table } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/Button";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { getBookings } from "@/lib/member";

export default async function BookingsPage() {
  const user = await requireUser("/dashboard/bookings");
  const bookings = await getBookings(user._id, user.email);
  return (
    <>
      <PageHeader title="Consultations" subtitle="Requests you've submitted and their status." action={<Button href="/book" size="sm">New request</Button>} />
      <Table head={["Ref", "Program", "Plan", "Preferred date", "Submitted", "Status"]} empty={!bookings.length}>
        {bookings.map((b) => (
          <tr key={b._id}>
            <td className="font-mono text-xs">{b.ref}</td>
            <td className="font-bold">{b.programName}</td>
            <td>{b.planName || "—"}</td>
            <td>{formatDate(b.preferredDate)}</td>
            <td className="text-mute">{formatDate(b.createdAt)}</td>
            <td><Badge status={b.status} /></td>
          </tr>
        ))}
      </Table>
      <p className="mt-4 text-xs text-mute">A request is confirmed once our coach contacts you to agree a time.</p>
    </>
  );
}
