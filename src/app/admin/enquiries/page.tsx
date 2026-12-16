import Link from "next/link";
import { DeleteRow, RequestControls } from "@/components/admin/Widgets";
import { PageHeader, Table } from "@/components/dashboard/ui";
import { findMany } from "@/lib/db";
import { cn, formatDate } from "@/lib/format";
import type { Enquiry } from "@/lib/types";

const FILTERS = ["all", "new", "contacted", "scheduled", "completed", "cancelled"];

export default async function AdminEnquiries({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status = "all" } = await searchParams;
  const items = await findMany<Enquiry>("enquiries", status === "all" ? {} : { status: status as Enquiry["status"] }, { sort: { createdAt: -1 }, limit: 500 });
  return (
    <>
      <PageHeader title="Youth enquiries" subtitle="Parent/guardian enquiries for the Youth Athletic Development program." />
      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Link key={f} href={f === "all" ? "/admin/enquiries" : `/admin/enquiries?status=${f}`} className={cn("border px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em]", status === f ? "border-ember bg-ember text-black" : "border-white/15 text-mute hover:text-white")}>
            {f}
          </Link>
        ))}
      </div>
      <Table head={["Parent / guardian", "Athlete", "Details", "Consents", "Status / notes", ""]} empty={!items.length}>
        {items.map((e) => (
          <tr key={e._id} className="align-top text-xs">
            <td>
              <p className="text-sm font-bold">{e.parentName}</p>
              <p className="text-mute">{e.relationship} · {e.ref}</p>
              <a href={`tel:${e.parentPhone}`} className="block hover:text-ember">{e.parentPhone}</a>
              <a href={`mailto:${e.parentEmail}`} className="block text-mute hover:text-ember">{e.parentEmail}</a>
              {e.contactTime && <p className="mt-1">Best time: {e.contactTime}</p>}
              <p className="mt-1 text-mute">{formatDate(e.createdAt)}</p>
            </td>
            <td><p className="text-sm font-bold">{e.childName}</p><p>Age {e.childAge}</p><p className="text-mute">Experience: {e.experience}</p>{e.activities && <p className="text-mute">{e.activities}</p>}</td>
            <td className="max-w-xs"><p>Goals: {e.goals.join(", ")}</p>{e.health && <p className="mt-2 text-amber-300">Health: {e.health}</p>}{e.message && <p className="mt-2 text-mute">“{e.message}”</p>}</td>
            <td>{Object.entries(e.consents).map(([k, v]) => <p key={k}>{v ? "✓" : "✗"} {k}</p>)}</td>
            <td className="w-48"><RequestControls endpoint={`/api/admin/enquiries/${e._id}`} status={e.status} notes={e.notes} /></td>
            <td><DeleteRow url={`/api/admin/enquiries/${e._id}`} /></td>
          </tr>
        ))}
      </Table>
    </>
  );
}
