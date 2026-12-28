/** Yoga asanas (enter, hold, release) and running drills. */

import { BODY, torsoFrame, type LimbSpec, type PoseSpec, type Side, type V3 } from "../rig";
import type { Prop } from "../props";
import { LEG, S, SHOULDER, add, armPoint, blendPose, both, demo, feet, flatHand, hangArms, prone, rep, standing, toWorld, type Demo } from "../kit";
import { plankBody } from "./upper";

const W = (P: PoseSpec) => toWorld(P, torsoFrame);
const yogaMat = (long: "x" | "z", c = 0): Prop => ({ id: "mat", k: "box", c: long === "z" ? [0, 0.004, c] : [c, 0.004, 0], s: long === "z" ? [0.66, 0.008, 1.95] : [1.95, 0.008, 0.66], m: "pad" });

/* ═══════════════════════════ YOGA ═══════════════════════════ */

type Asana = "mountain" | "tree" | "warrior1" | "warrior2" | "triangle" | "downdog" | "cobra" | "child" | "boat";

const overheadArms = (x = 0.1, z = 0.03) => both((s): LimbSpec => ({ at: [S(s) * x, 0.86, z], pole: [S(s), 0, -0.2], palm: [-S(s), 0, 0], space: "chest" }));
const tall = (): PoseSpec => ({ root: standing(), hands: hangArms(), feet: feet({ stance: 0.11, toe: 0.05 }) });
/** Hands reaching from the shoulders in a world direction. */
const reachArms = (P: Omit<PoseSpec, "hands">, dir: (s: Side) => V3, palm: (s: Side) => V3): PoseSpec => {
  const F = torsoFrame(P);
  return { ...P, hands: both((s) => ({ at: add(F.chest(SHOULDER(s)), dir(s)), pole: [0, -0.4, -1], palm: palm(s) })) };
};

