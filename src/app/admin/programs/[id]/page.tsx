import Link from "next/link";
import { notFound } from "next/navigation";
import { ProgramEditor } from "@/components/admin/Editors";
import { PageHeader } from "@/components/dashboard/ui";
import { findOne } from "@/lib/db";
import type { Program } from "@/lib/types";

export default async function AdminProgramEdit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const program = id === "new" ? null : await findOne<Program>("programs", { _id: id });
  if (id !== "new" && !program) notFound();
  return (
    <>
      <Link href="/admin/programs" className="text-xs font-bold uppercase tracking-[0.14em] text-mute hover:text-white">← Programs</Link>
      <PageHeader
        title={program ? program.name : "New program"}
        subtitle={program ? `/programs/${program.slug}` : "Create a program with its own detail page. Add pricing plans after saving."}
        action={program ? <a href={`/programs/${program.slug}`} target="_blank" className="text-xs font-bold uppercase tracking-[0.14em] text-ember">View live ↗</a> : undefined}
      />
      <div className="border border-white/10 bg-coal p-6">
        <ProgramEditor program={program} />
      </div>
    </>
  );
}
