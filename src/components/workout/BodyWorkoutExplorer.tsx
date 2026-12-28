"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { MuscleId } from "@/components/athlete/rig";
import { getLenis } from "@/components/site/SmoothScroll";
import { ArrowUpRight } from "@/components/ui/icons";
import type { BodyPartId, Category, Difficulty } from "@/content/exercises/types";
import { cn } from "@/lib/format";

const AnatomyViewer = dynamic(() => import("@/components/athlete/AnatomyViewer"), { ssr: false });

export interface ExerciseCard {
  slug: string;
  name: string;
  category: Category;
  difficulty: Difficulty;
  equipment: string[];
  primary: string[];
  description: string;
  bodyweight: boolean;
}

export interface PartCard {
  id: BodyPartId;
  name: string;
  region: string;
  muscles: string;
  summary: string;
  glow: MuscleId[];
  side: "front" | "back";
  exercises: ExerciseCard[];
}

/** 3D muscle → library group. */
const FROM_MUSCLE: Record<MuscleId, BodyPartId> = {
  chest: "chest",
  back: "back",
  shoulders: "shoulders",
  biceps: "biceps",
  triceps: "triceps",
  forearms: "forearms",
  abs: "abs",
  core: "core",
  quads: "quadriceps",
  hamstrings: "hamstrings",
  glutes: "glutes",
  calves: "calves",
  traps: "traps",
};

const REGIONS = ["Upper body", "Lower body", "Additional", "Yoga & running"];
const chip = "border px-3.5 py-2 text-[0.7rem] font-bold uppercase tracking-[0.14em] transition-colors";

