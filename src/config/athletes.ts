import type { AthleteKind } from "@/lib/types";

export interface AthleteMeta {
  name: string;
  trait: string;
  virtue: string;
}

/** The 3D athletes of the background scene, each tied to a training discipline. */
export const ATHLETES: Record<AthleteKind, AthleteMeta> = {
  physique: { name: "Builder", trait: "Strength & Muscle", virtue: "Raw strength, built with patience." },
  overhead: { name: "Champion", trait: "Leadership & Confidence", virtue: "Lead yourself first." },
  sprint: { name: "Sprinter", trait: "Speed & Athleticism", virtue: "Explosive, efficient, precise." },
  hybrid: { name: "Hybrid", trait: "Endurance & Discipline", virtue: "Relentless. Every single day." },
  jump: { name: "Jumper", trait: "Focus & Ambition", virtue: "See the target. Rise to it." },
  deadlift: { name: "Lifter", trait: "Power & Lifting", virtue: "Drive through resistance." },
  yoga: { name: "Yogi", trait: "Balance & Breath", virtue: "Calm mind. Strong body." },
  marathon: { name: "Runner", trait: "Distance & Stamina", virtue: "One step, then the next." },
};

export const ATHLETE_ORDER: AthleteKind[] = ["physique", "overhead", "sprint", "hybrid", "jump", "deadlift", "yoga", "marathon"];

/** Old program records stored an animal; map them to the matching athlete. */
export const LEGACY_ATHLETE: Record<string, AthleteKind> = { gorilla: "physique", lion: "overhead", tiger: "sprint", wolf: "hybrid", eagle: "jump", bull: "deadlift" };

export function athleteOf(p: { athlete?: string; animal?: string }): AthleteKind {
  const v = p.athlete ?? p.animal ?? "physique";
  return (v in ATHLETES ? v : LEGACY_ATHLETE[v] ?? "physique") as AthleteKind;
}

/**
 * OPTIONAL — licensed realistic GLB models per athlete (e.g. { physique: "/models/physique.glb" }).
 * When set, the background scene samples the model instead of the built-in anatomical athlete.
 */
export const ATHLETE_MODELS: Partial<Record<AthleteKind, string>> = {};
