/** Core, abs, full-body and grip patterns. */

import { BODY, torsoFrame, type LimbSpec, type PoseSpec, type Side, type V3 } from "../rig";
import type { Prop } from "../props";
import {
  LEG, S, SHOULDER, add, alt, bench, blendPose, both, cableTower, demo, ease, feet, flatHand, gripBar, hingeRoot, lerp, mix, mul, norm, prone, rep, segment, smooth, standing, sub, supine, toWorld, type Demo,
} from "../kit";
import { plankBody } from "./upper";

const W = (P: PoseSpec) => toWorld(P, torsoFrame);
const shoulderMid = (F: ReturnType<typeof torsoFrame>) => F.chest([0, BODY.shoulder[1], BODY.shoulder[2]]);
const MAT: Prop = { id: "mat", k: "box", c: [0, 0.006, -0.15], s: [0.72, 0.012, 1.9], m: "pad" };
const behindHead = both((s): LimbSpec => ({ at: [S(s) * 0.09, 0.44, -0.04], pole: [S(s), 0.25, 0.35], palm: [-S(s), 0, 0], space: "chest" }));
const tabletop = both((s): LimbSpec => ({ at: [S(s) * 0.1, -0.42, 0.43], pole: [0, 0, 1], space: "root", plant: false, flex: 0.2 }));
const kneesUp = both((s): LimbSpec => ({ at: [S(s) * 0.13, BODY.ankle, 0.42], pole: [S(s) * 0.2, 1, 0.4], fwd: [0, 0, 1] }));
const floorArms = (z = 0.1) => both((s): LimbSpec => ({ at: [S(s) * 0.3, 0.035, z], pole: [S(s), 0.4, 0], palm: [0, -1, 0] }));

/* ═══════════════════════════ ABS ═══════════════════════════ */

type CrunchKind = "floor" | "bicycle" | "reverse" | "legRaise" | "vup" | "decline" | "toeTouch" | "hollow";

