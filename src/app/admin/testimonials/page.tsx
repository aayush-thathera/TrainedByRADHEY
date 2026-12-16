import Link from "next/link";
import { TestimonialEditor } from "@/components/admin/Editors";
import { Badge, PageHeader } from "@/components/dashboard/ui";
import { findMany, findOne } from "@/lib/db";
import { getPrograms } from "@/lib/data";
import type { Testimonial } from "@/lib/types";

export default async function AdminTestimonials({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const [items, programs, current] = await Promise.all([
    findMany<Testimonial>("testimonials", {}, { sort: { order: 1, createdAt: -1 } }),
    getPrograms(true),
    edit && edit !== "new" ? findOne<Testimonial>("testimonials", { _id: edit }) : Promise.resolve(null),
  ]);
  return (
    <>
      <PageHeader
        title="Testimonials"
        subtitle="Real members only, in their own words, published with written consent."
        action={<Link href="/admin/testimonials?edit=new" className="bg-ember px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.14em] text-black">+ Add</Link>}
      />
      {edit && (
        <div className="mb-8 border border-white/10 bg-coal p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-extrabold uppercase">{current ? "Edit testimonial" : "New testimonial"}</h2>
            <Link href="/admin/testimonials" className="text-xs text-mute hover:text-white">Close ✕</Link>
          </div>
          <TestimonialEditor key={edit} item={current} programs={programs.map((p) => p.name)} />
        </div>
      )}
      {items.length ? (
        <ul className="grid gap-4 md:grid-cols-2">
          {items.map((t) => (
            <li key={t._id} className="flex items-start justify-between gap-4 border border-white/10 bg-coal p-5">
              <div className="min-w-0">
                <p className="font-bold">{t.name} <span className="text-xs font-normal text-mute">· {t.program || "—"}</span></p>
                <p className="mt-1 line-clamp-2 text-sm text-mute">{t.quote}</p>
                <div className="mt-3 flex gap-2">
                  <Badge status={t.published ? "active" : "paused"} />
                  {!t.consent && <span className="text-xs text-amber-300">No consent recorded</span>}
                </div>
              </div>
              <Link href={`/admin/testimonials?edit=${t._id}`} className="shrink-0 text-[0.65rem] font-bold uppercase tracking-[0.12em] text-ember">Edit →</Link>
            </li>
          ))}
        </ul>
      ) : (
        !edit && <p className="border border-dashed border-white/15 p-10 text-center text-sm text-mute">No testimonials yet. The website shows an honest empty state until you add real, consented reviews.</p>
      )}
    </>
  );
}
