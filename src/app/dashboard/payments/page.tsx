import { Badge, PageHeader, Table } from "@/components/dashboard/ui";
import { requireUser } from "@/lib/auth";
import { formatDate, formatINR } from "@/lib/format";
import { getPayments } from "@/lib/member";

export default async function PaymentsPage() {
  const user = await requireUser("/dashboard/payments");
  const payments = await getPayments(user._id);
  return (
    <>
      <PageHeader title="Payment history" subtitle="Online and recorded payments." />
      <Table head={["Date", "Program / plan", "Duration", "Amount", "Method", "Reference", "Status"]} empty={!payments.length}>
        {payments.map((p) => (
          <tr key={p._id}>
            <td className="whitespace-nowrap">{formatDate(p.paidAt ?? p.createdAt)}</td>
            <td><span className="font-bold">{p.programName}</span><br /><span className="text-xs text-mute">{p.planName}</span></td>
            <td>{p.months} mo</td>
            <td className="font-bold">{formatINR(p.amount)}</td>
            <td className="capitalize">{p.method}</td>
            <td className="font-mono text-xs text-mute">{p.razorpayPaymentId ?? "—"}</td>
            <td><Badge status={p.status} /></td>
          </tr>
        ))}
      </Table>
    </>
  );
}
