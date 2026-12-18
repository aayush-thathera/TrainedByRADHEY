/**
 * Procedural anatomical athlete.
 *
 * A full human figure is assembled from ~110 sculpted muscle volumes attached to a skeleton:
 * pelvis → lumbar → chest → neck → head (forward kinematics) and four limbs solved with analytic
 * two-bone inverse kinematics (shoulder→elbow→wrist, hip→knee→ankle). Every muscle volume belongs to
 * a muscle group so the figure can highlight what an exercise trains.
 *
 * Poses are described with world-space targets (where the hands grip, where the feet stand), which is
 * what keeps equipment interaction correct: a barbell is placed first and the hands are solved onto it.
 *
 * Coordinates: metres, Y up, the athlete faces +Z, the athlete's LEFT side is +X.
 */

import * as THREE from "three";

export type V3 = [number, number, number];
export type Side = "l" | "r";
export const sgn = (s: Side) => (s === "l" ? 1 : -1);

export type MuscleId =
  | "chest"
  | "back"
  | "shoulders"
  | "biceps"
  | "triceps"
  | "forearms"
  | "abs"
  | "core"
  | "quads"
  | "hamstrings"
  | "glutes"
  | "calves"
  | "traps";

export const MUSCLE_IDS: MuscleId[] = ["chest", "back", "shoulders", "biceps", "triceps", "forearms", "abs", "core", "quads", "hamstrings", "glutes", "calves", "traps"];

/** Skeleton proportions (≈ 1.80 m athlete). */
export const BODY = {
  hip: 0.09,
  lumbar: [0, 0.1, -0.01] as V3,
  chest: [0, 0.19, 0] as V3,
  neck: [0, 0.27, -0.015] as V3,
  head: [0, 0.09, 0.012] as V3,
  shoulder: [0.18, 0.245, -0.025] as V3,
  upperArm: 0.3,
  forearm: 0.265,
  /** wrist → centre of the closed fist (where a bar sits). */
  grip: 0.075,
  thigh: 0.43,
  shin: 0.42,
  ankle: 0.075,
  /** Hip height when standing tall with soft knees. */
  standY: 0.918,
};

export type Space = "world" | "root" | "chest";

export interface LimbSpec {
  /** Hands: centre of the grip. Feet: ankle joint. */
  at: V3;
  /** Direction the elbow / knee points. */
  pole: V3;
  space?: Space;
  /** Hands: direction the palm faces. Default = supinated (palm toward the flexion side). */
  palm?: V3;
  /** Hands: wrist flexion (+) / extension (−). Feet: plantar flexion (+ = toes down). Radians. */
  flex?: number;
  /** Feet: forward direction of the foot. */
  fwd?: V3;
  /** Feet: keep the sole flat on the floor (default: when the ankle is near the floor). */
  plant?: boolean;
  /** Feet: direction the top of the foot faces (overrides the automatic orientation, e.g. feet on a leg-press platform). */
  up?: V3;
}

export interface PoseSpec {
  root: { p: V3; r?: V3 };
  lumbar?: V3;
  chest?: V3;
  neck?: V3;
  head?: V3;
  /** Shoulder elevation 0..1 (shrug). */
  shrug?: number;
  /** Scapular protraction −1..1 (reach forward / squeeze back). */
  protract?: number;
  hands: { l: LimbSpec; r: LimbSpec };
  feet: { l: LimbSpec; r: LimbSpec };
}

type Bone = "root" | "lumbar" | "chest" | "scap" | "neck" | "head" | "upperArm" | "forearm" | "hand" | "thigh" | "shin" | "foot";
const LIMB_BONES: Bone[] = ["scap", "upperArm", "forearm", "hand", "thigh", "shin", "foot"];

export interface PartDef {
  b: Bone;
  c: V3;
  r: V3;
  rot?: V3;
  g?: MuscleId;
  taper?: number;
  sym?: boolean;
}

/**
 * The sculpt. Limb parts are defined for the LEFT side; x and the y/z rotations are mirrored for the right.
 * Limb frames: origin at the proximal joint, −Y toward the next joint, +Z = front (biceps, quads, palm, toes).
 */
