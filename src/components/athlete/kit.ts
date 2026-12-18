/**
 * Building blocks for exercise demonstrations: vector helpers, rep timing curves,
 * standard limb placements and equipment assemblies (benches, racks, cable towers, machines).
 */

import { BODY, type LimbSpec, type PoseSpec, type Side, type V3 } from "./rig";
import type { Prop, PropMat } from "./props";

export const v = (x = 0, y = 0, z = 0): V3 => [x, y, z];
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const mix = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a: V3): V3 => mul(a, 1 / (len(a) || 1));
export const mx = (a: V3, s: number): V3 => [a[0] * s, a[1], a[2]];
export const rotX = (a: V3, ang: number): V3 => [a[0], a[1] * Math.cos(ang) - a[2] * Math.sin(ang), a[1] * Math.sin(ang) + a[2] * Math.cos(ang)];
export const rotY = (a: V3, ang: number): V3 => [a[0] * Math.cos(ang) + a[2] * Math.sin(ang), a[1], -a[0] * Math.sin(ang) + a[2] * Math.cos(ang)];
export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
export const ease = (t: number) => {
  t = clamp01(t);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
export const smooth = (t: number) => {
  t = clamp01(t);
  return t * t * (3 - 2 * t);
};
export const DEG = Math.PI / 180;
export const S = (s: Side) => (s === "l" ? 1 : -1);

/**
 * Standard rep curve. 0 = start position, 1 = end position.
 * hold → first phase (usually the slower, controlled one) → pause → return → hold.
 */
export function rep(t: number, first = 0.42, hold = 0.07, pause = 0.07) {
  const a = hold;
  const b = a + first;
  const c = b + pause;
  const d = 1 - hold;
  if (t < a) return 0;
  if (t < b) return ease((t - a) / first);
  if (t < c) return 1;
  if (t < d) return 1 - ease((t - c) / (d - c));
  return 0;
}

/** Times (0..1) of the start and end positions for the default rep curve. */
export const REP_START = 0.02;
export const REP_END = 0.07 + 0.42 + 0.035;

/** Alternating two-sided cycle: returns which side works and that side's 0..1 curve. */
export function alt(t: number): { side: Side; u: number } {
  const half = t < 0.5;
  return { side: half ? "l" : "r", u: rep(half ? t * 2 : t * 2 - 1, 0.4, 0.06, 0.08) };
}

/* ─────────────────────────── limbs ─────────────────────────── */

export interface FeetOpts {
  stance?: number;
  z?: number;
  zl?: number;
  zr?: number;
  y?: number;
  toe?: number;
  /** extra outward knee push (0..1) */
  out?: number;
  space?: LimbSpec["space"];
  flex?: number;
}

/** Feet planted on the floor, knees tracking the toes. */
export function feet(o: FeetOpts = {}): { l: LimbSpec; r: LimbSpec } {
  const st = o.stance ?? 0.12;
  const toe = o.toe ?? 0.2;
  const y = o.y ?? BODY.ankle;
  const mk = (s: Side): LimbSpec => {
    const sg = S(s);
    const z = (s === "l" ? o.zl : o.zr) ?? o.z ?? 0;
    return {
      at: [st * sg, y, z],
      pole: [Math.sin(toe + (o.out ?? 0) * 0.3) * sg, 0.05, Math.cos(toe)],
      fwd: [Math.sin(toe) * sg, 0, Math.cos(toe)],
      space: o.space,
      flex: o.flex,
    };
  };
  return { l: mk("l"), r: mk("r") };
}

/** Relaxed arms hanging by the sides (chest space). */
export function hangArms(o: { out?: number; fwd?: number; palm?: "in" | "fwd" | "back" } = {}): { l: LimbSpec; r: LimbSpec } {
  const mk = (s: Side): LimbSpec => {
    const sg = S(s);
    return {
      at: [sg * (0.205 + (o.out ?? 0)), -0.395, 0.01 + (o.fwd ?? 0)],
      pole: [sg * 0.25, 0, -1],
      palm: o.palm === "fwd" ? [0, 0, 1] : o.palm === "back" ? [0, 0, -1] : [-sg, 0, 0.15],
      space: "chest",
    };
  };
  return { l: mk("l"), r: mk("r") };
}

/** Both hands on one bar/handle: grip points either side of `c` along `d`. */
export function gripBar(c: V3, half: number, o: { d?: V3; pole?: V3 | ((s: Side) => V3); palm?: V3 | ((s: Side) => V3); flex?: number; space?: LimbSpec["space"] } = {}) {
  const d = norm(o.d ?? [1, 0, 0]);
  const mk = (s: Side): LimbSpec => ({
    at: add(c, mul(d, half * S(s))),
    pole: typeof o.pole === "function" ? o.pole(s) : (o.pole ?? [S(s) * 0.4, -1, 0]),
    palm: typeof o.palm === "function" ? o.palm(s) : o.palm,
    flex: o.flex,
    space: o.space,
  });
  return { l: mk("l"), r: mk("r") };
}

export const standing = (dy = 0, z = 0): PoseSpec["root"] => ({ p: [0, BODY.standY + dy, z] });

/* ─────────────────────────── equipment ─────────────────────────── */

/** Flat / incline / decline bench along the Z axis. `seatZ` = where the hips sit. back > 0 = incline degrees. */
export function bench(id: string, o: { z?: number; x?: number; back?: number; h?: number; length?: number; seatLen?: number } = {}): Prop[] {
  const h = o.h ?? 0.44;
  const z = o.z ?? 0;
  const x = o.x ?? 0;
  const out: Prop[] = [];
  const back = o.back ?? 0;
  if (!back) {
    const L = o.length ?? 1.15;
    out.push({ id: `${id}-pad`, k: "box", c: [x, h - 0.035, z - L / 2 + 0.25], s: [0.29, 0.07, L], m: "pad" });
    out.push({ id: `${id}-rail`, k: "box", c: [x, h - 0.1, z - L / 2 + 0.25], s: [0.08, 0.06, L - 0.1], m: "frame" });
    out.push({ id: `${id}-f1`, k: "box", c: [x, (h - 0.12) / 2, z + 0.2], s: [0.07, h - 0.12, 0.07], m: "frame" });
    out.push({ id: `${id}-f2`, k: "box", c: [x, (h - 0.12) / 2, z - L + 0.4], s: [0.07, h - 0.12, 0.07], m: "frame" });
    out.push({ id: `${id}-b1`, k: "box", c: [x, 0.025, z + 0.2], s: [0.4, 0.05, 0.08], m: "frame" });
    out.push({ id: `${id}-b2`, k: "box", c: [x, 0.025, z - L + 0.4], s: [0.4, 0.05, 0.08], m: "frame" });
    return out;
  }
  const a = back * DEG;
  const seatL = o.seatLen ?? 0.36;
  const backL = o.length ?? 0.82;
  // seat slopes slightly up toward the knees
  out.push({ id: `${id}-seat`, k: "box", c: [x, h - 0.035, z + seatL / 2 - 0.1], s: [0.3, 0.07, seatL], r: [back > 0 ? -0.1 : 0.12, 0, 0], m: "pad" });
  // back pad: rotates around the hinge at the back of the seat (z - 0.1)
  // back pad: hinged at the back of the seat, rising toward −Z
  const hz = z - 0.12;
  const cy = h - 0.035 * Math.cos(a) + Math.sin(a) * (backL / 2);
  const cz = hz - Math.cos(a) * (backL / 2) - 0.035 * Math.sin(a);
  out.push({ id: `${id}-back`, k: "box", c: [x, cy, cz], s: [0.3, 0.07, backL], r: [a, 0, 0], m: "pad" });
  out.push({ id: `${id}-f1`, k: "box", c: [x, (h - 0.1) / 2, z + 0.12], s: [0.07, h - 0.1, 0.07], m: "frame" });
  out.push({ id: `${id}-f2`, k: "box", c: [x, (h - 0.1) / 2, z - 0.55], s: [0.07, h - 0.1, 0.07], m: "frame" });
  out.push({ id: `${id}-rail`, k: "box", c: [x, 0.03, z - 0.2], s: [0.08, 0.06, 0.95], m: "frame" });
  out.push({ id: `${id}-b1`, k: "box", c: [x, 0.025, z + 0.12], s: [0.42, 0.05, 0.08], m: "frame" });
  out.push({ id: `${id}-b2`, k: "box", c: [x, 0.025, z - 0.62], s: [0.42, 0.05, 0.08], m: "frame" });
  out.push({ id: `${id}-strut`, k: "cyl", a: [x, 0.05, z - 0.55], b: [x, cy, cz], rad: 0.022, m: "frame" });
  return out;
}

/** Simple box / platform. */
export function block(id: string, c: V3, s: V3, m: PropMat = "pad"): Prop {
  return { id, k: "box", c, s, m };
}

/** Rack uprights with J-hooks at height `y`, posts at ±x, along z. */
export function rack(id: string, o: { z: number; y: number; x?: number; h?: number }): Prop[] {
  const x = o.x ?? 0.6;
  const H = o.h ?? Math.max(o.y + 0.35, 1.4);
  const out: Prop[] = [];
  for (const s of [-1, 1]) {
    out.push({ id: `${id}-p${s}`, k: "box", c: [s * x, H / 2, o.z], s: [0.07, H, 0.07], m: "frame" });
    out.push({ id: `${id}-j${s}`, k: "box", c: [s * x, o.y - 0.04, o.z + 0.04], s: [0.09, 0.03, 0.1], m: "accent" });
    out.push({ id: `${id}-ft${s}`, k: "box", c: [s * x, 0.03, o.z], s: [0.1, 0.06, 0.7], m: "frame" });
  }
  return out;
}

/** Cable tower with a pulley at `pulley`; the cable runs to `handle`. */
export function cableTower(id: string, pulley: V3, handle: V3, o: { postX?: number; h?: number } = {}): Prop[] {
  const x = o.postX ?? pulley[0];
  const H = o.h ?? 2.25;
  const zb = pulley[2] + (pulley[2] >= 0 ? 0.12 : -0.12);
  return [
    { id: `${id}-post`, k: "box", c: [x, H / 2, zb], s: [0.12, H, 0.12], m: "frame" },
    { id: `${id}-stack`, k: "box", c: [x, 0.45, zb + (pulley[2] >= 0 ? 0.1 : -0.1)], s: [0.2, 0.6, 0.1], m: "plate" },
    { id: `${id}-base`, k: "box", c: [x, 0.03, zb], s: [0.5, 0.06, 0.5], m: "frame" },
    { id: `${id}-pul`, k: "cyl", a: [pulley[0] - 0.03, pulley[1], pulley[2]], b: [pulley[0] + 0.03, pulley[1], pulley[2]], rad: 0.045, m: "accent" },
    { id: `${id}-cab`, k: "line", a: pulley, b: handle },
  ];
}

/** Overhead pull-up bar at height `y` (bar along X at depth z). */
export function pullupBar(id: string, y = 2.28, z = 0): Prop[] {
  return [
    { id: `${id}-bar`, k: "cyl", a: [-0.75, y, z], b: [0.75, y, z], rad: 0.016, m: "steel" },
    { id: `${id}-p1`, k: "box", c: [-0.78, y / 2 + 0.06, z], s: [0.08, y + 0.12, 0.08], m: "frame" },
    { id: `${id}-p2`, k: "box", c: [0.78, y / 2 + 0.06, z], s: [0.08, y + 0.12, 0.08], m: "frame" },
    { id: `${id}-f1`, k: "box", c: [-0.78, 0.03, z], s: [0.12, 0.06, 0.9], m: "frame" },
    { id: `${id}-f2`, k: "box", c: [0.78, 0.03, z], s: [0.12, 0.06, 0.9], m: "frame" },
  ];
}

/** Floor mat. */
export function mat(id: string, z = 0, length = 1.9, x = 0): Prop {
  return { id, k: "box", c: [x, 0.006, z], s: [0.7, 0.012, length], m: "pad" };
}

/* ─────────────────────────── demos ─────────────────────────── */

export type View = "front" | "side" | "three" | "back" | "rear" | "top" | "high";

export interface Frame {
  pose: PoseSpec;
  props: Prop[];
  /** 0 = start position, 1 = end position (drives the muscle glow). */
  u: number;
}

export interface Demo {
  frame(t: number): Frame;
  /** seconds per cycle */
  period: number;
  view: View;
  /** cycle times of the start / end positions */
  start: number;
  end: number;
  /** honest note shown under the player when the model can't show something */
  note?: string;
}

export const demo = (frame: (t: number) => Frame, o: Partial<Omit<Demo, "frame">> = {}): Demo => ({
  frame,
  period: o.period ?? 3.4,
  view: o.view ?? "three",
  start: o.start ?? REP_START,
  end: o.end ?? REP_END,
  note: o.note,
});

export const both = <T,>(f: (s: Side) => T) => ({ l: f("l"), r: f("r") });

/* ─────────────────────────── body geometry ─────────────────────────── */

/** Shoulder joint in chest space. */
export const SHOULDER = (s: Side): V3 => [S(s) * BODY.shoulder[0], BODY.shoulder[1], BODY.shoulder[2]];
/** Shoulder → grip centre with a straight arm. */
export const REACH = BODY.upperArm + BODY.forearm + BODY.grip;
/** Forearm + hand to the grip centre. */
export const FORE = BODY.forearm + BODY.grip;
/** Hip joint in root space. */
export const HIP = (s: Side): V3 => [S(s) * BODY.hip, 0, 0];
export const LEG = BODY.thigh + BODY.shin;

/** Grip point for an arm described by upper-arm and forearm directions (same space as `shoulder`). */
export function armPoint(shoulder: V3, upper: V3, fore: V3): V3 {
  return add(add(shoulder, mul(norm(upper), BODY.upperArm)), mul(norm(fore), FORE));
}

/** Supinated palm for a forearm direction function: the direction of further flexion. */
export function flexSide(f: (th: number) => V3, th: number): V3 {
  return norm(sub(f(th + 0.02), f(th)));
}

/** Dumbbell handle direction for a hand: across the palm. */
export function across(palm: V3, armDir: V3): V3 {
  const c: V3 = [palm[1] * armDir[2] - palm[2] * armDir[1], palm[2] * armDir[0] - palm[0] * armDir[2], palm[0] * armDir[1] - palm[1] * armDir[0]];
  return len(c) < 1e-4 ? [1, 0, 0] : norm(c);
}

/** Hand flat on the floor (palm down, fingers pointing `fingers`): grip target, palm hint and wrist flex. */
export function flatHand(at: V3, fingers: V3 = [0, 0, 1], pole: V3 = [0, 0, -1]): LimbSpec {
  return { at: [at[0] + fingers[0] * 0.05, at[1], at[2] + fingers[2] * 0.05], palm: mul(fingers, -1), flex: -1.4, pole };
}

/** Ankle position for a foot whose ball rests at `ball`, plantar-flexed by `a` radians (toes down = heel up). */
export function ballFoot(ball: V3, a: number, fwd: V3 = [0, 0, 1]): V3 {
  const up = 0.13 * Math.sin(a) + BODY.ankle * Math.cos(a);
  const back = 0.13 * Math.cos(a) - BODY.ankle * Math.sin(a);
  const f = norm([fwd[0], 0, fwd[2]]);
  return [ball[0] - f[0] * back, ball[1] + up, ball[2] - f[2] * back];
}

/** Hip-hinge torso: pelvis pitched forward `h` radians with the hip joint at (y, z). */
export const hingeRoot = (h: number, y: number, z: number, yaw = 0, roll = 0): PoseSpec["root"] => ({ p: [0, y, z], r: [h, yaw, roll] });

/** Supine (lying on the back, head toward −Z) root at height y. tilt > 0 raises the head end. */
export const supine = (y = 0.148, z = 0, tilt = 0): PoseSpec["root"] => ({ p: [0, y, z], r: [-Math.PI / 2 + tilt, 0, 0] });

/** Prone (face down, head toward +Z) root. tilt > 0 raises the head end. */
export const prone = (y: number, z = 0, tilt = 0): PoseSpec["root"] => ({ p: [0, y, z], r: [Math.PI / 2 - tilt, 0, 0] });

/* ─────────────────────────── keyframing ─────────────────────────── */

const lerpV = (a: V3 | undefined, b: V3 | undefined, t: number, d: V3 = [0, 0, 0]): V3 => mix(a ?? d, b ?? d, t);

function limbWorld(l: LimbSpec, F: { chest(v: V3): V3; chestDir(v: V3): V3; root(v: V3): V3; rootDir(v: V3): V3 }): LimbSpec {
  if (!l.space || l.space === "world") return l;
  const p = l.space === "chest" ? F.chest : F.root;
  const d = l.space === "chest" ? F.chestDir : F.rootDir;
  return { ...l, space: "world", at: p(l.at), pole: d(l.pole), palm: l.palm && d(l.palm), fwd: l.fwd && d(l.fwd), up: l.up && d(l.up) };
}

/** Convert every limb target to world space (needed before blending keyframes). */
export function toWorld(P: PoseSpec, frame: (p: Pick<PoseSpec, "root" | "lumbar" | "chest">) => { chest(v: V3): V3; chestDir(v: V3): V3; root(v: V3): V3; rootDir(v: V3): V3 }): PoseSpec {
  const F = frame(P);
  return {
    ...P,
    hands: { l: limbWorld(P.hands.l, F), r: limbWorld(P.hands.r, F) },
    feet: { l: limbWorld(P.feet.l, F), r: limbWorld(P.feet.r, F) },
  };
}

function blendLimb(a: LimbSpec, b: LimbSpec, t: number): LimbSpec {
  return {
    at: lerpV(a.at, b.at, t),
    pole: norm(lerpV(a.pole, b.pole, t)),
    palm: a.palm || b.palm ? norm(lerpV(a.palm ?? b.palm, b.palm ?? a.palm, t)) : undefined,
    flex: lerp(a.flex ?? 0, b.flex ?? 0, t),
    fwd: a.fwd || b.fwd ? norm(lerpV(a.fwd ?? b.fwd, b.fwd ?? a.fwd, t)) : undefined,
    up: a.up || b.up ? norm(lerpV(a.up ?? b.up, b.up ?? a.up, t)) : undefined,
    plant: t < 0.5 ? a.plant : b.plant,
  };
}

/** Linear blend of two world-space poses. */
export function blendPose(a: PoseSpec, b: PoseSpec, t: number): PoseSpec {
  return {
    root: { p: lerpV(a.root.p, b.root.p, t), r: lerpV(a.root.r, b.root.r, t) },
    lumbar: lerpV(a.lumbar, b.lumbar, t),
    chest: lerpV(a.chest, b.chest, t),
    neck: lerpV(a.neck, b.neck, t),
    head: lerpV(a.head, b.head, t),
    shrug: lerp(a.shrug ?? 0, b.shrug ?? 0, t),
    protract: lerp(a.protract ?? 0, b.protract ?? 0, t),
    hands: { l: blendLimb(a.hands.l, b.hands.l, t), r: blendLimb(a.hands.r, b.hands.r, t) },
    feet: { l: blendLimb(a.feet.l, b.feet.l, t), r: blendLimb(a.feet.r, b.feet.r, t) },
  };
}

/** Find the keyframe segment for time t: returns [index, local eased 0..1]. */
export function segment(times: number[], t: number): [number, number] {
  for (let i = 0; i < times.length - 1; i++) {
    if (t < times[i + 1]) return [i, ease((t - times[i]) / (times[i + 1] - times[i]))];
  }
  return [times.length - 2, 1];
}