export function crunch(o: { kind?: CrunchKind } = {}): Demo {
  const kind = o.kind ?? "floor";
  return demo(
    (t) => {
      const props: Prop[] = [MAT];
      let u = rep(t, 0.36, 0.08, 0.1);
      let pose: PoseSpec;
      if (kind === "floor") {
        pose = { root: supine(), lumbar: [0.22 * u, 0, 0], chest: [0.42 * u, 0, 0], neck: [0.15 + 0.2 * u, 0, 0], hands: behindHead, feet: kneesUp };
      } else if (kind === "bicycle") {
        const a = alt(t);
        u = a.u;
        const sg = a.side === "l" ? 1 : -1; // left elbow → right knee
        pose = {
          root: supine(),
          lumbar: [0.18, -sg * 0.25 * u, 0],
          chest: [0.4, -sg * 0.35 * u, 0],
          neck: [0.3, 0, 0],
          hands: behindHead,
          feet: both((s): LimbSpec => {
            const tuck = (s === "r") === (sg > 0) ? u : 0;
            return { at: mix([S(s) * 0.1, -0.8, 0.28], [S(s) * 0.09, -0.36, 0.34], tuck), pole: [0, 0, 1], space: "root", plant: false, flex: 0.3 };
          }),
        };
      } else if (kind === "reverse") {
        pose = { root: { p: [0, 0.15 + 0.06 * u, 0], r: [-Math.PI / 2 - 0.6 * u, 0, 0] }, lumbar: [0.45 * u, 0, 0], chest: [0.15 * u, 0, 0], neck: [0.2, 0, 0], hands: floorArms(0.05), feet: tabletop };
      } else if (kind === "legRaise") {
        const phi = lerp(0.08, 1.5, u);
        pose = { root: { p: [0, 0.15, 0], r: [-Math.PI / 2 - 0.12 * u, 0, 0] }, neck: [0.15, 0, 0], hands: floorArms(0.12), feet: both((s): LimbSpec => ({ at: add([S(s) * 0.08, 0, 0], mul([0, -Math.cos(phi), Math.sin(phi)], LEG - 0.01)), pole: [0, 0, 1], space: "root", plant: false, flex: 0.45 })) };
      } else if (kind === "vup") {
        const lift = lerp(0, 0.95, u);
        const root: PoseSpec["root"] = { p: [0, 0.15, 0], r: [-Math.PI / 2 + lift * 0.9, 0, 0] };
        const F = torsoFrame({ root, lumbar: [0.3 * u, 0, 0], chest: [0.3 * u, 0, 0] });
        const legA = lerp(0.04, 0.95, u);
        const ank = both((s): LimbSpec => ({ at: [S(s) * 0.08, 0.13 + Math.sin(legA) * (LEG - 0.02), Math.cos(legA) * (LEG - 0.02)], pole: [0, 1, 0.2], plant: false, flex: 0.5 }));
        const reach = (s: Side): V3 => mix(F.chest([S(s) * 0.15, 0.85, 0.0]), add(ank[s].at, [0, 0.05, -0.1]), u);
        pose = { root, lumbar: [0.3 * u, 0, 0], chest: [0.3 * u, 0, 0], neck: [0.2, 0, 0], hands: both((s) => ({ at: reach(s), pole: [S(s), 0, 0], palm: [-S(s), 0, 0] })), feet: ank };
      } else if (kind === "decline") {
        const tiltAng = 0.3;
        const up = lerp(0, 1, u);
        const root: PoseSpec["root"] = { p: [0, lerp(0.62, 0.66, up), lerp(0, 0.02, up)], r: [lerp(-Math.PI / 2 - tiltAng, -0.12, up), 0, 0] };
        pose = {
          root,
          lumbar: [0.2 * Math.sin(Math.PI * up), 0, 0],
          chest: [0.15 * up, 0, 0],
          neck: [0.25, 0, 0],
          hands: both((s): LimbSpec => ({ at: [-S(s) * 0.08, 0.17, 0.15], pole: [S(s), -0.6, 0.4], palm: [0, 0, -1], space: "chest" })),
          feet: both((s): LimbSpec => ({ at: [S(s) * 0.1, 0.5, 0.56], pole: [S(s) * 0.1, 1, 0.2], fwd: [0, -0.4, 1], plant: false })),
        };
        props.length = 0;
        props.push(
          { id: "pad", k: "box", c: [0, 0.62, -0.42], s: [0.32, 0.07, 1.0], r: [-tiltAng, 0, 0], m: "pad" },
          { id: "seat", k: "box", c: [0, 0.6, 0.15], s: [0.32, 0.07, 0.3], m: "pad" },
          { id: "roll", k: "cyl", a: [-0.16, 0.42, 0.52], b: [0.16, 0.42, 0.52], rad: 0.05, m: "pad" },
          { id: "rail", k: "cyl", a: [0, 0.05, 0.6], b: [0, 0.55, 0.2], rad: 0.03, m: "frame" },
          { id: "leg", k: "cyl", a: [0, 0.05, -0.75], b: [0, 0.45, -0.75], rad: 0.03, m: "frame" },
          { id: "base", k: "box", c: [0, 0.03, -0.1], s: [0.5, 0.06, 1.5], m: "frame" },
        );
      } else if (kind === "toeTouch") {
        const root = supine();
        const F = torsoFrame({ root, lumbar: [0.2 * u, 0, 0], chest: [0.42 * u, 0, 0] });
        const ank = both((s): LimbSpec => ({ at: [S(s) * 0.08, -0.04, LEG - 0.02], pole: [0, 1, 0], space: "root", plant: false, flex: 0.4 }));
        const toe: V3 = [0, LEG + 0.12, 0.05];
        pose = { root, lumbar: [0.2 * u, 0, 0], chest: [0.42 * u, 0, 0], neck: [0.3, 0, 0], hands: both((s) => ({ at: mix(F.chest([S(s) * 0.15, 0.45, 0.42]), add(toe, [S(s) * 0.06, -0.08, 0]), u), pole: [S(s), 0, -0.3], palm: [-S(s) * 0.3, 0, -1] })), feet: ank };
      } else {
        // hollow body hold — gentle breathing
        u = 0.5 + 0.5 * Math.sin(t * Math.PI * 2);
        const root: PoseSpec["root"] = { p: [0, 0.14, 0], r: [-Math.PI / 2 - 0.06, 0, 0] };
        pose = { root, lumbar: [0.12 + 0.02 * u, 0, 0], chest: [0.22 + 0.03 * u, 0, 0], neck: [0.2, 0, 0], hands: both((s): LimbSpec => ({ at: [S(s) * 0.1, 0.86, 0.12], pole: [S(s), 0, 0], palm: [-S(s), 0, 0], space: "chest" })), feet: both((s): LimbSpec => ({ at: [S(s) * 0.06, -LEG + 0.02, 0.3], pole: [0, 0, 1], space: "root", plant: false, flex: 0.5 })) };
      }
      return { pose, props, u };
    },
    { view: kind === "decline" ? "side" : kind === "hollow" ? "three" : "three", period: kind === "bicycle" ? 3.2 : kind === "hollow" ? 4 : 3, start: kind === "hollow" ? 0.75 : undefined, end: kind === "bicycle" ? 0.26 : kind === "hollow" ? 0.25 : undefined, note: kind === "hollow" ? "Isometric hold — the demo breathes while the position is held." : undefined },
  );
}

/** Hanging leg raise from a pull-up bar. */
export function hangingLegRaise(): Demo {
  const barY = 2.28;
  return demo(
    (t) => {
      const u = rep(t, 0.4, 0.08, 0.08);
      const phi = lerp(0.05, 1.62, u);
      const root: PoseSpec["root"] = { p: [0, barY - 0.6 - 0.555 + 0.02 * u, -0.04 + 0.05 * u], r: [-0.25 * u, 0, 0] };
      const hands = both((s): LimbSpec => ({ at: [S(s) * 0.34, barY, 0], pole: [S(s), -1, 0.1], palm: [0, 0, 1] }));
      const legs = both((s): LimbSpec => ({ at: add([S(s) * 0.07, 0, 0], mul([0, -Math.cos(phi), Math.sin(phi)], LEG - 0.01)), pole: [0, 0, 1], space: "root", plant: false, flex: 0.45 }));
      const props: Prop[] = [
        { id: "bar", k: "cyl", a: [-0.75, barY, 0], b: [0.75, barY, 0], rad: 0.016, m: "steel" },
        { id: "p1", k: "box", c: [-0.78, barY / 2 + 0.06, 0], s: [0.08, barY + 0.12, 0.08], m: "frame" },
        { id: "p2", k: "box", c: [0.78, barY / 2 + 0.06, 0], s: [0.08, barY + 0.12, 0.08], m: "frame" },
      ];
      return { pose: { root, lumbar: [0.25 * u, 0, 0], hands, feet: legs, shrug: 0.4 }, props, u };
    },
    { view: "three", period: 3.4 },
  );
}