const PARTS: PartDef[] = [
  // ── Pelvis (root) ──
  { b: "root", c: [0, 0.04, -0.01], r: [0.148, 0.105, 0.104] },
  { b: "root", c: [0, -0.002, 0.042], r: [0.098, 0.075, 0.06] },
  { b: "root", c: [0.068, -0.03, -0.06], r: [0.088, 0.106, 0.076], rot: [0.2, 0, 0.12], g: "glutes", sym: true },
  { b: "root", c: [0.118, 0.055, -0.022], r: [0.05, 0.064, 0.064], g: "glutes", sym: true },
  { b: "root", c: [0.12, -0.03, 0.012], r: [0.048, 0.08, 0.058], sym: true },
  // ── Waist (lumbar) ──
  { b: "lumbar", c: [0, 0.07, -0.008], r: [0.14, 0.125, 0.1] },
  { b: "lumbar", c: [0, 0.17, -0.01], r: [0.146, 0.13, 0.104] },
  { b: "lumbar", c: [0.036, -0.014, 0.08], r: [0.036, 0.052, 0.018], g: "abs", sym: true },
  { b: "lumbar", c: [0.037, 0.07, 0.087], r: [0.036, 0.04, 0.017], g: "abs", sym: true },
  { b: "lumbar", c: [0.037, 0.147, 0.089], r: [0.036, 0.038, 0.017], g: "abs", sym: true },
  { b: "lumbar", c: [0.106, 0.06, 0.024], r: [0.044, 0.1, 0.07], rot: [0, 0, -0.12], g: "core", sym: true },
  { b: "lumbar", c: [0.032, 0.09, -0.08], r: [0.032, 0.14, 0.034], g: "back", sym: true },
  // ── Chest / ribcage ──
  { b: "chest", c: [0, 0.12, -0.014], r: [0.152, 0.172, 0.11] },
  { b: "chest", c: [0.037, 0.034, 0.088], r: [0.035, 0.036, 0.016], g: "abs", sym: true },
  { b: "chest", c: [0.07, 0.17, 0.072], r: [0.088, 0.066, 0.046], rot: [0, 0.32, 0.24], g: "chest", sym: true },
  { b: "chest", c: [0.122, 0.072, 0.05], r: [0.034, 0.064, 0.04], rot: [0, 0, 0.2], g: "core", sym: true },
  { b: "chest", c: [0.104, 0.09, -0.054], r: [0.068, 0.168, 0.06], rot: [0.05, 0, -0.26], g: "back", sym: true },
  { b: "chest", c: [0.074, 0.2, -0.082], r: [0.072, 0.068, 0.04], g: "back", sym: true },
  { b: "chest", c: [0, 0.205, -0.098], r: [0.06, 0.13, 0.03], g: "traps" },
  { b: "chest", c: [0, 0.255, 0.02], r: [0.1, 0.032, 0.052] },
  // ── Scapula (moves with shrug / protraction) ──
  { b: "scap", c: [0.178, 0.245, -0.025], r: [0.056, 0.056, 0.056] },
  { b: "scap", c: [0.078, 0.288, -0.034], r: [0.082, 0.042, 0.054], rot: [0, 0, -0.4], g: "traps" },
  // ── Neck & head ──
  { b: "neck", c: [0, 0.045, 0.002], r: [0.06, 0.082, 0.062] },
  { b: "neck", c: [0.036, 0.02, -0.026], r: [0.042, 0.055, 0.042], g: "traps", sym: true },
  { b: "head", c: [0, 0.124, -0.008], r: [0.08, 0.1, 0.098] },
  { b: "head", c: [0, 0.066, 0.03], r: [0.066, 0.072, 0.072] },
  { b: "head", c: [0, 0.112, 0.078], r: [0.06, 0.022, 0.03] },
  { b: "head", c: [0, 0.018, 0.058], r: [0.032, 0.024, 0.03] },
  { b: "head", c: [0.077, 0.092, -0.008], r: [0.011, 0.024, 0.017], sym: true },
  // ── Upper arm ──
  { b: "upperArm", c: [0.02, -0.042, 0], r: [0.062, 0.096, 0.065], taper: 0.28, g: "shoulders" },
  { b: "upperArm", c: [0, -0.16, -0.004], r: [0.041, 0.15, 0.041] },
  { b: "upperArm", c: [0, -0.168, 0.023], r: [0.037, 0.095, 0.039], taper: -0.15, g: "biceps" },
  { b: "upperArm", c: [0.028, -0.205, 0.004], r: [0.022, 0.06, 0.03], g: "biceps" },
  { b: "upperArm", c: [0.004, -0.132, -0.025], r: [0.043, 0.116, 0.041], taper: 0.15, g: "triceps" },
  // ── Forearm (+Z = palm side when supinated, +X = thumb side) ──
  { b: "forearm", c: [0, 0, 0], r: [0.033, 0.033, 0.033] },
  { b: "forearm", c: [0.022, -0.066, 0], r: [0.038, 0.092, 0.038], taper: 0.25, g: "forearms" },
  { b: "forearm", c: [-0.008, -0.082, 0.016], r: [0.037, 0.1, 0.032], taper: 0.3, g: "forearms" },
  { b: "forearm", c: [0, -0.09, -0.016], r: [0.033, 0.1, 0.027], taper: 0.25, g: "forearms" },
  { b: "forearm", c: [0, -0.2, 0], r: [0.029, 0.076, 0.021] },
  // ── Hand (closed fist; +Z = palm) ──
  { b: "hand", c: [0, -0.042, 0.004], r: [0.04, 0.05, 0.022] },
  { b: "hand", c: [0, -0.078, 0.02], r: [0.039, 0.026, 0.026] },
  { b: "hand", c: [0.034, -0.044, 0.02], r: [0.014, 0.03, 0.014], rot: [0, 0, 0.35] },
  // ── Thigh (+X = outside of the leg) ──
  { b: "thigh", c: [0, -0.2, 0], r: [0.074, 0.205, 0.077], taper: 0.2 },
  { b: "thigh", c: [0, -0.2, 0.046], r: [0.047, 0.17, 0.042], taper: 0.12, g: "quads" },
  { b: "thigh", c: [0.048, -0.2, 0.012], r: [0.05, 0.18, 0.057], taper: 0.15, g: "quads" },
  { b: "thigh", c: [-0.034, -0.33, 0.03], r: [0.046, 0.088, 0.046], g: "quads" },
  { b: "thigh", c: [-0.04, -0.12, -0.004], r: [0.05, 0.13, 0.056], taper: 0.3 },
  { b: "thigh", c: [0, -0.215, -0.046], r: [0.06, 0.176, 0.052], taper: 0.15, g: "hamstrings" },
  // ── Shin ──
  { b: "shin", c: [0, 0, 0.002], r: [0.046, 0.046, 0.046] },
  { b: "shin", c: [0, 0, 0.044], r: [0.025, 0.03, 0.014] },
  { b: "shin", c: [0, -0.2, 0], r: [0.042, 0.21, 0.042] },
  { b: "shin", c: [0.015, -0.15, 0.025], r: [0.027, 0.13, 0.025] },
  { b: "shin", c: [-0.023, -0.11, -0.042], r: [0.037, 0.105, 0.044], taper: 0.2, g: "calves" },
  { b: "shin", c: [0.025, -0.1, -0.036], r: [0.034, 0.095, 0.04], taper: 0.2, g: "calves" },
  { b: "shin", c: [0, -0.2, -0.026], r: [0.044, 0.1, 0.034], g: "calves" },
  { b: "shin", c: [0, -0.37, -0.01], r: [0.026, 0.06, 0.026] },
  // ── Foot (+Z = toes) ──
  { b: "foot", c: [0, -0.012, 0], r: [0.034, 0.032, 0.034] },
  { b: "foot", c: [0, -0.043, 0.056], r: [0.046, 0.031, 0.116] },
  { b: "foot", c: [0, -0.046, -0.024], r: [0.033, 0.031, 0.04] },
];

