import type { Animal } from "@/lib/types";

export interface BeastMeta {
  name: string;
  /** Used to generate the particle sculpture when no GLB model or hand-built silhouette (beast/silhouettes.ts) exists. */
  glyph: string;
  trait: string;
  virtue: string;
  /** Mirror the generated sculpture horizontally so it faces the copy. */
  flip?: boolean;
}

export const ANIMALS: Record<Animal, BeastMeta> = {
  gorilla: { name: "Gorilla", glyph: "🦍", trait: "Strength & Muscle", virtue: "Raw strength, built with patience." },
  lion: { name: "Lion", glyph: "🦁", trait: "Leadership & Confidence", virtue: "Lead yourself first.", flip: true },
  tiger: { name: "Tiger", glyph: "🐅", trait: "Speed & Athleticism", virtue: "Explosive, efficient, precise." },
  wolf: { name: "Wolf", glyph: "🐺", trait: "Endurance & Discipline", virtue: "Relentless. Every single day." },
  eagle: { name: "Eagle", glyph: "🦅", trait: "Focus & Ambition", virtue: "See the target. Rise to it." },
  bull: { name: "Bull", glyph: "🐂", trait: "Power & Lifting", virtue: "Drive through resistance." },
};

export const ANIMAL_ORDER: Animal[] = ["gorilla", "lion", "tiger", "wolf", "eagle", "bull"];

/**
 * OPTIONAL — realistic 3D models.
 * Drop optimised .glb files (Draco-free, meshopt-compressed is supported) into /public/models
 * and map them here, e.g. { gorilla: "/models/gorilla.glb" }.
 * The engine samples the model's surface into the same cinematic particle system, so
 * transitions, lighting and interactions keep working. Use only models you hold a licence for.
 */
export const BEAST_MODELS: Partial<Record<Animal, string>> = {};
