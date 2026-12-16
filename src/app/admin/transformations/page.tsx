import Link from "next/link";
import { TransformationEditor } from "@/components/admin/Editors";
import { SmartImage } from "@/components/home/Sections";
import { Badge, PageHeader } from "@/components/dashboard/ui";
import { findMany, findOne } from "@/lib/db";
import { getPrograms } from "@/lib/data";
import type { Transformation } from "@/lib/types";

export default async function AdminTransformations({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const [items, programs, current] = await Promise.all([
    findMany<Transformation>("transformations", {}, { sort: { order: 1, createdAt: -1 } }),
    getPrograms(true),
    edit && edit !== "new" ? findOne<Transformation>("transformations", { _id: edit }) : Promise.resolve(null),
  ]);
  return (
    <>
      <PageHeader
        title="Transformations"
        subtitle="Before/after images of real members, published with their written consent."
        action={<Link href="/admin/transformations?edit=new" className="bg-ember px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.14em] text-black">+ Add</Link>}
      />
      {edit && (
        <div className="mb-8 border border-white/10 bg-coal p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-extrabold uppercase">{current ? "Edit transformation" : "New transformation"}</h2>
            <Link href="/admin/transformations" className="text-xs text-mute hover:text-white">Close ✕</Link>
          </div>
          <TransformationEditor key={edit} item={current} programs={programs.map((p) => p.name)} />
        </div>
      )}
      {items.length ? (
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((t) => (
            <li key={t._id} className="border border-white/10 bg-coal">
              <div className="grid grid-cols-2">
                {[t.beforeImage, t.afterImage].map((src, i) => (
                  <div key={i} className="relative aspect-square bg-ink">{src && <SmartImage src={src} alt="" className="object-cover" sizes="200px" />}</div>
                ))}
              </div>
              <div className="flex items-start justify-between gap-3 p-4">
                <div>
                  <p className="font-bold">{t.title}</p>
                  <p className="text-xs text-mute">{t.program} {t.duration && `· ${t.duration}`}</p>
                  <div className="mt-2 flex gap-2">
                    <Badge status={t.published ? "active" : "paused"} />
                    {!t.consent && <span className="text-xs text-amber-300">No consent</span>}
                  </div>
                </div>
                <Link href={`/admin/transformations?edit=${t._id}`} className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-ember">Edit →</Link>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        !edit && <p className="border border-dashed border-white/15 p-10 text-center text-sm text-mute">No transformations yet. The homepage gallery shows an honest empty state until you add real, consented results.</p>
      )}
    </>
  );
}