/* ───────────────────────────── math helpers ───────────────────────────── */

const V = () => new THREE.Vector3();
const tmpA = V(), tmpB = V(), tmpC = V(), tmpD = V();
const basis = new THREE.Matrix4();

function perp(v: THREE.Vector3, axis: THREE.Vector3, out: THREE.Vector3) {
  return out.copy(v).addScaledVector(axis, -v.dot(axis));
}

/** Orient an object so −Y points along `down` and +Z toward `front`. */
function orient(obj: THREE.Object3D, origin: THREE.Vector3, down: THREE.Vector3, front: THREE.Vector3) {
  const Y = tmpA.copy(down).negate().normalize();
  const Z = perp(front, Y, tmpB);
  if (Z.lengthSq() < 1e-8) Z.set(0, 0, 1).addScaledVector(Y, -Y.z);
  Z.normalize();
  const X = tmpC.crossVectors(Y, Z);
  basis.makeBasis(X, Y, Z);
  obj.quaternion.setFromRotationMatrix(basis);
  obj.position.copy(origin);
}

interface IKResult {
  mid: THREE.Vector3;
  end: THREE.Vector3;
  /** Hinge axis of the middle joint. */
  k: THREE.Vector3;
}

/** Analytic two-bone IK. */
function ik2(S: THREE.Vector3, T: THREE.Vector3, L1: number, L2: number, pole: THREE.Vector3, out: IKResult) {
  const dv = tmpA.subVectors(T, S);
  let d = dv.length();
  const dir = d > 1e-6 ? dv.divideScalar(d) : dv.set(0, -1, 0);
  d = Math.min(Math.max(d, Math.abs(L1 - L2) + 1e-4), L1 + L2 - 1e-4);
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const p = perp(pole, dir, tmpB);
  if (p.lengthSq() < 1e-8) {
    p.set(0, 0, 1);
    perp(p, dir, p);
    if (p.lengthSq() < 1e-8) p.set(1, 0, 0);
  }
  p.normalize();
  out.mid.copy(S).addScaledVector(dir, a).addScaledVector(p, h);
  out.end.copy(S).addScaledVector(dir, d);
  out.k.crossVectors(p, dir).normalize();
  return out;
}

