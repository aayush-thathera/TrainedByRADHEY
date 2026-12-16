import Link from "next/link";
import { RequestControls, DeleteRow } from "@/components/admin/Widgets";
import { PageHeader, Table } from "@/components/dashboard/ui";
import { findMany } from "@/lib/db";
import { cn, formatDate } from "@/lib/format";
import type { Booking } from "@/lib/types";
import { waHref } from "@/lib/whatsapp";

const FILTERS = ["all", "new", "contacted", "scheduled", "completed", "cancelled"];

export default async function AdminBookings({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status = "all" } = await searchParams;
  const bookings = await findMany<Booking>("bookings", status === "all" ? {} : { status: status as Booking["status"] }, { sort: { createdAt: -1 }, limit: 500 });
  return (
    <>
      <PageHeader title="Booking requests" subtitle="Consultation requests from the booking form. Contact the person, then update the status." />
      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Link key={f} href={f === "all" ? "/admin/bookings" : `/admin/bookings?status=${f}`} className={cn("border px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em]", status === f ? "border-ember bg-ember text-black" : "border-white/15 text-mute hover:text-white")}>
            {f}
          </Link>
        ))}
      </div>
      <Table head={["Request", "Contact", "Program", "Goals & message", "Status / notes", ""]} empty={!bookings.length}>
        {bookings.map((b) => (
          <tr key={b._id} className="align-top">
            <td className="whitespace-nowrap">
              <p className="font-bold">{b.fullName}</p>
              <p className="text-xs text-mute">Age {b.age} · {b.ref}</p>
              <p className="text-xs text-mute">Sent {formatDate(b.createdAt)}</p>
              <p className="text-xs">Preferred <b>{formatDate(b.preferredDate)}</b></p>
            </td>
            <td className="text-xs">
              <a href={`tel:${b.phone}`} className="block hover:text-ember">{b.phone}</a>
              <a href={`mailto:${b.email}`} className="block text-mute hover:text-ember">{b.email}</a>
              <a href={waHref(b.phone.replace(/\D/g, "").length === 10 ? `91${b.phone.replace(/\D/g, "")}` : b.phone, `Hello ${b.fullName.split(" ")[0]}, thanks for your consultation request (${b.ref}).`)} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block font-bold text-[#25D366]">WhatsApp →</a>
              {b.guardian && (
                <div className="mt-2 border-l-2 border-ember pl-2">
                  <p className="font-bold text-ember">Guardian</p>
                  <p>{b.guardian.name} ({b.guardian.relationship})</p>
                  <p>{b.guardian.phone}</p>
                  <p className="text-mute">Consent: {b.guardian.consent ? "yes" : "no"}</p>
                </div>
              )}
            </td>
            <td className="text-xs"><p className="font-bold">{b.programName}</p><p className="text-mute">{b.planName || "No plan chosen"}</p></td>
            <td className="max-w-xs text-xs"><p>{b.goals}</p>{b.message && <p className="mt-2 text-mute">“{b.message}”</p>}</td>
            <td className="w-48"><RequestControls endpoint={`/api/admin/bookings/${b._id}`} status={b.status} notes={b.notes} /></td>
            <td><DeleteRow url={`/api/admin/bookings/${b._id}`} /></td>
          </tr>
        ))}
      </Table>
    </>
  );
}
