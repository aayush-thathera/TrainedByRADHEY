import Link from "next/link";
import { PlanEditor } from "@/components/admin/Editors";
import { PageHeader } from "@/components/dashboard/ui";
import { getPlans, getPrograms } from "@/lib/data";
import { cn, formatINR } from "@/lib/format";

export default async function AdminPricing({ searchParams }: { searchParams: Promise<{ program?: string }> }) {
  const [{ program: sel }, programs, plans] = await Promise.all([searchParams, getPrograms(true), getPlans()]);
  const program = programs.find((p) => p.slug === sel) ?? programs[0];
  const tiers = plans.filter((p) => p.programSlug === program?.slug);
  const list = programs.map((p) => ({ slug: p.slug, name: p.name }));
  return (
    <>
      <PageHeader title="Pricing plans" subtitle="Every program has its own tiers and 1/3/6/12-month prices. Empty prices show ₹XXXX and route to WhatsApp." />
      <div className="mb-8 flex flex-wrap gap-2">
        {programs.map((p) => (
          <Link key={p.slug} href={`/admin/pricing?program=${p.slug}`} className={cn("border px-3 py-1.5 text-xs font-bold uppercase tracking-[0.1em]", p.slug === program?.slug ? "border-ember bg-ember text-black" : "border-white/15 text-mute hover:text-white")}>
            {p.name}
          </Link>
        ))}
      </div>
      {program && (
        <div className="space-y-6">
          {tiers.map((t) => (
            <details key={t._id} className="group border border-white/10 bg-coal" open={tiers.length === 1}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-6">
                <span>
                  <span className="font-display text-2xl font-extrabold uppercase">{t.name}</span>
                  {t.featured && <span className="ml-3 bg-ember px-2 py-0.5 text-[0.6rem] font-bold uppercase text-black">Recommended</span>}
                  <span className="mt-1 block text-xs text-mute">1m {formatINR(t.prices.m1)} · 3m {formatINR(t.prices.m3)} · 6m {formatINR(t.prices.m6)} · 12m {formatINR(t.prices.m12)}</span>
                </span>
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-ember group-open:hidden">Edit</span>
              </summary>
              <div className="border-t border-white/10 p-6"><PlanEditor plan={t} programs={list} programSlug={program.slug} /></div>
            </details>
          ))}
          <details className="border border-dashed border-white/20 bg-coal/50">
            <summary className="cursor-pointer list-none p-6 text-sm font-bold uppercase tracking-[0.14em] text-ember">+ Add a plan to {program.name}</summary>
            <div className="border-t border-white/10 p-6"><PlanEditor plan={null} programs={list} programSlug={program.slug} /></div>
          </details>
        </div>
      )}
    </>
  );
}
