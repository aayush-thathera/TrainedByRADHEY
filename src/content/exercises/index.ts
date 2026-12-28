/**
 * Body Workout library — 14 muscle groups plus Yoga and Marathon, × exactly 10 exercises each.
 * Exercises shared between groups (e.g. Deadlift in Back and Full Body) are defined once.
 * General education only — not a substitute for coaching or medical advice.
 */
import { CORE } from "./core";
import { FLOW } from "./flow";
import { LOWER } from "./lower";
import { SAFE, type BodyPart, type BodyPartId, type Exercise, type ExerciseInput } from "./types";
import { UPPER } from "./upper";

export * from "./types";

export const BODY_PARTS: BodyPart[] = [
  {
    id: "chest",
    name: "Chest",
    region: "Upper body",
    muscles: "Pectoralis major & minor",
    summary: "The chest pushes the arms forward and across the body — every press, push-up and hug. Balanced with back work, a strong chest supports upper-body strength and posture.",
    glow: ["chest"],
    side: "front",
    exercises: ["barbell-bench-press", "incline-dumbbell-press", "decline-bench-press", "dumbbell-fly", "cable-crossover", "chest-press-machine", "incline-bench-press", "push-ups", "pec-deck-fly", "dumbbell-pullover"],
  },
  {
    id: "back",
    name: "Back",
    region: "Upper body",
    muscles: "Latissimus dorsi, rhomboids, teres major, erector spinae",
    summary: "The back pulls the arms down and back and holds the spine upright. It's the key to posture, pulling strength and a V-shaped frame.",
    glow: ["back"],
    side: "back",
    exercises: ["pull-ups", "lat-pulldown", "barbell-bent-over-row", "seated-cable-row", "t-bar-row", "single-arm-dumbbell-row", "deadlift", "chest-supported-row", "straight-arm-pulldown", "hyperextensions"],
  },
  {
    id: "shoulders",
    name: "Shoulders",
    region: "Upper body",
    muscles: "Deltoids (front, side, rear) & rotator cuff",
    summary: "The deltoids lift and rotate the arm in every direction. Training all three heads builds width, overhead strength and resilient shoulder joints.",
    glow: ["shoulders"],
    side: "front",
    exercises: ["shoulder-press", "dumbbell-lateral-raise", "front-raise", "reverse-pec-deck-fly", "arnold-press", "upright-row", "face-pull", "cable-lateral-raise", "rear-delt-dumbbell-fly", "machine-shoulder-press"],
  },
  {
    id: "biceps",
    name: "Biceps",
    region: "Upper body",
    muscles: "Biceps brachii, brachialis, brachioradialis",
    summary: "The biceps bend the elbow and turn the palm up. They assist every pull and help keep the elbow joint healthy.",
    glow: ["biceps"],
    side: "front",
    exercises: ["barbell-curl", "dumbbell-curl", "hammer-curl", "preacher-curl", "concentration-curl", "cable-curl", "incline-dumbbell-curl", "ez-bar-curl", "reverse-barbell-curl", "spider-curl"],
  },
  {
    id: "triceps",
    name: "Triceps",
    region: "Upper body",
    muscles: "Triceps brachii — long, lateral & medial heads",
    summary: "The triceps straighten the elbow and make up about two-thirds of the upper arm. They drive every press and push.",
    glow: ["triceps"],
    side: "back",
    exercises: ["rope-pushdown", "cable-triceps-extension", "skull-crushers", "close-grip-bench-press", "overhead-dumbbell-extension", "bench-dips", "triceps-kickbacks", "diamond-push-ups", "single-arm-pushdown", "machine-triceps-extension"],
  },
  {
    id: "forearms",
    name: "Forearms",
    region: "Upper body",
    muscles: "Wrist flexors & extensors, brachioradialis",
    summary: "The forearms control the wrist and fingers — your grip. A stronger grip carries over to every pull, carry and lift.",
    glow: ["forearms"],
    side: "front",
    exercises: ["wrist-curl", "reverse-wrist-curl", "farmers-carry", "reverse-barbell-curl", "plate-pinch-hold", "hammer-curl", "dead-hang", "wrist-roller", "cable-wrist-curl", "grip-trainer-hold"],
  },
  {
    id: "abs",
    name: "Abs",
    region: "Upper body",
    muscles: "Rectus abdominis",
    summary: "The 'six-pack' muscle flexes the spine and braces the trunk, transferring force between upper and lower body and protecting the lower back.",
    glow: ["abs"],
    side: "front",
    exercises: ["crunches", "hanging-leg-raises", "bicycle-crunches", "reverse-crunches", "cable-crunches", "ab-wheel-rollout", "lying-leg-raise", "v-ups", "decline-sit-up", "toe-touch-crunch"],
  },
  {
    id: "core",
    name: "Core",
    region: "Upper body",
    muscles: "Obliques, transversus abdominis, quadratus lumborum",
    summary: "The deep core stabilises the spine and pelvis — resisting extension, rotation and side-bending. It keeps you solid under load and in sport.",
    glow: ["core"],
    side: "front",
    exercises: ["plank", "side-plank", "dead-bug", "russian-twists", "mountain-climbers", "bird-dog", "pallof-press", "hollow-body-hold", "cable-woodchopper", "suitcase-carry"],
  },
  {
    id: "quadriceps",
    name: "Quadriceps",
    region: "Lower body",
    muscles: "Rectus femoris, vastus lateralis, medialis & intermedius",
    summary: "The quads straighten the knee and drive squatting, climbing, running and jumping.",
    glow: ["quads"],
    side: "front",
    exercises: ["front-squat", "hack-squat", "leg-extension", "goblet-squat", "walking-lunge", "bulgarian-split-squat", "leg-press", "step-ups", "sissy-squat", "reverse-lunge"],
  },
  {
    id: "hamstrings",
    name: "Hamstrings",
    region: "Lower body",
    muscles: "Biceps femoris, semitendinosus, semimembranosus",
    summary: "The hamstrings bend the knee and extend the hip. Strong hamstrings power sprints and jumps and help protect the knees.",
    glow: ["hamstrings"],
    side: "back",
    exercises: ["romanian-deadlift", "stiff-leg-deadlift", "lying-leg-curl", "seated-leg-curl", "nordic-hamstring-curl", "single-leg-romanian-deadlift", "good-morning", "cable-pull-through", "glute-ham-raise", "stability-ball-leg-curl"],
  },
  {
    id: "glutes",
    name: "Glutes",
    region: "Lower body",
    muscles: "Gluteus maximus, medius & minimus",
    summary: "The glutes extend, rotate and stabilise the hip. They're the body's most powerful muscle group and the base of lower-body strength.",
    glow: ["glutes"],
    side: "back",
    exercises: ["hip-thrust", "glute-bridge", "bulgarian-split-squat", "cable-kickback", "sumo-squat", "romanian-deadlift", "step-ups", "reverse-lunge", "single-leg-hip-thrust", "cable-hip-abduction"],
  },
  {
    id: "calves",
    name: "Calves",
    region: "Lower body",
    muscles: "Gastrocnemius & soleus",
    summary: "The calves point the foot and push you off the ground with every step, jump and sprint.",
    glow: ["calves"],
    side: "back",
    exercises: ["standing-calf-raise", "seated-calf-raise", "leg-press-calf-raise", "single-leg-calf-raise", "donkey-calf-raise", "smith-machine-calf-raise", "bodyweight-calf-raise", "elevated-calf-raise", "bent-knee-calf-raise", "farmers-walk-on-toes"],
  },
  {
    id: "full-body",
    name: "Full Body",
    region: "Additional",
    muscles: "Legs, hips, trunk and upper body together",
    summary: "Compound movements that train the whole body at once — efficient strength, power and conditioning.",
    glow: ["quads", "glutes", "back", "shoulders", "chest", "core"],
    side: "front",
    exercises: ["deadlift", "barbell-squat", "burpees", "thrusters", "kettlebell-swings", "clean-and-press", "man-makers", "push-ups", "battle-ropes", "farmers-carry"],
  },
  {
    id: "traps",
    name: "Traps",
    region: "Additional",
    muscles: "Upper, middle & lower trapezius",
    summary: "The traps lift, squeeze and stabilise the shoulder blades — vital for posture, carrying and overhead strength.",
    glow: ["traps"],
    side: "back",
    exercises: ["barbell-shrugs", "dumbbell-shrugs", "smith-machine-shrugs", "upright-row", "face-pull", "farmers-carry", "rack-pull", "trap-bar-shrugs", "cable-shrugs", "prone-y-raise"],
  },
  {
    id: "yoga",
    name: "Yoga",
    region: "Yoga & running",
    muscles: "Hips, spine, shoulders & core",
    summary: "Classic asanas for flexibility, balance and a strong, calm core. Move slowly into each pose, hold it with steady breathing, and come out with the same control.",
    glow: ["core", "hamstrings", "shoulders"],
    side: "front",
    exercises: ["mountain-pose", "tree-pose", "warrior-1", "warrior-2", "triangle-pose", "downward-dog", "cobra-pose", "bridge-pose", "boat-pose", "childs-pose"],
  },
  {
    id: "marathon",
    name: "Marathon",
    region: "Yoga & running",
    muscles: "Legs, hips & core for distance running",
    summary: "Running form, drills and the strength work that keeps a runner going. Good technique saves energy on every step, and a marathon has around 40,000 of them.",
    glow: ["quads", "calves", "hamstrings", "glutes"],
    side: "front",
    exercises: ["easy-run", "strides", "high-knees", "butt-kicks", "a-skip", "walking-lunge", "step-ups", "single-leg-calf-raise", "glute-bridge", "side-plank"],
  },
];