/* ───────────────────────────── torso frames ───────────────────────────── */

export interface TorsoFrame {
  /** chest-space point → world */
  chest(v: V3): V3;
  /** chest-space direction → world */
  chestDir(v: V3): V3;
  root(v: V3): V3;
  rootDir(v: V3): V3;
}

/** World mapping of the torso frames for a pose — lets a pattern place equipment relative to the body. */
export function torsoFrame(P: Pick<PoseSpec, "root" | "lumbar" | "chest">): TorsoFrame {
  const e = new THREE.Euler();
  const q = new THREE.Quaternion();
  const mk = (p: V3, r?: V3) => new THREE.Matrix4().compose(new THREE.Vector3(...p), q.setFromEuler(e.set(...(r ?? [0, 0, 0]), "YXZ")).clone(), new THREE.Vector3(1, 1, 1));
  const Mr = mk(P.root.p, P.root.r);
  const Mc = Mr.clone().multiply(mk(BODY.lumbar, P.lumbar)).multiply(mk(BODY.chest, P.chest));
  const Rr = new THREE.Matrix3().setFromMatrix4(Mr);
  const Rc = new THREE.Matrix3().setFromMatrix4(Mc);
  const out = (v: THREE.Vector3): V3 => [v.x, v.y, v.z];
  return {
    chest: (v) => out(new THREE.Vector3(...v).applyMatrix4(Mc)),
    chestDir: (v) => out(new THREE.Vector3(...v).applyMatrix3(Rc)),
    root: (v) => out(new THREE.Vector3(...v).applyMatrix4(Mr)),
    rootDir: (v) => out(new THREE.Vector3(...v).applyMatrix3(Rr)),
  };
}

/* ───────────────────────────── the athlete ───────────────────────────── */