/** Kneeling cable crunch with a rope. */
export function cableCrunch(): Demo {
  return demo(
    (t) => {
      const u = rep(t, 0.36);
      const root: PoseSpec["root"] = { p: [0, 0.5, 0.05], r: [lerp(0.18, 0.42, u), 0, 0] };
      const lumbar: V3 = [lerp(0, 0.5, u), 0, 0];
      const chest: V3 = [lerp(0, 0.55, u), 0, 0];
      const F = torsoFrame({ root, lumbar, chest });
      const hands = both((s): LimbSpec => ({ at: F.chest([S(s) * 0.09, 0.42, 0.13]), pole: F.chestDir([S(s) * 0.4, -1, 0.5]), palm: F.chestDir([-S(s), 0, 0]) }));
      const pulley: V3 = [0, 2.0, 0.78];
      const knot = add(mix(hands.l.at, hands.r.at, 0.5), mul(norm(sub(pulley, mix(hands.l.at, hands.r.at, 0.5))), 0.16));
      const legs = both((s): LimbSpec => ({ at: [S(s) * 0.12, 0.09, 0.05 - BODY.shin], pole: [0, -1, 0.3], fwd: [0, -1, -0.1], plant: false, flex: 0.5 }));
      return {
        pose: { root, lumbar, chest, neck: [0.2, 0, 0], hands, feet: legs },
        props: [...cableTower("ct", pulley, knot), { id: "rl", k: "cyl", a: knot, b: hands.l.at, rad: 0.011, m: "rope" }, { id: "rr", k: "cyl", a: knot, b: hands.r.at, rad: 0.011, m: "rope" }, { ...MAT, c: [0, 0.006, -0.1] }],
        u,
      };
    },
    { view: "side" },
  );
}

/** Ab-wheel rollout from the knees. */
export function abWheel(): Demo {
  return demo(
    (t) => {
      const u = rep(t, 0.45);
      const root: PoseSpec["root"] = { p: [0, lerp(0.5, 0.34, u), lerp(0.04, 0.3, u)], r: [lerp(0.55, 1.32, u), 0, 0] };
      const lumbar: V3 = [lerp(0.3, 0.05, u), 0, 0];
      const F = torsoFrame({ root, lumbar });
      const sm = shoulderMid(F);
      const dy = sm[1] - 0.09;
      const wz = sm[2] + Math.sqrt(Math.max(0.01, 0.6 * 0.6 - dy * dy));
      const wheel: V3 = [0, 0.09, wz];
      const hands = both((s): LimbSpec => ({ at: add(wheel, [S(s) * 0.12, 0, 0]), pole: [S(s) * 0.3, 0.3, -1], palm: [0, -0.5, 1], flex: 0.2 }));
      const legs = both((s): LimbSpec => ({ at: [S(s) * 0.12, 0.09, 0.05 - BODY.shin], pole: [0, -1, 0.3], fwd: [0, -1, -0.1], plant: false, flex: 0.5 }));
      return { pose: { root, lumbar, hands, feet: legs, neck: [-0.2, 0, 0] }, props: [{ id: "wheel", k: "wheel", c: wheel }, { ...MAT, c: [0, 0.006, 0.3] }], u };
    },
    { view: "side", period: 3.8 },
  );
}

/* ═══════════════════════════ CORE STABILITY ═══════════════════════════ */

export function plank(o: { kind?: "front" | "side" | "climber" } = {}): Demo {
  const kind = o.kind ?? "front";
  if (kind === "side") {
    return demo(
      (t) => {
        const u = 0.5 + 0.5 * Math.sin(t * Math.PI * 2);
        const tilt = 0.32 + 0.015 * u;
        const root: PoseSpec["root"] = { p: [0.05, 0.3 + 0.01 * u, 0], r: [0, 0, -(Math.PI / 2 - tilt)] };
        const F = torsoFrame({ root });
        const sh = F.chest(SHOULDER("l"));
        const hands = { l: { at: [sh[0] + 0.02, 0.05, sh[2] + 0.28] as V3, pole: [0, -1, -0.2] as V3, palm: [-1, 0, 0] as V3 }, r: { at: [-0.18, -0.2, 0.06] as V3, pole: [-1, 0, -0.3] as V3, palm: [1, 0, 0] as V3, space: "chest" as const } };
        const legs = both((s): LimbSpec => ({ at: [S(s) * 0.07, -LEG + 0.01, s === "l" ? 0.04 : -0.04], pole: [0, 0, 1], space: "root", plant: false, flex: 0.2 }));
        return { pose: { root, hands, feet: legs, neck: [0, 0, 0.25] }, props: [{ ...MAT, c: [-0.3, 0.006, 0], s: [1.9, 0.012, 0.72] }], u };
      },
      { view: "front", period: 4, start: 0.75, end: 0.25, note: "Isometric hold — the demo breathes while the position is held." },
    );
  }
  if (kind === "front") {
    return demo(
      (t) => {
        const u = 0.5 + 0.5 * Math.sin(t * Math.PI * 2);
        const pb = plankBody(0.34 + 0.006 * u, { handZ: 0.42, ankleY: 0.13 });
        const F = torsoFrame({ root: pb.root });
        const hands = both((s): LimbSpec => {
          const sh = F.chest(SHOULDER(s));
          return { at: [S(s) * 0.11, 0.045, sh[2] + 0.27], pole: [S(s) * 0.2, -1, -0.3], palm: [-S(s), 0, 0] };
        });
        const legs = both((s): LimbSpec => ({ at: [S(s) * 0.1, -LEG, 0.02], pole: [0, 0, -1], space: "root", flex: -0.35, plant: false }));
        return { pose: { root: pb.root, hands, feet: legs, neck: [-0.1, 0, 0] }, props: [{ ...MAT, c: [0, 0.006, -0.25] }], u };
      },
      { view: "side", period: 4, start: 0.75, end: 0.25, note: "Isometric hold — the demo breathes while the position is held." },
    );
  }
  // mountain climbers
  return demo(
    (t) => {
      const a = alt(t);
      const pb = plankBody(0.64, { handZ: 0.6, ankleY: 0.14 });
      const hands = both((s) => flatHand([S(s) * 0.24, 0.035, 0.6], [0, 0, 1], [S(s) * 0.5, 0.3, -0.6]));
      const legs = both((s): LimbSpec => {
        const k = s === a.side ? a.u : 0;
        return { at: mix([S(s) * 0.1, -LEG, 0.02], [S(s) * 0.1, -0.3, 0.3], k), pole: [0, 0.3, 1], space: "root", flex: -0.35, plant: false };
      });
      return { pose: { root: pb.root, hands, feet: legs, neck: [-0.15, 0, 0], lumbar: [0.15 * a.u, 0, 0] }, props: [{ ...MAT, c: [0, 0.006, -0.1] }], u: a.u };
    },
    { view: "side", period: 1.6, end: 0.26 },
  );
}