function finish(slug: string, e: ExerciseInput): Exercise {
  const compound = e.category === "Compound";
  const { dose, ...rest } = e;
  return {
    ...rest,
    slug,
    secondary: e.secondary ?? [],
    glow2: e.glow2 ?? [],
    safety: e.safety ?? [SAFE.load, SAFE.pain],
    sets: dose?.sets ?? (compound ? "3–4" : "3"),
    reps: dose?.reps ?? (compound ? "6–10" : "10–15"),
    rest: dose?.rest ?? (compound ? "90–120 s" : "60–90 s"),
  };
}

const ALL: Record<string, ExerciseInput> = { ...UPPER, ...LOWER, ...CORE, ...FLOW };

export const EXERCISES: Record<string, Exercise> = Object.fromEntries(Object.entries(ALL).map(([slug, e]) => [slug, finish(slug, e)]));

// Integrity: every group lists exactly 10 known, unique exercises; every exercise belongs to a group.
for (const p of BODY_PARTS) {
  if (p.exercises.length !== 10) throw new Error(`[exercises] ${p.id} has ${p.exercises.length} exercises, expected 10`);
  if (new Set(p.exercises).size !== 10) throw new Error(`[exercises] ${p.id} lists a duplicate exercise`);
  for (const s of p.exercises) if (!EXERCISES[s]) throw new Error(`[exercises] ${p.id} references unknown exercise "${s}"`);
}