export interface Joints {
  shoulder: Record<Side, THREE.Vector3>;
  elbow: Record<Side, THREE.Vector3>;
  wrist: Record<Side, THREE.Vector3>;
  grip: Record<Side, THREE.Vector3>;
  hip: Record<Side, THREE.Vector3>;
  knee: Record<Side, THREE.Vector3>;
  ankle: Record<Side, THREE.Vector3>;
  head: THREE.Vector3;
}

const pair = () => ({ l: V(), r: V() });

export const BONE_NAMES = ["root", "lumbar", "chest", "neck", "head", "scapL", "scapR", "upperArmL", "forearmL", "handL", "thighL", "shinL", "footL", "upperArmR", "forearmR", "handR", "thighR", "shinR", "footR"] as const;
export type BoneName = (typeof BONE_NAMES)[number];

type LimbKey = "scap" | "upperArm" | "forearm" | "hand" | "thigh" | "shin" | "foot";

/** A sculpt part placed in the skeleton (used by the mesh generator). */
export interface PlacedPart {
  def: PartDef;
  bone: number;
  mirror: boolean;
}

/** Every part of the sculpt with the bone it belongs to. */
export function placedParts(): PlacedPart[] {
  const out: PlacedPart[] = [];
  const idx = (n: BoneName) => BONE_NAMES.indexOf(n);
  for (const def of PARTS) {
    if (LIMB_BONES.includes(def.b)) {
      out.push({ def, bone: idx(`${def.b}L` as BoneName), mirror: false });
      out.push({ def, bone: idx(`${def.b}R` as BoneName), mirror: true });
    } else {
      out.push({ def, bone: idx(def.b as BoneName), mirror: false });
      if (def.sym) out.push({ def, bone: idx(def.b as BoneName), mirror: true });
    }
  }
  return out;
}

/**
 * Skeleton + pose solver. Torso bones form a chain (root → lumbar → chest → neck → head, scapulae on the chest);
 * limb bones are placed directly in the rig's space each frame from the IK solution.
 */
export class Rig {
  readonly group = new THREE.Group();
  readonly bones: THREE.Bone[];
  readonly joints: Joints = { shoulder: pair(), elbow: pair(), wrist: pair(), grip: pair(), hip: pair(), knee: pair(), ankle: pair(), head: V() };
  /** Rig-space matrices of the torso frames after the last setPose(). */
  readonly frames = { root: new THREE.Matrix4(), chest: new THREE.Matrix4() };

  private root: THREE.Bone;
  private lumbar: THREE.Bone;
  private chest: THREE.Bone;
  private neck: THREE.Bone;
  private head: THREE.Bone;
  private limbs: Record<Side, Record<LimbKey, THREE.Bone>>;
  private ik: IKResult = { mid: V(), end: V(), k: V() };

  constructor() {
    this.bones = BONE_NAMES.map((n) => {
      const b = new THREE.Bone();
      b.name = n;
      return b;
    });
    const B = (n: BoneName) => this.bones[BONE_NAMES.indexOf(n)];
    this.root = B("root");
    this.lumbar = B("lumbar");
    this.chest = B("chest");
    this.neck = B("neck");
    this.head = B("head");
    const limb = (s: "L" | "R") => ({
      scap: B(`scap${s}`),
      upperArm: B(`upperArm${s}`),
      forearm: B(`forearm${s}`),
      hand: B(`hand${s}`),
      thigh: B(`thigh${s}`),
      shin: B(`shin${s}`),
      foot: B(`foot${s}`),
    });
    this.limbs = { l: limb("L"), r: limb("R") };
    this.group.add(this.root);
    this.root.add(this.lumbar);
    this.lumbar.add(this.chest);
    this.chest.add(this.neck, this.limbs.l.scap, this.limbs.r.scap);
    this.neck.add(this.head);
    for (const s of ["l", "r"] as Side[]) {
      const L = this.limbs[s];
      this.group.add(L.upperArm, L.forearm, L.hand, L.thigh, L.shin, L.foot);
    }
    for (const o of [this.root, this.lumbar, this.chest, this.neck, this.head]) o.rotation.order = "YXZ";
    this.lumbar.position.set(...BODY.lumbar);
    this.chest.position.set(...BODY.chest);
    this.neck.position.set(...BODY.neck);
    this.head.position.set(...BODY.head);
    this.setPose(REST_POSE);
  }