const ASANAS: Record<Asana, { from: PoseSpec; to: PoseSpec; lift?: [number, number]; sweep?: number; view: Demo["view"]; mat: Prop }> = {
  mountain: { from: tall(), to: { ...tall(), hands: overheadArms(), chest: [-0.05, 0, 0] }, sweep: 0.5, view: "front", mat: yogaMat("z") },
  tree: {
    from: tall(),
    to: {
      root: { p: [0.03, BODY.standY - 0.005, 0], r: [0, 0, 0] },
      hands: overheadArms(0.035, 0.02),
      feet: {
        l: { at: [0.1, BODY.ankle, 0], pole: [0, 0, 1], fwd: [0, 0, 1] },
        r: { at: [-0.015, 0.63, 0.03], pole: [-1, 0, 0.3], fwd: [0.1, -1, 0.1], up: [-1, -0.1, 0], plant: false },
      },
    },
    sweep: 0.5,
    view: "front",
    mat: yogaMat("z"),
  },
  warrior1: {
    from: tall(),
    to: {
      root: { p: [0, 0.665, 0.06], r: [0, 0, 0] },
      chest: [-0.1, 0, 0],
      hands: overheadArms(),
      feet: {
        l: { at: [0.1, BODY.ankle, 0.5], pole: [0, 0, 1], fwd: [0, 0, 1] },
        r: { at: [-0.13, BODY.ankle, -0.54], pole: [-0.3, 0, 1], fwd: [-0.6, 0, 0.8] },
      },
    },
    lift: [0.05, 0.05],
    sweep: 0.5,
    view: "side",
    mat: yogaMat("z"),
  },
  warrior2: {
    from: tall(),
    to: {
      root: { p: [0.06, 0.63, 0], r: [0, 0, 0] },
      neck: [0, 0.45, 0],
      head: [0, 0.55, 0],
      hands: both((s) => ({ at: [S(s) * 0.79, 0.245, -0.025], pole: [0, -0.3, -1], palm: [0, -1, 0], space: "chest" })),
      feet: {
        l: { at: [0.62, BODY.ankle, 0], pole: [1, 0, 0.1], fwd: [1, 0, 0.05] },
        r: { at: [-0.67, BODY.ankle, 0], pole: [-0.3, 0, 1], fwd: [-0.15, 0, 1] },
      },
    },
    lift: [0.05, 0.05],
    view: "front",
    mat: yogaMat("x"),
  },
  triangle: {
    from: { ...tall(), hands: both((s) => ({ at: [S(s) * 0.79, 0.245, -0.025], pole: [0, -0.3, -1], palm: [0, -1, 0], space: "chest" })) },
    to: reachArms(
      {
        root: { p: [0, 0.79, 0], r: [0, 0, -0.5] },
        lumbar: [0, 0, -0.3],
        chest: [0, 0, -0.28],
        neck: [0, -0.35, 0.1],
        head: [0, -0.35, 0],
        feet: {
          l: { at: [0.53, BODY.ankle, 0], pole: [1, 0, 0.3], fwd: [1, 0, 0.1] },
          r: { at: [-0.53, BODY.ankle, 0], pole: [-0.2, 0, 1], fwd: [0.2, 0, 1] },
        },
      },
      (s) => (s === "l" ? [0.03, -0.62, 0.02] : [0.02, 0.62, 0]),
      () => [0, 0, 1],
    ),
    lift: [0.05, 0.05],
    view: "front",
    mat: yogaMat("x"),
  },
  downdog: {
    from: (() => {
      const pb = plankBody(0.64, { handZ: 0.65, ankleY: 0.13 });
      return { root: pb.root, neck: [-0.15, 0, 0] as V3, hands: both((s) => flatHand([S(s) * 0.2, 0.035, 0.62], [0, 0, 1], [S(s) * 0.5, 0.3, -0.6])), feet: both((s): LimbSpec => ({ at: [S(s) * 0.1, -LEG, 0.02], pole: [0, 0, 1], space: "root", flex: -0.35, plant: false })) };
    })(),
    to: {
      root: { p: [0, 0.81, -0.16], r: [2.33, 0, 0] },
      neck: [0.1, 0, 0],
      hands: both((s) => flatHand([S(s) * 0.2, 0.035, 0.62], [0, 0, 1], [S(s) * 0.7, 0.4, 0])),
      feet: both((s): LimbSpec => ({ at: [S(s) * 0.11, 0.1, -0.62], pole: [0, 0, 1], fwd: [0, 0, 1], plant: true, flex: 0.18 })),
    },
    view: "side",
    mat: yogaMat("z", 0.02),
  },
  cobra: {
    from: { root: prone(0.13, -0.1), neck: [-0.1, 0, 0], hands: both((s) => flatHand([S(s) * 0.25, 0.035, 0.28], [0, 0, 1], [S(s) * 0.4, 0.6, -1])), feet: both((s): LimbSpec => ({ at: [S(s) * 0.09, 0.075, -0.94], pole: [0, -1, 0], fwd: [0, -0.1, -1], up: [0, -1, 0], plant: false })) },
    to: { root: prone(0.14, -0.1, 0.14), lumbar: [-0.48, 0, 0], chest: [-0.52, 0, 0], neck: [-0.25, 0, 0], hands: both((s) => flatHand([S(s) * 0.25, 0.035, 0.28], [0, 0, 1], [S(s) * 0.4, 0.2, -1])), feet: both((s): LimbSpec => ({ at: [S(s) * 0.09, 0.075, -0.94], pole: [0, -1, 0], fwd: [0, -0.1, -1], up: [0, -1, 0], plant: false })) },
    view: "side",
    mat: yogaMat("z", -0.2),
  },
  child: {
    from: { root: { p: [0, 0.27, -0.28], r: [0.02, 0, 0] }, hands: both((s) => ({ at: [S(s) * 0.15, 0.36, 0.02], pole: [S(s) * 0.7, 0, -1], palm: [0, -1, 0] })), feet: both((s): LimbSpec => ({ at: [S(s) * 0.1, 0.075, -0.24], pole: [S(s) * 0.25, -0.3, 1], fwd: [0, -0.1, -1], up: [0, -1, 0], plant: false })) },
    to: { root: { p: [0, 0.27, -0.28], r: [1.52, 0, 0] }, lumbar: [0.14, 0, 0], chest: [0.12, 0, 0], neck: [0.05, 0, 0], hands: both((s) => flatHand([S(s) * 0.18, 0.035, 0.74], [0, 0, 1], [S(s), 0.3, 0])), feet: both((s): LimbSpec => ({ at: [S(s) * 0.1, 0.075, -0.24], pole: [S(s) * 0.25, -0.3, 1], fwd: [0, -0.1, -1], up: [0, -1, 0], plant: false })) },
    view: "side",
    mat: yogaMat("z", 0.1),
  },
  boat: {
    from: { root: { p: [0, 0.15, 0], r: [-0.35, 0, 0] }, hands: both((s) => ({ at: [S(s) * 0.2, 0.42, 0.24], pole: [S(s), -0.6, 0], palm: [-S(s), 0, 0] })), feet: both((s): LimbSpec => ({ at: [S(s) * 0.1, BODY.ankle, 0.5], pole: [0, 1, 0.3], fwd: [0, 0, 1], plant: false })) },
    to: { root: { p: [0, 0.15, 0], r: [-0.72, 0, 0] }, chest: [0.08, 0, 0], neck: [0.2, 0, 0], hands: both((s) => ({ at: [S(s) * 0.21, 0.5, 0.2], pole: [S(s), -0.4, 0], palm: [-S(s), 0, 0] })), feet: both((s): LimbSpec => ({ at: [S(s) * 0.08, 0.7, 0.62], pole: [0, 1, -0.6], plant: false, flex: 0.35 })) },
    view: "side",
    mat: yogaMat("z", 0.1),
  },
};