/** Dead bug: opposite arm and leg extend from tabletop. */
export function deadBug(): Demo {
  return demo(
    (t) => {
      const a = alt(t);
      const hands = both((s): LimbSpec => {
        const k = s !== a.side ? a.u : 0; // opposite arm to the working leg
        return { at: mix([S(s) * 0.16, 0.26, 0.62], [S(s) * 0.12, 0.86, 0.1], k), pole: [S(s), 0, 0], palm: [-S(s), 0, 0], space: "chest" };
      });
      const legs = both((s): LimbSpec => {
        const k = s === a.side ? a.u : 0;
        return { at: mix([S(s) * 0.1, -0.42, 0.43], [S(s) * 0.1, -LEG + 0.01, 0.12], k), pole: [0, 0, 1], space: "root", plant: false, flex: 0.25 };
      });
      return { pose: { root: supine(), neck: [0.1, 0, 0], hands, feet: legs }, props: [MAT], u: a.u };
    },
    { view: "three", period: 4.4, end: 0.26 },
  );
}

/** Russian twist holding a plate. */
export function russianTwist(): Demo {
  return demo(
    (t) => {
      const sw = Math.sin(t * Math.PI * 2);
      const root: PoseSpec["root"] = { p: [0, 0.15, 0], r: [-0.72, sw * 0.12, 0] };
      const lumbar: V3 = [0.12, sw * 0.32, 0];
      const chest: V3 = [0.1, sw * 0.38, 0];
      const F = torsoFrame({ root, lumbar, chest });
      const c = F.chest([0, 0.12, 0.38]);
      const hands = both((s): LimbSpec => ({ at: add(c, F.chestDir([S(s) * 0.1, 0, 0])), pole: F.chestDir([S(s), -0.5, -0.4]), palm: F.chestDir([-S(s), 0, 0]) }));
      const legs = both((s): LimbSpec => ({ at: [S(s) * 0.1, 0.2, 0.48], pole: [S(s) * 0.15, 1, 0.3], fwd: [0, 0.2, 1], plant: false, flex: 0.3 }));
      return { pose: { root, lumbar, chest, neck: [0, -sw * 0.2, 0], hands, feet: legs }, props: [{ id: "plate", k: "plate", c, d: F.chestDir([0, 0, 1]), rad: 0.17, w: 0.04 }, MAT], u: 0.5 + 0.5 * sw };
    },
    { view: "front", period: 3, start: 0.0, end: 0.25 },
  );
}

/** Bird dog from all fours. */
export function birdDog(): Demo {
  return demo(
    (t) => {
      const a = alt(t);
      const root = prone(0.52, -0.05, 0.12);
      const F = torsoFrame({ root });
      const reach = a.side === "l" ? "r" : "l"; // left leg + right arm
      const hands = both((s): LimbSpec => {
        const sh = F.chest(SHOULDER(s));
        const planted = flatHand([S(s) * 0.17, 0.035, sh[2] + 0.02], [0, 0, 1], [S(s) * 0.3, 0.3, -1]);
        if (s !== reach) return planted;
        const out: LimbSpec = { at: F.chest([S(s) * 0.15, 0.88, 0.05]), pole: [S(s), -0.2, 0], palm: [-S(s), 0, 0] };
        return a.u < 0.02 ? planted : { ...out, at: mix(planted.at, out.at, a.u), palm: norm(mix(planted.palm!, out.palm!, a.u)), flex: lerp(planted.flex!, 0, a.u) };
      });
      const legs = both((s): LimbSpec => {
        const kneeDown: LimbSpec = { at: [S(s) * 0.1, 0.09, root.p[2] - BODY.shin], pole: [0, -1, 0.3], fwd: [0, -1, -0.1], plant: false, flex: 0.5 };
        if (s !== a.side) return kneeDown;
        const ext: V3 = add(root.p, mul(norm([0, -0.05, -1]), LEG - 0.01));
        return { ...kneeDown, at: mix(kneeDown.at, [S(s) * 0.1, ext[1], ext[2]], a.u), pole: norm(mix([0, -1, 0.3], [0, -1, 0], a.u)) };
      });
      return { pose: { root, hands, feet: legs, neck: [-0.2, 0, 0] }, props: [MAT], u: a.u };
    },
    { view: "side", period: 4.4, end: 0.26 },
  );
}

