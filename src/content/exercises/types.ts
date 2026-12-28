import type { MuscleId } from "@/components/athlete/rig";
import type { PatternId } from "@/components/athlete/patterns";

export type BodyPartId =
  | "chest"
  | "back"
  | "shoulders"
  | "biceps"
  | "triceps"
  | "forearms"
  | "abs"
  | "core"
  | "quadriceps"
  | "hamstrings"
  | "glutes"
  | "calves"
  | "full-body"
  | "traps"
  | "yoga"
  | "marathon";

export type Difficulty = "Beginner" | "Intermediate" | "Advanced";
export type Category = "Compound" | "Isolation" | "Yoga" | "Running";

export interface BodyPart {
  id: BodyPartId;
  name: string;
  region: "Upper body" | "Lower body" | "Additional" | "Yoga & running";
  /** Anatomical muscles in the group. */
  muscles: string;
  summary: string;
  /** Muscle groups lit on the 3D model. */
  glow: MuscleId[];
  /** Which side of the body shows the group best. */
  side: "front" | "back";
  /** Exactly 10 exercise slugs, in display order. */
  exercises: string[];
}

export interface Exercise {
  slug: string;
  name: string;
  category: Category;
  difficulty: Difficulty;
  equipment: string[];
  /** Primary muscles targeted (anatomical names). */
  primary: string[];
  secondary: string[];
  /** 3D highlight: primary and secondary muscle groups. */
  glow: MuscleId[];
  glow2: MuscleId[];
  description: string;
  setup: string;
  steps: string[];
  breathing: string;
  mistakes: string[];
  safety: string[];
  sets: string;
  reps: string;
  rest: string;
  variations: string[];
  /** Player captions for the first and return phases of a rep. */
  phases: [string, string];
  pattern: PatternId;
  params?: Record<string, unknown>;
}

export type ExerciseInput = Omit<Exercise, "slug" | "sets" | "reps" | "rest" | "secondary" | "glow2" | "safety"> & {
  secondary?: string[];
  glow2?: MuscleId[];
  safety?: string[];
  dose?: { sets?: string; reps?: string; rest?: string };
};

export const BODYWEIGHT = "Bodyweight";

/* Shared coaching text */
export const SAFE = {
  spine: "Keep a neutral spine — end the set if your lower back starts to round.",
  spot: "Press heavy sets inside a rack with safeties set, or with a spotter.",
  warm: "Warm up with one or two lighter sets before your working weight.",
  pain: "Stop if you feel sharp or joint pain — effort in the muscle is normal, pain is not.",
  load: "Pick a load you can control through the full range of motion.",
  knees: "Let your knees track in line with your toes.",
  neck: "Keep your neck long — never pull on your head.",
  shoulders: "Keep shoulders down and away from the ears.",
  wrists: "Keep wrists stacked over elbows; don't let them bend back under load.",
  floor: "Use a mat and clear space around you.",
  machine: "Set the seat and pads to your body before loading the machine.",
  cable: "Check the cable, pin and attachment before every set.",
  balance: "Hold a support until you own the balance.",
  impact: "Land softly — absorb through ankles, knees and hips.",
};
