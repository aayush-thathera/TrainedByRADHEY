import Link from "next/link";
import { PageHeader, Table } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/Button";
import { ATHLETES } from "@/config/athletes";
import { getPlans, getPrograms } from "@/lib/data";

export default async function AdminPrograms() {
  const [programs, plans] = await Promise.all([getPrograms(true), getPlans()]);
  return (
    <>
      <PageHeader title="Programs" subtitle="Each program has its own detail page, content and pricing plans." action={<Button href="/admin/programs/new" size="sm">+ New program</Button>} />
      <Table head={["#", "Program", "Category", "AthleteKind", "Plans", "Status", ""]}>
        {programs.map((p) => (
          <tr key={p._id}>
            <td className="text-mute">{p.order}</td>
            <td><Link href={`/admin/programs/${p._id}`} className="font-bold hover:text-ember">{p.name}</Link><p className="text-xs text-mute">/programs/{p.slug}</p></td>
            <td className="text-xs uppercase">{p.category}</td>
            <td className="text-xs">{ATHLETES[p.athlete]?.name}</td>
            <td><Link href={`/admin/pricing?program=${p.slug}`} className="text-xs text-ember hover:underline">{plans.filter((t) => t.programSlug === p.slug).length} plans</Link></td>
            <td className="text-xs">{p.published ? "Published" : <span className="text-amber-300">Draft</span>}</td>
            <td className="space-x-4 text-right whitespace-nowrap">
              <a href={`/programs/${p.slug}`} target="_blank" className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-mute hover:text-white">View ↗</a>
              <Link href={`/admin/programs/${p._id}`} className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-ember">Edit →</Link>
            </td>
          </tr>
        ))}
      </Table>
    </>
  );
}