export function BodyWorkoutExplorer({ parts, initial }: { parts: PartCard[]; initial: BodyPartId }) {
  const [sel, setSel] = useState<BodyPartId>(initial);
  const part = parts.find((p) => p.id === sel)!;
  const [side, setSide] = useState<"front" | "back">(part.side);
  const [hover, setHover] = useState<MuscleId | null>(null);
  const [q, setQ] = useState("");
  const [level, setLevel] = useState<Difficulty | "All">("All");
  const [kind, setKind] = useState<Category | "All">("All");
  const [equip, setEquip] = useState<"All" | "Bodyweight" | "Equipment">("All");
  const [sort, setSort] = useState<"default" | "az">("default");

  const select = (id: BodyPartId, scroll = false) => {
    const p = parts.find((x) => x.id === id)!;
    setSel(id);
    setSide(p.side);
    setQ("");
    window.history.replaceState(null, "", `/body-workout/${id}`);
    if (scroll) {
      const el = document.getElementById("exercises");
      const l = getLenis();
      if (el) {
        if (l) l.scrollTo(el, { offset: -90 });
        else el.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let rows: { ex: ExerciseCard; group: BodyPartId }[] = needle
      ? parts.flatMap((p) => p.exercises.map((ex) => ({ ex, group: p.id }))).filter((r, i, all) => all.findIndex((o) => o.ex.slug === r.ex.slug) === i)
      : part.exercises.map((ex) => ({ ex, group: part.id }));
    if (needle) rows = rows.filter(({ ex }) => [ex.name, ...ex.primary, ...ex.equipment].join(" ").toLowerCase().includes(needle));
    if (level !== "All") rows = rows.filter(({ ex }) => ex.difficulty === level);
    if (kind !== "All") rows = rows.filter(({ ex }) => ex.category === kind);
    if (equip !== "All") rows = rows.filter(({ ex }) => (equip === "Bodyweight" ? ex.bodyweight : !ex.bodyweight));
    if (sort === "az") rows = [...rows].sort((a, b) => a.ex.name.localeCompare(b.ex.name));
    return rows;
  }, [parts, part, q, level, kind, equip, sort]);

  const hoverName = hover ? parts.find((p) => p.id === FROM_MUSCLE[hover])?.name : null;
  const filterBtn = <T extends string>(value: T, cur: T, set: (v: T) => void, label = value as string) => (
    <button key={value} type="button" onClick={() => set(value)} aria-pressed={cur === value} className={cn(chip, cur === value ? "border-ember bg-ember text-black" : "border-white/12 text-mute hover:border-white/40 hover:text-white")}>
      {label}
    </button>
  );

  return (
    <>
      <section data-athlete="none" className="relative pt-10 pb-16 lg:pt-14">
        <div className="container-x">
          <p className="eyebrow">Body workout library</p>
          <h1 className="display mt-5 text-[clamp(2.6rem,7vw,6.4rem)] leading-[0.92]">
            Train every muscle.
            <br />
            <span className="text-ember">Master every movement.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-mute">Explore professional exercise demonstrations, understand correct techniques, and build your strength with interactive 3D workout guides.</p>
        </div>

        <div className="container-x mt-12 grid gap-8 lg:grid-cols-12">
          <div className="order-2 lg:order-1 lg:col-span-5">
            {REGIONS.map((r) => (
              <div key={r} className="mb-6">
                <p className="mb-3 text-[0.65rem] font-bold uppercase tracking-[0.22em] text-mute">{r}</p>
                <div className="flex flex-wrap gap-2">
                  {parts
                    .filter((p) => p.region === r)
                    .map((p) => (
                      <button key={p.id} type="button" onClick={() => select(p.id, true)} aria-pressed={sel === p.id} className={cn(chip, sel === p.id ? "border-ember bg-ember text-black" : "border-white/12 bg-ink/40 hover:border-ember/60")}>
                        {p.name}
                      </button>
                    ))}
                </div>
              </div>
            ))}
            <div className="mt-8 border border-white/10 bg-coal/70 p-6 backdrop-blur-sm">
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.22em] text-ember">{part.region} · {part.muscles}</p>
              <h2 className="display mt-3 text-5xl">{part.name}</h2>
              <p className="mt-4 text-mute leading-relaxed">{part.summary}</p>
              <button type="button" onClick={() => select(part.id, true)} className="mt-6 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-ember hover:text-white">
                View {part.exercises.length} exercises <ArrowUpRight size={14} />
              </button>
            </div>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-7">
            <div className="relative h-[62svh] min-h-[440px] overflow-hidden border border-white/[0.08] bg-[radial-gradient(70%_60%_at_50%_45%,#1d1209_0%,#0b0b0b_60%,#080808_100%)] lg:h-[74svh]">
              <AnatomyViewer selected={part.glow} side={side} onSelect={(m) => select(FROM_MUSCLE[m])} onHover={setHover} className="!absolute inset-0" />
              <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-4">
                <div className="pointer-events-auto flex gap-1.5" role="group" aria-label="Body view">
                  {(["front", "back"] as const).map((s) => (
                    <button key={s} type="button" onClick={() => setSide(s)} aria-pressed={side === s} className={cn(chip, side === s ? "border-ember bg-ember text-black" : "border-white/12 bg-ink/70 text-white/80 backdrop-blur-md")}>
                      {s === "front" ? "Front" : "Back"}
                    </button>
                  ))}
                </div>
                <span className="border border-white/12 bg-ink/70 px-3 py-2 text-[0.68rem] font-bold uppercase tracking-[0.16em] backdrop-blur-md">{hoverName ?? part.name}</span>
              </div>
              <p className="pointer-events-none absolute inset-x-0 bottom-4 text-center text-[0.65rem] uppercase tracking-[0.2em] text-mute">Tap a muscle · drag to rotate</p>
            </div>
          </div>
        </div>
      </section>

      <section id="exercises" data-athlete="none" className="relative border-t border-white/[0.07] bg-ink/80 py-16 lg:py-24">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="eyebrow">{q ? "Search results" : `${part.name} · 10 exercises`}</p>
              <h2 className="display mt-4 text-[clamp(2.4rem,5vw,4.5rem)]">{q ? `“${q}”` : `${part.name} exercises`}</h2>
            </div>
            <label className="w-full lg:w-80">
              <span className="sr-only">Search exercises</span>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search all exercises…" className="field w-full" type="search" />
            </label>
          </div>
          <div className="mt-8 flex flex-wrap gap-2">
            {(["All", "Beginner", "Intermediate", "Advanced"] as const).map((v) => filterBtn(v, level, setLevel))}
            <span className="mx-1 hidden w-px bg-white/10 sm:block" />
            {(["All", "Compound", "Isolation"] as const).map((v) => filterBtn(v, kind, setKind, v === "All" ? "All types" : v))}
            <span className="mx-1 hidden w-px bg-white/10 sm:block" />
            {(["All", "Bodyweight", "Equipment"] as const).map((v) => filterBtn(v, equip, setEquip, v === "All" ? "Any equipment" : v))}
            <span className="mx-1 hidden w-px bg-white/10 sm:block" />
            {filterBtn("default", sort, setSort, "Default order")}
            {filterBtn("az", sort, setSort, "A–Z")}
          </div>

          {list.length ? (
            <ul className="mt-10 grid gap-px bg-white/[0.07] sm:grid-cols-2 lg:grid-cols-3">
              {list.map(({ ex, group }, i) => (
                <li key={ex.slug} className="bg-coal">
                  <Link href={`/body-workout/${group}/${ex.slug}`} className="group flex h-full flex-col p-7 transition-colors hover:bg-white/[0.03]">
                    <div className="flex items-start justify-between gap-4">
                      <span className="display text-4xl text-white/10 transition-colors group-hover:text-ember/50">{String(i + 1).padStart(2, "0")}</span>
                      <span className="flex flex-wrap justify-end gap-1.5">
                        <span className="border border-white/15 px-2 py-1 text-[0.6rem] font-bold uppercase tracking-[0.16em] text-mute">{ex.category}</span>
                        <span className="border border-ember/40 px-2 py-1 text-[0.6rem] font-bold uppercase tracking-[0.16em] text-ember">{ex.difficulty}</span>
                      </span>
                    </div>
                    <h3 className="display mt-5 text-3xl transition-colors group-hover:text-ember">{ex.name}</h3>
                    <p className="mt-2 text-xs font-bold uppercase tracking-[0.14em] text-white/70">{ex.primary.slice(0, 3).join(" · ")}</p>
                    <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-mute">{ex.description}</p>
                    <p className="mt-auto pt-6 text-xs text-mute">
                      <span className="text-white/60">Equipment:</span> {ex.equipment.join(", ")}
                    </p>
                    <span className="mt-5 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-ember">
                      Watch 3D demo <ArrowUpRight size={14} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-10 text-mute">No exercises match these filters.</p>
          )}
        </div>
      </section>
    </>
  );
}