/** Pallof press: anti-rotation press away from a side cable. */
export function pallof(): Demo {
  const root: PoseSpec["root"] = { p: [0, BODY.standY - 0.08, -0.02], r: [0.1, 0, 0] };
  const F = torsoFrame({ root });
  return demo(
    (t) => {
      const u = rep(t, 0.3, 0.08, 0.18);
      const c = F.chest(mix([0, 0.12, 0.13], [0, 0.14, 0.62], u));
      const hands = both((s): LimbSpec => ({ at: add(c, [S(s) * 0.035, 0, 0]), pole: [S(s), -1, -0.2], palm: [-S(s), 0, 0] }));
      const pulley: V3 = [0.85, c[1], 0.15];
      return { pose: { root, hands, feet: feet({ stance: 0.2, toe: 0.2, out: 0.3 }) }, props: [...cableTower("ct", pulley, c, { postX: 0.95 }), { id: "h", k: "cyl", a: add(c, [0, -0.06, 0]), b: add(c, [0, 0.06, 0]), rad: 0.016, m: "steel" }], u };
    },
    { view: "three" },
  );
}

/** High-to-low cable woodchopper. */
export function woodchop(): Demo {
  return demo(
    (t) => {
      const u = rep(t, 0.34, 0.08, 0.1);
      const root: PoseSpec["root"] = { p: [0, lerp(BODY.standY - 0.03, BODY.standY - 0.12, u), 0], r: [lerp(0.02, 0.18, u), lerp(-0.35, 0.3, u), 0] };
      const lumbar: V3 = [0, lerp(-0.2, 0.2, u), 0];
      const chest: V3 = [0, lerp(-0.25, 0.3, u), 0];
      const c = mix([-0.48, 1.72, 0.2], [0.38, 0.7, 0.42], ease(u));
      const hands = both((s): LimbSpec => ({ at: add(c, [S(s) * 0.03, s === "l" ? -0.03 : 0.03, 0]), pole: [S(s) * 0.4, -1, -0.5], palm: [-S(s), 0, 0] }));
      const legs = feet({ stance: 0.24, toe: 0.25 });
      legs.r.flex = 0;
      legs.l = { ...legs.l, flex: 0 };
      if (u > 0.3) legs.r = { ...legs.r, at: [-0.24, BODY.ankle + 0.03 * u, 0], flex: 0.35 * u, plant: true };
      return { pose: { root, lumbar, chest, hands, feet: legs }, props: [...cableTower("ct", [-0.85, 2.05, 0.1], c, { postX: -0.95 }), { id: "h", k: "cyl", a: add(c, [-0.06, 0, 0]), b: add(c, [0.06, 0, 0]), rad: 0.016, m: "steel" }], u };
    },
    { view: "front", period: 3 },
  );
}

/* ═══════════════════════════ FULL BODY ═══════════════════════════ */

const standPose = (arms: PoseSpec["hands"] = both((s): LimbSpec => ({ at: [S(s) * 0.205, -0.395, 0.02], pole: [S(s) * 0.25, 0, -1], palm: [-S(s), 0, 0.15], space: "chest" }))): PoseSpec => ({ root: standing(), hands: arms, feet: feet({ stance: 0.13 }) });

function squatHandsDown(): PoseSpec {
  const root: PoseSpec["root"] = { p: [0, 0.5, -0.1], r: [0.85, 0, 0] };
  return { root, lumbar: [0.2, 0, 0], neck: [-0.4, 0, 0], hands: both((s) => flatHand([S(s) * 0.22, 0.035, 0.36], [0, 0, 1], [S(s) * 0.6, 0.3, -0.6])), feet: feet({ stance: 0.15, toe: 0.3, out: 0.5 }) };
}

function highPlank(shoulderY = 0.64): PoseSpec {
  const pb = plankBody(shoulderY, { handZ: 0.36, ankleY: 0.14 });
  return {
    root: pb.root,
    neck: [-0.15, 0, 0],
    hands: both((s) => flatHand([S(s) * 0.22, 0.035, 0.36], [0, 0, 1], [S(s) * 0.6, 0.35, -0.6])),
    feet: both((s): LimbSpec => ({ at: [S(s) * 0.1, -LEG, 0.02], pole: [0, 0, -1], space: "root", flex: -0.35, plant: false })),
  };
}

function jumpPose(): PoseSpec {
  return {
    root: { p: [0, BODY.standY + 0.2, 0], r: [0.02, 0, 0] },
    hands: both((s): LimbSpec => ({ at: [S(s) * 0.22, 0.86, 0.1], pole: [S(s), 0, 0], palm: [0, 0, 1], space: "chest" })),
    feet: both((s): LimbSpec => ({ at: [S(s) * 0.11, -LEG + 0.01, 0.02], pole: [0, 0, 1], space: "root", plant: false, flex: 0.8 })),
  };
}

/** Run a keyframed sequence. `lift` raises the feet on segments where they jump. */
function sequence(keys: PoseSpec[], times: number[], lift: number[] = [], props?: (P: PoseSpec, i: number, k: number) => Prop[]) {
  const world = keys.map(W);
  return (t: number) => {
    const [i, k] = segment(times, t);
    const P = blendPose(world[i], world[i + 1], k);
    if (lift[i]) for (const s of ["l", "r"] as Side[]) P.feet[s].at = add(P.feet[s].at, [0, Math.sin(Math.PI * k) * lift[i], 0]);
    return { P, i, k, props: props ? props(P, i, k) : [] };
  };
}

export function burpee(): Demo {
  const keys = [standPose(), squatHandsDown(), highPlank(), highPlank(0.22), highPlank(), squatHandsDown(), jumpPose(), standPose(), standPose()];
  const times = [0, 0.1, 0.2, 0.32, 0.44, 0.54, 0.66, 0.8, 1];
  const run = sequence(keys, times, [0, 0.12, 0, 0, 0.12, 0, 0, 0]);
  return demo(
    (t) => {
      const r = run(t);
      return { pose: r.P, props: [{ ...MAT, c: [0, 0.006, -0.2] }], u: t > 0.2 && t < 0.44 ? 1 : 0.4 };
    },
    { view: "side", period: 5, start: 0.0, end: 0.32 },
  );
}