export const BODY_PART_IDS = BODY_PARTS.map((p) => p.id);

export function getBodyPart(id: string): BodyPart | undefined {
  return BODY_PARTS.find((p) => p.id === id);
}

export function getExercise(slug: string): Exercise | undefined {
  return EXERCISES[slug];
}

/** Body parts an exercise is listed under (first = its home group). */
export function partsFor(slug: string): BodyPart[] {
  return BODY_PARTS.filter((p) => p.exercises.includes(slug));
}

export function exercisesFor(id: BodyPartId): Exercise[] {
  const p = getBodyPart(id);
  return p ? p.exercises.map((s) => EXERCISES[s]) : [];
}

/** Related exercises: same movement pattern first, then the rest of the group. */
export function relatedTo(slug: string, groupId: BodyPartId, n = 4): Exercise[] {
  const me = EXERCISES[slug];
  const group = exercisesFor(groupId).filter((e) => e.slug !== slug);
  const samePattern = Object.values(EXERCISES).filter((e) => e.slug !== slug && e.pattern === me.pattern);
  const out: Exercise[] = [];
  for (const e of [...samePattern, ...group]) if (!out.some((o) => o.slug === e.slug)) out.push(e);
  return out.slice(0, n);
}

/** All (group, exercise) pairs — used for static generation. */
export function allExerciseRoutes(): { group: BodyPartId; exercise: string }[] {
  return BODY_PARTS.flatMap((p) => p.exercises.map((exercise) => ({ group: p.id, exercise })));
}

export const EXERCISE_COUNT = Object.keys(EXERCISES).length;