  /** Rig-space matrix of every bone (group treated as the origin). */
  boneMatrices(): THREE.Matrix4[] {
    this.group.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(this.group.matrixWorld).invert();
    return this.bones.map((b) => new THREE.Matrix4().multiplyMatrices(inv, b.matrixWorld));
  }

  setPose(P: PoseSpec) {
    const { root, lumbar, chest, neck, head } = this;
    root.position.set(...P.root.p);
    const r = P.root.r ?? [0, 0, 0];
    root.rotation.set(r[0], r[1], r[2], "YXZ");
    lumbar.rotation.set(...(P.lumbar ?? [0, 0, 0]), "YXZ");
    chest.rotation.set(...(P.chest ?? [0, 0, 0]), "YXZ");
    neck.rotation.set(...(P.neck ?? [0, 0, 0]), "YXZ");
    head.rotation.set(...(P.head ?? [0, 0, 0]), "YXZ");
    const shrug = P.shrug ?? 0;
    const pro = P.protract ?? 0;
    for (const s of ["l", "r"] as Side[]) this.limbs[s].scap.position.set(0, shrug * 0.045, pro * 0.032);
    for (const o of [root, lumbar, chest, neck, head, this.limbs.l.scap, this.limbs.r.scap]) o.updateMatrix();

    const Mroot = this.frames.root.copy(root.matrix);
    const Mchest = this.frames.chest.copy(root.matrix).multiply(lumbar.matrix).multiply(chest.matrix);
    const Mhead = tmpD.set(0, 0.11, 0.02).applyMatrix4(new THREE.Matrix4().copy(Mchest).multiply(neck.matrix).multiply(head.matrix));
    this.joints.head.copy(Mhead);
    const rotRoot = new THREE.Matrix3().setFromMatrix4(Mroot);
    const rotChest = new THREE.Matrix3().setFromMatrix4(Mchest);
    const space = (sp: Space | undefined) => (sp === "chest" ? { m: Mchest, r: rotChest } : sp === "root" ? { m: Mroot, r: rotRoot } : null);
    const point = (v: V3, sp: Space | undefined) => {
      const t = space(sp);
      const p = new THREE.Vector3(...v);
      return t ? p.applyMatrix4(t.m) : p;
    };
    const dirv = (v: V3, sp: Space | undefined) => {
      const t = space(sp);
      const p = new THREE.Vector3(...v);
      return t ? p.applyMatrix3(t.r) : p;
    };

    for (const s of ["l", "r"] as Side[]) {
      const sg = sgn(s);
      const L = this.limbs[s];
      // ── arm ──
      const S = this.joints.shoulder[s].set(BODY.shoulder[0] * sg, BODY.shoulder[1] + shrug * 0.045, BODY.shoulder[2] + pro * 0.032).applyMatrix4(Mchest);
      const hs = P.hands[s];
      const G = point(hs.at, hs.space);
      const pole = dirv(hs.pole, hs.space);
      const palmHint = hs.palm ? dirv(hs.palm, hs.space) : null;
      const flex = hs.flex ?? 0;
      const W = V().copy(G);
      const f = V(), palm = V(), fingers = V();
      for (let it = 0; it < 3; it++) {
        ik2(S, W, BODY.upperArm, BODY.forearm, pole, this.ik);
        f.subVectors(this.ik.end, this.ik.mid).normalize();
        if (palmHint) perp(palmHint, f, palm);
        if (!palmHint || palm.lengthSq() < 1e-6) palm.crossVectors(this.ik.k, f);
        palm.normalize();
        fingers.copy(f).multiplyScalar(Math.cos(flex)).addScaledVector(palm, Math.sin(flex));
        W.copy(G).addScaledVector(fingers, -BODY.grip).addScaledVector(palm, -0.012);
      }
      ik2(S, W, BODY.upperArm, BODY.forearm, pole, this.ik);
      const E = this.joints.elbow[s].copy(this.ik.mid);
      const Wr = this.joints.wrist[s].copy(this.ik.end);
      const u = V().subVectors(E, S).normalize();
      f.subVectors(Wr, E).normalize();
      orient(L.upperArm, S, u, V().crossVectors(this.ik.k, u));
      if (palmHint) perp(palmHint, f, palm);
      if (!palmHint || palm.lengthSq() < 1e-6) palm.crossVectors(this.ik.k, f);
      palm.normalize();
      orient(L.forearm, E, f, palm);
      fingers.copy(f).multiplyScalar(Math.cos(flex)).addScaledVector(palm, Math.sin(flex));
      const handPalm = V().copy(palm).multiplyScalar(Math.cos(flex)).addScaledVector(f, -Math.sin(flex));
      orient(L.hand, Wr, fingers, handPalm);
      this.joints.grip[s].copy(Wr).addScaledVector(fingers, BODY.grip).addScaledVector(handPalm, 0.012);

      // ── leg ──
      const H = this.joints.hip[s].set(BODY.hip * sg, 0, 0).applyMatrix4(Mroot);
      const fs = P.feet[s];
      const A = point(fs.at, fs.space);
      ik2(H, A, BODY.thigh, BODY.shin, dirv(fs.pole, fs.space), this.ik);
      const K = this.joints.knee[s].copy(this.ik.mid);
      const An = this.joints.ankle[s].copy(this.ik.end);
      const th = V().subVectors(K, H).normalize();
      const sh = V().subVectors(An, K).normalize();
      orient(L.thigh, H, th, V().crossVectors(th, this.ik.k));
      const shinFront = V().crossVectors(sh, this.ik.k);
      orient(L.shin, K, sh, shinFront);
      const planted = fs.plant ?? An.y < 0.11;
      const up = V();
      const fwd = V();
      if (fs.up) {
        up.copy(dirv(fs.up, fs.space)).normalize();
        fwd.copy(fs.fwd ? dirv(fs.fwd, fs.space) : shinFront);
        perp(fwd, up, fwd);
        if (fwd.lengthSq() < 1e-6) fwd.copy(shinFront);
        fwd.normalize();
      } else if (planted) {
        up.set(0, 1, 0);
        fwd.copy(fs.fwd ? dirv(fs.fwd, fs.space) : shinFront);
        fwd.y = 0;
        if (fwd.lengthSq() < 1e-6) fwd.set(0, 0, 1);
        fwd.normalize();
      } else {
        fwd.copy(fs.fwd ? dirv(fs.fwd, fs.space) : shinFront);
        perp(fwd, sh, fwd).normalize();
        up.copy(sh).negate();
      }
      const pf = fs.flex ?? 0;
      if (pf) {
        const f2 = V().copy(fwd).multiplyScalar(Math.cos(pf)).addScaledVector(up, -Math.sin(pf));
        up.multiplyScalar(Math.cos(pf)).addScaledVector(fwd, Math.sin(pf));
        fwd.copy(f2);
      }
      orient(L.foot, An, up.negate(), fwd);
    }
  }
}

/** Bind pose used to build the skinned body: A-pose, palms facing the thighs, feet apart. */
export const REST_POSE: PoseSpec = {
  root: { p: [0, BODY.standY, 0] },
  hands: {
    l: { at: [0.5, 0.88, 0.02], pole: [0.3, 0.2, -1], palm: [-0.55, -0.35, 0] },
    r: { at: [-0.5, 0.88, 0.02], pole: [-0.3, 0.2, -1], palm: [0.55, -0.35, 0] },
  },
  feet: {
    l: { at: [0.16, BODY.ankle, 0], pole: [0.15, 0, 1], fwd: [0.1, 0, 1] },
    r: { at: [-0.16, BODY.ankle, 0], pole: [-0.15, 0, 1], fwd: [-0.1, 0, 1] },
  },
};
