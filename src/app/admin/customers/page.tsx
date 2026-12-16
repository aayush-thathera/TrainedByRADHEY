import Link from "next/link";
import { CustomerCreateForm, RoleToggle } from "@/components/admin/Widgets";
import { Badge, PageHeader, Table } from "@/components/dashboard/ui";
import { requireAdmin } from "@/lib/auth";
import { findMany } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { membershipState } from "@/lib/member";
import type { Membership, User } from "@/lib/types";

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export default async function AdminCustomers({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const me = await requireAdmin();
  const { q = "" } = await searchParams;
  const rx = q ? { $regex: escapeRegex(q.slice(0, 60)), $options: "i" } : null;
  const users = await findMany<User>("users", rx ? { $or: [{ name: rx }, { email: rx }, { phone: rx }] } : {}, { sort: { createdAt: -1 }, limit: 500, projection: { passwordHash: 0 } });
  const memberships = await findMany<Membership>("memberships", { userId: { $in: users.map((u) => u._id) } });
  const activeBy = new Map<string, number>();
  memberships.map(membershipState).filter((m) => m.state === "active").forEach((m) => activeBy.set(m.userId, (activeBy.get(m.userId) ?? 0) + 1));
  return (
    <>
      <PageHeader title="Customers" subtitle={`${users.length} account${users.length === 1 ? "" : "s"}`} action={<CustomerCreateForm />} />
      <form className="mb-5 flex gap-2" action="/admin/customers">
        <input name="q" defaultValue={q} placeholder="Search name, email or phone…" className="field max-w-sm" aria-label="Search customers" />
        <button className="border border-white/15 px-4 text-xs font-bold uppercase tracking-[0.12em] hover:border-ember">Search</button>
      </form>
      <Table head={["Name", "Contact", "Joined", "Active plans", "Role", ""]} empty={!users.length}>
        {users.map((u) => (
          <tr key={u._id}>
            <td><Link href={`/admin/customers/${u._id}`} className="font-bold hover:text-ember">{u.name}</Link></td>
            <td className="text-xs"><p>{u.email}</p><p className="text-mute">{u.phone}</p></td>
            <td className="text-xs text-mute">{formatDate(u.createdAt)}</td>
            <td>{activeBy.get(u._id) ? <Badge status="active" /> : <span className="text-xs text-mute">—</span>}</td>
            <td><span className="text-xs uppercase tracking-[0.12em]">{u.role}</span></td>
            <td className="space-x-4 text-right whitespace-nowrap">
              <RoleToggle id={u._id} role={u.role} self={u._id === me._id} />
              <Link href={`/admin/customers/${u._id}`} className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-ember">Manage →</Link>
            </td>
          </tr>
        ))}
      </Table>
    </>
  );
}
