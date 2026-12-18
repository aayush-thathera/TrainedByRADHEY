import { BODY_PARTS, EXERCISES, type BodyPartId } from "@/content/exercises";
import type { PartCard } from "./BodyWorkoutExplorer";

/** Slim, client-safe view of the library for the explorer. */
export function partCards(): PartCard[] {
  return BODY_PARTS.map((p) => ({
    id: p.id,
    name: p.name,
    region: p.region,
    muscles: p.muscles,
    summary: p.summary,
    glow: p.glow,
    side: p.side,
    exercises: p.exercises.map((s) => {
      const e = EXERCISES[s];
      return { slug: s, name: e.name, category: e.category, difficulty: e.difficulty, equipment: e.equipment, primary: e.primary, description: e.description, bodyweight: e.equipment.every((x) => x === "Bodyweight" || x === "Mat") };
    }),
  }));
}

export const isPart = (id: string): id is BodyPartId => BODY_PARTS.some((p) => p.id === id);