/** Barbell clean and press from the floor. */
export function cleanPress(): Demo {
  const barKey = (P: PoseSpec, where: "floor" | "hang" | "rack" | "over"): PoseSpec => {
    const F = torsoFrame(P);
    const sm = shoulderMid(F);
    let c: V3;
    let hands: PoseSpec["hands"];
    if (where === "floor" || where === "hang") {
      c = [0, sm[1] - 0.615, sm[2] + 0.03];
      hands = gripBar(c, 0.26, { pole: (s) => [S(s) * 0.2, 0, -1], palm: [0, 0, -1] });
    } else if (where === "rack") {
      c = F.chest([0, 0.262, 0.14]);
      hands = gripBar(c, 0.25, { d: F.chestDir([1, 0, 0]), pole: (s) => F.chestDir([S(s) * 0.25, -0.15, 1]), palm: F.chestDir([0, 1, 0.1]), flex: -1.0 });
    } else {
      c = F.chest([0, 0.88, 0.0]);
      hands = gripBar(c, 0.25, { pole: (s) => [S(s), -0.2, 0], palm: [0, 0, 1] });
    }
    return { ...P, hands };
  };
  const floor = barKey({ root: hingeRoot(1.15, 0.6, -0.38), neck: [-0.5, 0, 0], hands: standPose().hands, feet: feet({ stance: 0.14 }) }, "floor");
  const hang = barKey({ root: hingeRoot(0.05, BODY.standY + 0.02, 0), shrug: 1, hands: standPose().hands, feet: feet({ stance: 0.14 }) }, "hang");
  const catchP = barKey({ root: { p: [0, 0.78, -0.08], r: [0.2, 0, 0] }, hands: standPose().hands, feet: feet({ stance: 0.18, toe: 0.3, out: 0.4 }) }, "rack");
  const rackP = barKey({ root: standing(), hands: standPose().hands, feet: feet({ stance: 0.16 }) }, "rack");
  const over = barKey({ root: standing(), hands: standPose().hands, feet: feet({ stance: 0.16 }) }, "over");
  const keys = [floor, hang, catchP, rackP, over, over, rackP, hang, floor, floor];
  const times = [0, 0.14, 0.24, 0.34, 0.48, 0.56, 0.68, 0.8, 0.94, 1];
  const run = sequence(keys, times);
  return demo(
    (t) => {
      const { P } = run(t);
      const c = mix(P.hands.l.at, P.hands.r.at, 0.5);
      return { pose: P, props: [{ id: "bar", k: "bar", c, d: norm(sub(P.hands.l.at, P.hands.r.at)) }], u: t > 0.34 && t < 0.68 ? 1 : 0.5 };
    },
    { view: "three", period: 6, start: 0.0, end: 0.5 },
  );
}

/** Man maker: push-up, renegade rows, clean and thruster with dumbbells. */
export function manMaker(): Demo {
  const dbPlank = (sy = 0.66, rowSide?: Side, rowK = 0): PoseSpec => {
    const P = highPlank(sy);
    const hands = both((s) => {
      const h = { ...flatHand([S(s) * 0.2, 0.06, 0.36], [0, 0, 1], [S(s) * 0.6, 0.35, -0.6]), palm: [-S(s), 0, 0] as V3, flex: 0 };
      if (s === rowSide) h.at = add(h.at, [0, 0.3 * rowK, -0.12 * rowK]);
      return h;
    });
    return { ...P, hands };
  };
  const rackDb = (P: PoseSpec, over = false): PoseSpec => {
    const F = torsoFrame(P);
    return { ...P, hands: both((s): LimbSpec => ({ at: F.chest(over ? [S(s) * 0.14, 0.87, 0.02] : [S(s) * 0.24, 0.3, 0.12]), pole: F.chestDir(over ? [S(s), -0.2, 0] : [S(s) * 0.3, -1, 0.4]), palm: F.chestDir(over ? [-S(s), 0, 0] : [-S(s), 0, 0]) })) };
  };
  const stand = standPose();
  const squatLow = rackDb({ root: { p: [0, 0.54, -0.18], r: [0.32, 0, 0] }, hands: stand.hands, feet: feet({ stance: 0.19, toe: 0.32, out: 0.8 }) });
  const keys = [
    stand,
    { ...squatHandsDown(), hands: dbPlank().hands },
    dbPlank(),
    dbPlank(0.26),
    dbPlank(),
    dbPlank(0.66, "l", 1),
    dbPlank(),
    dbPlank(0.66, "r", 1),
    dbPlank(),
    { ...squatHandsDown(), hands: dbPlank().hands },
    squatLow,
    rackDb({ root: standing(), hands: stand.hands, feet: feet({ stance: 0.16 }) }, true),
    stand,
    stand,
  ];
  const times = [0, 0.07, 0.15, 0.23, 0.31, 0.38, 0.45, 0.52, 0.59, 0.67, 0.76, 0.86, 0.95, 1];
  const run = sequence(keys, times, [0, 0.12, 0, 0, 0, 0, 0, 0, 0.12, 0, 0, 0, 0]);
  return demo(
    (t) => {
      const { P } = run(t);
      return { pose: P, props: [{ id: "dbl", k: "db", c: P.hands.l.at, d: [0, 0, 1] }, { id: "dbr", k: "db", c: P.hands.r.at, d: [0, 0, 1] }, { ...MAT, c: [0, 0.006, -0.2] }], u: 0.6 };
    },
    { view: "three", period: 9, start: 0.0, end: 0.86 },
  );
}