export function yoga(o: { pose?: Asana } = {}): Demo {
  const A = ASANAS[o.pose ?? "mountain"];
  const from = W(A.from);
  const to = W(A.to);
  return demo(
    (t) => {
      const u = rep(t, 0.25, 0.05, 0.4);
      const P = blendPose(from, to, u);
      const up = Math.sin(Math.PI * u);
      if (A.lift) {
        P.feet.l.at = add(P.feet.l.at, [0, up * A.lift[0], 0]);
        P.feet.r.at = add(P.feet.r.at, [0, up * A.lift[1], 0]);
      }
      // arms travel out to the sides on the way overhead, not through the body
      if (A.sweep) for (const k of ["l", "r"] as Side[]) P.hands[k].at = add(P.hands[k].at, [S(k) * up * A.sweep, 0, 0]);
      return { pose: P, props: [A.mat], u };
    },
    { view: A.view, period: 7, start: 0.02, end: 0.5 },
  );
}

/* ═══════════════════════════ RUNNING ═══════════════════════════ */

type Run = "easy" | "strides" | "highKnees" | "buttKicks" | "skip";

/** Thigh swing (forward +) and knee bend for a leg at phase p. */
function legCycle(kind: Run, p: number): [number, number] {
  const s = Math.sin(p);
  const swing = Math.max(0, Math.cos(p));
  const lift = Math.max(0, s);
  switch (kind) {
    case "strides":
      return [0.32 + 0.72 * s, 0.22 + 1.6 * swing];
    case "highKnees":
      return [0.04 + 1.5 * lift, 0.12 + 1.6 * lift];
    case "buttKicks":
      return [0.1 + 0.12 * lift, 0.16 + 1.95 * lift];
    case "skip":
      return [0.04 + 1.45 * lift * lift, 0.1 + 1.55 * lift * lift];
    default:
      return [0.2 + 0.5 * s, 0.24 + 1.15 * swing];
  }
}

export function run(o: { kind?: Run } = {}): Demo {
  const kind = o.kind ?? "easy";
  const gait = kind === "easy" || kind === "strides";
  const lean = kind === "strides" ? 0.2 : kind === "easy" ? 0.11 : 0.04;
  const hop = kind === "skip" ? 0.07 : kind === "strides" ? 0.075 : 0.045;
  return demo(
    (t) => {
      const ph = t * Math.PI * 2;
      const phase = (s: Side) => ph + (s === "l" ? 0 : Math.PI);
      const legs = both((s) => {
        const [a, k] = legCycle(kind, phase(s));
        const b = a - k;
        return { y: -Math.cos(a) * BODY.thigh - Math.cos(b) * BODY.shin, z: Math.sin(a) * BODY.thigh + Math.sin(b) * BODY.shin, toe: gait ? 0.55 * Math.max(0, -Math.sin(phase(s))) : 0.1 };
      });
      // the lower foot carries the body; both feet leave the ground between steps
      const ground = BODY.ankle - Math.min(legs.l.y, legs.r.y);
      const y = ground + hop * Math.pow(Math.abs(gait ? Math.sin(ph) : Math.cos(ph)), 4);
      const twist = Math.sin(ph) * (gait ? 0.12 : 0.05);
      const elbow = 1.65;
      const root: PoseSpec["root"] = { p: [0, y, 0], r: [lean, -twist, 0] };
      const swingArm = kind === "strides" ? 0.85 : 0.6;
      const pose: PoseSpec = {
        root,
        chest: [0, twist * 1.6, 0],
        head: [-lean * 0.6, -twist * 0.6, 0],
        hands: both((s): LimbSpec => {
          const a = -0.12 - swingArm * Math.sin(phase(s));
          return { at: armPoint(SHOULDER(s), [S(s) * 0.12, -Math.cos(a), Math.sin(a)], [-S(s) * 0.22, -Math.cos(a + elbow), Math.sin(a + elbow)]), pole: [S(s) * 0.25, -0.2, -1], palm: [-S(s), 0, 0], space: "chest" };
        }),
        feet: both((s): LimbSpec => ({ at: [S(s) * 0.075, y + legs[s].y, legs[s].z], pole: [0, 0.15, 1], plant: false, flex: legs[s].toe })),
      };
      return { pose, props: [], u: 0.5 + 0.5 * Math.sin(ph) };
    },
    { view: "side", period: kind === "skip" ? 1.15 : kind === "strides" ? 0.66 : 0.82, start: 0, end: 0.25 },
  );
}
