import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { ArrowUpRight, WhatsAppIcon } from "@/components/ui/icons";
import { PlayerClient } from "@/components/workout/PlayerClient";
import { allExerciseRoutes, getBodyPart, getExercise, partsFor, relatedTo } from "@/content/exercises";
import { BRAND, waMessage } from "@/config/site";
import { getSettings, resolveWhatsApp } from "@/lib/data";
import { waHref } from "@/lib/whatsapp";

export const dynamicParams = false;
export function generateStaticParams() {
  return allExerciseRoutes();
}

type Params = { params: Promise<{ group: string; exercise: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { exercise } = await params;
  const e = getExercise(exercise);
  if (!e) return {};
  const home = partsFor(e.slug)[0];
  return {
    title: `${e.name} — How to Do It (3D Demo)`,
    description: `${e.description} Step-by-step technique, muscles worked, breathing, common mistakes, sets and reps.`,
    alternates: { canonical: `/body-workout/${home.id}/${e.slug}` },
  };
}

const label = "text-[0.65rem] font-bold uppercase tracking-[0.22em] text-mute";

export default async function ExercisePage({ params }: Params) {
  const { group, exercise } = await params;
  const part = getBodyPart(group);
  const e = getExercise(exercise);
  if (!part || !e || !part.exercises.includes(e.slug)) notFound();
  const related = relatedTo(e.slug, part.id);
  const whatsapp = resolveWhatsApp(await getSettings());
  const facts: [string, string][] = [
    ["Category", e.category],
    ["Difficulty", e.difficulty],
    ["Equipment", e.equipment.join(", ")],
    ["Sets", e.sets],
    ["Reps", e.reps],
    ["Rest", e.rest],
  ];

  return (
    <article data-athlete="none" className="relative">
      <div className="container-x pt-8 lg:pt-10">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-mute">
          <Link href="/" className="hover:text-white">Home</Link>
          <span>/</span>
          <Link href="/body-workout" className="hover:text-white">Body Workout</Link>
          <span>/</span>
          <Link href={`/body-workout/${part.id}`} className="hover:text-white">{part.name}</Link>
          <span>/</span>
          <span className="text-ember" aria-current="page">{e.name}</span>
        </nav>
        <div className="mt-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="eyebrow">{part.name} · {e.category} · {e.difficulty}</p>
            <h1 className="display mt-4 text-[clamp(2.6rem,6.5vw,5.8rem)] leading-[0.92]">{e.name}</h1>
            <p className="mt-5 max-w-2xl text-lg text-mute">{e.description}</p>
          </div>
          <Link href={`/body-workout/${part.id}#exercises`} className="shrink-0 text-xs font-extrabold uppercase tracking-[0.18em] text-mute hover:text-white">
            ← Back to {part.name.toLowerCase()} exercises
          </Link>
        </div>
      </div>

      <div className="container-x mt-10 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <PlayerClient pattern={e.pattern} params={e.params} primary={e.glow} secondary={e.glow2} phases={e.phases} className="h-[68svh] min-h-[460px] w-full" />
        </div>
        <aside className="flex flex-col gap-px bg-white/[0.07] lg:col-span-4">
          <div className="bg-coal p-6">
            <p className={label}>Muscles worked</p>
            <ul className="mt-3 space-y-1.5">
              {e.primary.map((m) => (
                <li key={m} className="flex items-center gap-2 font-bold">
                  <span className="h-2 w-2 rounded-full bg-ember" /> {m}
                </li>
              ))}
              {e.secondary.map((m) => (
                <li key={m} className="flex items-center gap-2 text-sm text-mute">
                  <span className="h-2 w-2 rounded-full bg-ember/35" /> {m}
                </li>
              ))}
            </ul>
          </div>
          <dl className="grid grid-cols-2 gap-px bg-white/[0.07]">
            {facts.map(([k, v]) => (
              <div key={k} className="bg-coal p-5">
                <dt className={label}>{k}</dt>
                <dd className="mt-2 font-display text-xl font-bold">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="bg-coal p-6">
            <p className={label}>Starting position</p>
            <p className="mt-3 text-sm leading-relaxed text-white/85">{e.setup}</p>
            <a href={waHref(whatsapp, waMessage(`I was watching the *${e.name}* 3D demo on ${BRAND.name} and I'd like your help with my technique.`, ["My name", "Training experience", "Any injury or pain"], "Can you guide me?"))} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-[#25D366] hover:text-white">
              <WhatsAppIcon size={16} /> Ask a coach on WhatsApp
            </a>
          </div>
        </aside>
      </div>

      <section className="container-x section-y">
        <p className="eyebrow">How to perform</p>
        <ol className="mt-8 grid gap-px bg-white/[0.07] sm:grid-cols-2 lg:grid-cols-5">
          {e.steps.map((s, i) => (
            <li key={i} className="bg-coal p-6">
              <span className="font-display text-sm font-bold text-ember">STEP {String(i + 1).padStart(2, "0")}</span>
              <p className="mt-3 leading-relaxed">{s}</p>
            </li>
          ))}
        </ol>
        <div className="mt-px grid gap-px bg-white/[0.07] lg:grid-cols-3">
          <div className="bg-coal p-7">
            <p className={label}>Breathing technique</p>
            <p className="mt-3 leading-relaxed text-white/85">{e.breathing}</p>
          </div>
          <div className="bg-coal p-7">
            <p className={label}>Common mistakes</p>
            <ul className="mt-3 space-y-2">
              {e.mistakes.map((m) => (
                <li key={m} className="flex gap-3 text-white/85">
                  <span className="text-ember">✕</span> {m}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-coal p-7">
            <p className={label}>Safety tips</p>
            <ul className="mt-3 space-y-2">
              {e.safety.map((m) => (
                <li key={m} className="flex gap-3 text-white/85">
                  <span className="text-ember">✓</span> {m}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-px bg-coal p-7">
          <p className={label}>Variations</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {e.variations.map((v) => (
              <li key={v} className="border border-white/15 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-white/80">{v}</li>
            ))}
          </ul>
        </div>
        <p className="mt-6 text-xs text-mute">General exercise guidance, not medical advice. If you have an injury or medical condition, check with a doctor or physiotherapist and train with a qualified coach.</p>
      </section>

      <section className="border-t border-white/[0.07] bg-ink/80 py-16 lg:py-20">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <h2 className="display text-[clamp(2.2rem,4.5vw,3.8rem)]">Related exercises</h2>
            <Button href={`/body-workout/${part.id}#exercises`} arrow>
              Explore more exercises
            </Button>
          </div>
          <ul className="mt-10 grid gap-px bg-white/[0.07] sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r) => {
              const g = part.exercises.includes(r.slug) ? part.id : partsFor(r.slug)[0].id;
              return (
                <li key={r.slug} className="bg-coal">
                  <Link href={`/body-workout/${g}/${r.slug}`} className="group flex h-full flex-col p-6 hover:bg-white/[0.03]">
                    <span className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-ember">{r.difficulty} · {r.category}</span>
                    <span className="display mt-3 text-2xl group-hover:text-ember">{r.name}</span>
                    <span className="mt-2 text-xs text-mute">{r.primary.slice(0, 2).join(" · ")}</span>
                    <span className="mt-auto inline-flex items-center gap-2 pt-5 text-xs font-extrabold uppercase tracking-[0.16em]">
                      View <ArrowUpRight size={13} />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </article>
  );
}