/** Alternating battle-rope waves. */
export function battleRopes(): Demo {
  const anchor: V3 = [0, 0.25, 2.9];
  return demo(
    (t) => {
      const ph = t * Math.PI * 2 * 3;
      const root: PoseSpec["root"] = { p: [0, BODY.standY - 0.16, -0.08], r: [0.32, 0, 0] };
      const F = torsoFrame({ root });
      const hands = both((s): LimbSpec => {
        const y = Math.sin(ph + (s === "l" ? 0 : Math.PI)) * 0.17;
        return { at: F.chest([S(s) * 0.2, -0.2 + y, 0.42]), pole: [S(s) * 0.4, -1, -0.4], palm: [-S(s), 0, 0] };
      });
      const props: Prop[] = [{ id: "anc", k: "box", c: [0, 0.2, anchor[2] + 0.05], s: [0.3, 0.4, 0.2], m: "frame" }];
      for (const s of ["l", "r"] as Side[]) {
        const h = hands[s].at;
        const pts: V3[] = [];
        const n = 18;
        for (let i = 0; i <= n; i++) {
          const k = i / n;
          const base = mix(h, [S(s) * 0.12 * (1 - k), anchor[1], anchor[2]], k);
          const amp = 0.17 * (1 - k) * (1 - k * 0.3);
          pts.push([base[0], Math.max(0.02, base[1] - 0.18 * Math.sin(Math.PI * k) + amp * Math.sin(ph + (s === "l" ? 0 : Math.PI) - k * 9)), base[2]]);
        }
        props.push({ id: `rope${s}`, k: "tube", pts, rad: 0.019 });
      }
      return { pose: { root, hands, feet: feet({ stance: 0.24, toe: 0.3, out: 0.4 }), neck: [-0.3, 0, 0] }, props, u: 0.5 + 0.5 * Math.sin(ph) };
    },
    { view: "three", period: 2.4, start: 0.0, end: 0.08 },
  );
}

/* ═══════════════════════════ GRIP & TRAPS ═══════════════════════════ */

/** Wrist curls: seated with forearms on the thighs (supinated / pronated), or standing cable. */
export function wristCurl(o: { grip?: "sup" | "pron"; cable?: boolean } = {}): Demo {
  const pron = o.grip === "pron";
  const cable = !!o.cable;
  const root: PoseSpec["root"] = cable ? standing() : { p: [0, 0.56, 0], r: [0.55, 0, 0] };
  const F = torsoFrame({ root });
  return demo(
    (t) => {
      const u = rep(t, 0.36, 0.08, 0.1);
      const phi = lerp(-0.85, 0.95, u);
      const hands = both((s): LimbSpec => {
        const Wr: V3 = cable ? F.chest([S(s) * 0.17, -0.06, 0.32]) : [S(s) * 0.15, 0.6, 0.52];
        const f: V3 = cable ? [0, 0, 1] : norm([0, -0.12, 1]);
        const palm: V3 = pron ? [0, -1, 0] : [0, 1, 0];
        const fingers = norm(add(mul(f, Math.cos(phi)), mul(palm, Math.sin(phi))));
        const hp = norm(add(mul(palm, Math.cos(phi)), mul(f, -Math.sin(phi))));
        return { at: add(add(Wr, mul(fingers, BODY.grip)), mul(hp, 0.012)), pole: cable ? [S(s) * 0.2, 0, -1] : [S(s) * 0.3, 0.2, -1], palm, flex: phi };
      });
      const c = mix(hands.l.at, hands.r.at, 0.5);
      const props: Prop[] = cable ? [{ id: "bar", k: "bar", c, len: 0.5, plates: 0 }, ...cableTower("ct", [0, 0.12, 0.7], c)] : [{ id: "bar", k: "bar", c, len: 1.3, plates: 0.12 }, ...bench("bench", { z: 0.12, length: 1.0 })];
      return { pose: { root, hands, feet: cable ? feet({ stance: 0.13 }) : feet({ stance: 0.2, z: 0.46, toe: 0.2 }), neck: [cable ? 0.2 : -0.1, 0, 0] }, props, u };
    },
    { view: "side", period: 2.6 },
  );
}

/** Static grip holds: plate pinch or hand gripper. */
export function hold(o: { kind?: "pinch" | "gripper" } = {}): Demo {
  const pinch = o.kind !== "gripper";
  return demo(
    (t) => {
      const u = 0.5 + 0.5 * Math.sin(t * Math.PI * 2);
      const root = standing();
      const F = torsoFrame({ root });
      const hands = pinch
        ? both((s): LimbSpec => ({ at: F.chest([S(s) * 0.21, -0.39 + 0.004 * u, 0.02]), pole: [S(s) * 0.25, 0, -1], palm: [-S(s), 0, 0] }))
        : { l: { at: [0.205, -0.395, 0.02] as V3, pole: [0.25, 0, -1] as V3, palm: [-1, 0, 0.15] as V3, space: "chest" as const }, r: { at: F.chest([-0.14, 0.05, 0.36]), pole: [-0.3, -1, -0.2] as V3, palm: [1, 0, 0] as V3 } };
      const props: Prop[] = [];
      if (pinch) {
        for (const s of ["l", "r"] as Side[]) {
          const g = hands[s].at;
          props.push({ id: `p${s}a`, k: "plate", c: add(g, [S(s) * -0.005, -0.13, 0]), d: [1, 0, 0], rad: 0.16, w: 0.025 }, { id: `p${s}b`, k: "plate", c: add(g, [S(s) * 0.022, -0.13, 0]), d: [1, 0, 0], rad: 0.16, w: 0.025 });
        }
      } else {
        const g = hands.r.at;
        const sq = 0.012 * u;
        props.push({ id: "g1", k: "cyl", a: add(g, [0, 0.05, -0.02]), b: add(g, [0, -0.07, -0.02 + sq]), rad: 0.011, m: "accent" }, { id: "g2", k: "cyl", a: add(g, [0, 0.05, -0.02]), b: add(g, [0, -0.07, 0.03 - sq]), rad: 0.011, m: "accent" });
      }
      return { pose: { root, hands, feet: feet({ stance: 0.13 }) }, props, u };
    },
    {
      view: "three",
      period: 3,
      start: 0.75,
      end: 0.25,
      note: pinch ? "Isometric hold — the grip itself stays still while you hold for time." : "The 3D model's fingers aren't articulated, so the squeeze is shown by the gripper handles — keep the hand position as shown.",
    },
  );
}

