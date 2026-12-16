import { Badge, PageHeader, Stat, Table } from "@/components/dashboard/ui";
import { findMany } from "@/lib/db";
import { razorpayEnabled } from "@/lib/data";
import { formatDate, formatINR } from "@/lib/format";
import type { Payment, User } from "@/lib/types";

export default async function AdminPayments() {
  const payments = await findMany<Payment>("payments", {}, { sort: { createdAt: -1 }, limit: 1000 });
  const users = await findMany<User>("users", { _id: { $in: [...new Set(payments.map((p) => p.userId))] } }, { projection: { passwordHash: 0 } });
  const name = (id: string) => users.find((u) => u._id === id)?.name ?? "—";
  const paid = payments.filter((p) => p.status === "paid");
  const total = paid.reduce((s, p) => s + p.amount, 0);
  return (
    <>
      <PageHeader title="Payment records" subtitle={razorpayEnabled() ? "Razorpay is configured — online payments are live." : "Razorpay keys not set — online checkout is disabled; plans route to WhatsApp. Manual payments can be recorded per customer."} />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Total collected" value={total ? formatINR(total) : "₹0"} />
        <Stat label="Paid transactions" value={paid.length} />
        <Stat label="Failed / abandoned" value={payments.length - paid.length} />
      </div>
      <Table head={["Date", "Customer", "Program / plan", "Amount", "Method", "Razorpay ref", "Status"]} empty={!payments.length}>
        {payments.map((p) => (
          <tr key={p._id}>
            <td className="whitespace-nowrap text-xs">{formatDate(p.paidAt ?? p.createdAt)}</td>
            <td className="font-bold">{name(p.userId)}</td>
            <td className="text-xs"><p>{p.programName}</p><p className="text-mute">{p.planName} · {p.months} mo</p></td>
            <td className="font-bold">{formatINR(p.amount)}</td>
            <td className="text-xs uppercase">{p.method}</td>
            <td className="font-mono text-[0.65rem] text-mute">{p.razorpayPaymentId ?? p.razorpayOrderId ?? p.note ?? "—"}</td>
            <td><Badge status={p.status} /></td>
          </tr>
        ))}
      </Table>
    </>
  );
}