/** Wrist roller held at arm's length. */
export function wristRoller(): Demo {
  const root = standing();
  const F = torsoFrame({ root });
  return demo(
    (t) => {
      const u = t < 0.72 ? t / 0.72 : 1 - (t - 0.72) / 0.28;
      const w = Math.sin(t * Math.PI * 2 * 5);
      const c = F.chest([0, 0.2, 0.58]);
      const hands = both((s): LimbSpec => ({ at: add(c, [S(s) * 0.1, 0, 0]), pole: [S(s) * 0.4, -1, 0], palm: [0, -1, 0], flex: (s === "l" ? 1 : -1) * w * 0.55 }));
      const plateY = lerp(0.3, 0.95, smooth(u));
      return {
        pose: { root, hands, feet: feet({ stance: 0.15 }), shrug: 0.1 },
        props: [{ id: "roll", k: "cyl", a: add(c, [-0.22, 0, 0]), b: add(c, [0.22, 0, 0]), rad: 0.017, m: "steel" }, { id: "rope", k: "line", a: c, b: [c[0], plateY + 0.12, c[2]] }, { id: "pl", k: "plate", c: [c[0], plateY, c[2]], d: [0, 0, 1], rad: 0.12, w: 0.03 }],
        u,
      };
    },
    { view: "three", period: 7, start: 0.0, end: 0.7 },
  );
}

/** Shrugs with a barbell, dumbbells, Smith machine, trap bar or cables. */
export function shrug(o: { implement?: "barbell" | "dumbbell" | "smith" | "trapbar" | "cable" } = {}): Demo {
  const impl = o.implement ?? "barbell";
  const root = standing();
  const F = torsoFrame({ root });
  return demo(
    (t) => {
      const u = rep(t, 0.3, 0.1, 0.12);
      const lift = u * 0.045;
      const props: Prop[] = [];
      let hands: PoseSpec["hands"];
      if (impl === "barbell" || impl === "smith") {
        const c = add(F.chest([0, -0.4, 0.12]), [0, lift, 0]);
        hands = gripBar(c, 0.25, { pole: (s) => [S(s) * 0.2, 0, -1], palm: [0, 0, -1] });
        props.push({ id: "bar", k: "bar", c });
        if (impl === "smith") props.push({ id: "r1", k: "box", c: [-0.75, 1.1, c[2]], s: [0.06, 2.2, 0.06], m: "steel" }, { id: "r2", k: "box", c: [0.75, 1.1, c[2]], s: [0.06, 2.2, 0.06], m: "steel" });
      } else {
        const x = impl === "trapbar" ? 0.29 : 0.22;
        hands = both((s): LimbSpec => ({ at: add(F.chest([S(s) * x, -0.395, 0.0]), [0, lift, 0]), pole: [S(s) * 0.25, 0, -1], palm: [-S(s), 0, 0] }));
        if (impl === "dumbbell") props.push({ id: "dbl", k: "db", c: hands.l.at, d: [0, 0, 1], size: 1.15 }, { id: "dbr", k: "db", c: hands.r.at, d: [0, 0, 1], size: 1.15 });
        else if (impl === "trapbar") {
          const y = hands.l.at[1];
          const pts: [V3, V3][] = [
            [[-0.29, y, -0.3], [-0.29, y, 0.3]],
            [[0.29, y, -0.3], [0.29, y, 0.3]],
            [[-0.29, y, 0.3], [0, y, 0.42]],
            [[0.29, y, 0.3], [0, y, 0.42]],
            [[-0.29, y, -0.3], [0, y, -0.42]],
            [[0.29, y, -0.3], [0, y, -0.42]],
          ];
          pts.forEach(([a, b], i) => props.push({ id: `tb${i}`, k: "cyl", a, b, rad: 0.016, m: "steel" }));
          for (const s of [-1, 1]) props.push({ id: `sl${s}`, k: "cyl", a: [s * 0.42, y, 0], b: [s * 0.72, y, 0], rad: 0.025, m: "steel" }, { id: `pl${s}`, k: "plate", c: [s * 0.55, y, 0], d: [1, 0, 0], rad: 0.225, w: 0.06 });
        } else {
          for (const s of ["l", "r"] as Side[]) props.push(...cableTower(`ct${s}`, [S(s) * 0.6, 0.12, 0.0], hands[s].at, { postX: S(s) * 0.7 }));
        }
      }
      return { pose: { root, hands, feet: feet({ stance: 0.13 }), shrug: u, neck: [0.05, 0, 0] }, props, u };
    },
    { view: impl === "trapbar" ? "three" : "front", period: 2.8 },
  );
}

void [prone, sub, lerp];
