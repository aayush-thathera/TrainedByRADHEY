/** Lower-body movement patterns: squats, hinges, lunges, machines, glute work, calf raises. */

import { BODY, torsoFrame, type LimbSpec, type PoseSpec, type Side, type V3 } from "../rig";
import type { Prop } from "../props";
import {
  DEG, LEG, S, SHOULDER, add, alt, ballFoot, flatHand, bench, both, cableTower, demo, ease, feet, gripBar, hangArms, hingeRoot, lerp, mix, mul, norm, prone, rack, rep, rotX, smooth, standing, sub, supine, type Demo,
} from "../kit";

const shoulderMid = (F: ReturnType<typeof torsoFrame>) => F.chest([0, BODY.shoulder[1], BODY.shoulder[2]]);
const hipsHands = both((s): LimbSpec => ({ at: [S(s) * 0.2, -0.2, 0.02], pole: [S(s), 0, -0.5], palm: [-S(s), 0, 0], space: "chest" }));

/* ═══════════════════════════ SQUATS ═══════════════════════════ */

export function squat(o: { load?: "back" | "front" | "goblet" | "sumo" | "none"; depth?: number } = {}): Demo {
  const load = o.load ?? "back";
  const sumo = load === "sumo";
  const depth = o.depth ?? 1;
  return demo(
    (t) => {
      const u = rep(t, 0.45) * depth;
      const lean = load === "back" ? 0.62 : load === "front" ? 0.3 : 0.4;
      const root: PoseSpec["root"] = { p: [0, lerp(BODY.standY, sumo ? 0.58 : 0.52, u), lerp(0, sumo ? -0.1 : -0.2, u)], r: [lerp(0.04, lean, u), 0, 0] };
      const base = { root, lumbar: [lerp(0, 0.06, u), 0, 0] as V3, chest: [lerp(0, -0.08, u), 0, 0] as V3 };
      const F = torsoFrame(base);
      const props: Prop[] = [];
      let hands: PoseSpec["hands"];
      if (load === "back") {
        const c = F.chest([0, 0.275, -0.1]);
        hands = gripBar(c, 0.34, { d: F.chestDir([1, 0, 0]), pole: (s) => F.chestDir([S(s) * 0.3, -1, -0.6]), palm: F.chestDir([0, 0.2, 1]) });
        props.push({ id: "bar", k: "bar", c, d: F.chestDir([1, 0, 0]) });
      } else if (load === "front") {
        const c = F.chest([0, 0.262, 0.14]);
        hands = gripBar(c, 0.24, { d: F.chestDir([1, 0, 0]), pole: (s) => F.chestDir([S(s) * 0.25, -0.15, 1]), palm: F.chestDir([0, 1, 0.1]), flex: -1.0 });
        props.push({ id: "bar", k: "bar", c, d: F.chestDir([1, 0, 0]) });
      } else if (load === "goblet") {
        const c = F.chest([0, 0.15, 0.22]);
        hands = both((s) => ({ at: F.chest([S(s) * 0.07, 0.17, 0.21]), pole: F.chestDir([S(s) * 0.3, -1, 0]), palm: F.chestDir([-S(s), 0, 0]) }));
        props.push({ id: "db", k: "db", c, d: F.chestDir([0, 1, 0]), size: 1.3 });
      } else if (sumo) {
        const sm = shoulderMid(F);
        const c: V3 = [0, sm[1] - 0.6, sm[2] + 0.04];
        hands = both((s) => ({ at: add(c, [S(s) * 0.035, 0, 0]), pole: [S(s) * 0.4, 0, -1], palm: [-S(s), 0, 0] }));
        props.push({ id: "db", k: "db", c: add(c, [0, -0.07, 0]), d: [0, 1, 0], size: 1.35 });
      } else hands = both((s) => ({ at: F.chest([S(s) * 0.16, 0.2, 0.58]), pole: [S(s), -1, 0], palm: [0, -1, 0] }));
      return { pose: { ...base, neck: [lerp(0, -0.45, u), 0, 0], hands, feet: feet({ stance: sumo ? 0.32 : 0.19, toe: sumo ? 0.62 : 0.32, out: u }) }, props, u };
    },
    { view: "three", period: 3.6 },
  );
}

/** Thruster: front squat that drives straight into an overhead press. */
export function thruster(): Demo {
  return demo(
    (t) => {
      const d = t < 0.34 ? ease(t / 0.34) : t < 0.52 ? 1 - ease((t - 0.34) / 0.18) : 0;
      const p = t < 0.4 ? 0 : t < 0.58 ? ease((t - 0.4) / 0.18) : t < 0.72 ? 1 : t < 0.9 ? 1 - ease((t - 0.72) / 0.18) : 0;
      const root: PoseSpec["root"] = { p: [0, lerp(BODY.standY, 0.53, d), lerp(0, -0.18, d)], r: [lerp(0.04, 0.32, d), 0, 0] };
      const base = { root, chest: [lerp(0, -0.06, d), 0, 0] as V3 };
      const F = torsoFrame(base);
      const c = F.chest(mix([0, 0.262, 0.14], [0, 0.88, 0.0], p));
      const hands = gripBar(c, 0.25, { d: F.chestDir([1, 0, 0]), pole: (s) => F.chestDir(norm(mix([S(s) * 0.25, -0.15, 1], [S(s), -0.2, 0], p))), palm: F.chestDir(norm(mix([0, 1, 0.1], [0, 0, 1], p))), flex: lerp(-1, 0, p) });
      return { pose: { ...base, hands, feet: feet({ stance: 0.19, toe: 0.32, out: d }), neck: [lerp(0, -0.35, d), 0, 0] }, props: [{ id: "bar", k: "bar", c, d: F.chestDir([1, 0, 0]) }], u: Math.max(d, p) };
    },
    { view: "three", period: 3.6, start: 0.02, end: 0.64 },
  );
}

/** Hack squat machine: back against a sliding pad, feet on an inclined platform. */
export function hackSquat(): Demo {
  const ank = (s: Side): V3 => [S(s) * 0.17, 0.2, 0.34];
  return demo(
    (t) => {
      const u = rep(t, 0.45);
      const hip = mix([0, 0.96, 0.06], [0, 0.6, -0.04], u);
      const root: PoseSpec["root"] = { p: hip, r: [-0.42, 0, 0] };
      const F = torsoFrame({ root });
      const hands = both((s): LimbSpec => ({ at: F.chest([S(s) * 0.24, 0.3, 0.12]), pole: [S(s), -1, 0], palm: F.chestDir([0, -1, 0.3]) }));
      const padC = F.root([0, 0.33, -0.15]);
      const props: Prop[] = [
        { id: "pad", k: "box", c: padC, s: [0.42, 0.85, 0.08], r: [-0.42, 0, 0], m: "pad" },
        { id: "spl", k: "box", c: F.chest([0.16, 0.3, 0.0]), s: [0.09, 0.07, 0.22], r: [-0.42, 0, 0], m: "pad" },
        { id: "spr", k: "box", c: F.chest([-0.16, 0.3, 0.0]), s: [0.09, 0.07, 0.22], r: [-0.42, 0, 0], m: "pad" },
        { id: "rail1", k: "cyl", a: [0.32, 0.1, 0.05], b: [0.32, 1.85, -0.68], rad: 0.03, m: "steel" },
        { id: "rail2", k: "cyl", a: [-0.32, 0.1, 0.05], b: [-0.32, 1.85, -0.68], rad: 0.03, m: "steel" },
        { id: "plat", k: "box", c: [0, 0.1, 0.42], s: [0.7, 0.04, 0.5], r: [-0.32, 0, 0], m: "frame" },
        { id: "base", k: "box", c: [0, 0.03, -0.2], s: [0.9, 0.06, 1.4], m: "frame" },
      ];
      return { pose: { root, hands, feet: both((s): LimbSpec => ({ at: ank(s), pole: [S(s) * 0.3, 0.2, 1], fwd: [S(s) * 0.15, 0, 1], up: [0, 0.95, -0.3], plant: false })) }, props, u };
    },
    { view: "side" },
  );
}

/** Sissy squat holding a support. */
export function sissySquat(): Demo {
  return demo(
    (t) => {
      const u = rep(t, 0.45);
      const root: PoseSpec["root"] = { p: mix([0, BODY.standY, 0], [0, 0.6, 0.02], u), r: [lerp(0, -0.82, u), 0, 0] };
      const F = torsoFrame({ root });
      const hands = { l: { at: [0.46, 1.05, 0.12] as V3, pole: [0.5, -1, -0.3] as V3, palm: [-1, 0, 0] as V3 }, r: { at: F.chest([-0.12, 0.15, 0.55]), pole: [-0.5, -1, 0] as V3, palm: [0, -1, 0] as V3 } };
      const a = lerp(0, 0.85, u);
      const legs = both((s): LimbSpec => ({ at: ballFoot([S(s) * 0.11, 0, 0.12], a), pole: [S(s) * 0.15, 0.1, 1], fwd: [0, 0, 1], plant: true, flex: a }));
      const props: Prop[] = [
        { id: "post", k: "box", c: [0.52, 0.65, 0.12], s: [0.06, 1.3, 0.06], m: "frame" },
        { id: "pb", k: "box", c: [0.52, 0.03, 0.12], s: [0.3, 0.06, 0.3], m: "frame" },
      ];
      return { pose: { root, hands, feet: legs, neck: [lerp(0, 0.4, u), 0, 0] }, props, u };
    },
    { view: "side" },
  );
}

/* ═══════════════════════════ HINGES ═══════════════════════════ */

type HingeMode = "deadlift" | "rdl" | "stiff" | "rack" | "goodMorning" | "singleLeg" | "pullThrough";

const HINGE: Record<HingeMode, { a: [number, number, number]; b: [number, number, number]; firstUp: boolean }> = {
  // [pelvis pitch, hip height, hip z]
  deadlift: { a: [1.15, 0.6, -0.38], b: [0.02, BODY.standY, -0.01], firstUp: true },
  rdl: { a: [0.03, BODY.standY - 0.02, -0.01], b: [1.2, 0.82, -0.385], firstUp: false },
  stiff: { a: [0.03, BODY.standY - 0.01, -0.01], b: [1.32, 0.84, -0.36], firstUp: false },
  rack: { a: [0.75, 0.715, -0.26], b: [0.02, BODY.standY, -0.01], firstUp: true },
  goodMorning: { a: [0.02, BODY.standY - 0.02, 0], b: [1.2, 0.84, -0.3], firstUp: false },
  singleLeg: { a: [0.05, BODY.standY - 0.03, 0], b: [1.36, 0.85, -0.22], firstUp: false },
  pullThrough: { a: [1.1, 0.72, -0.3], b: [0.0, BODY.standY - 0.01, 0.02], firstUp: true },
};

export function hinge(o: { mode?: HingeMode } = {}): Demo {
  const mode = o.mode ?? "deadlift";
  const H = HINGE[mode];
  return demo(
    (t) => {
      const u = rep(t, mode === "deadlift" || mode === "rack" ? 0.36 : 0.42, 0.08, 0.07);
      const a = mix(H.a as V3, H.b as V3, u);
      const root = hingeRoot(a[0], a[1], a[2]);
      const F = torsoFrame({ root });
      const sm = shoulderMid(F);
      const props: Prop[] = [];
      let hands: PoseSpec["hands"];
      let legs = feet({ stance: mode === "singleLeg" ? 0.1 : 0.14, toe: 0.15 });
      if (mode === "goodMorning") {
        const c = F.chest([0, 0.275, -0.1]);
        hands = gripBar(c, 0.34, { d: F.chestDir([1, 0, 0]), pole: (s) => F.chestDir([S(s) * 0.3, -1, -0.6]), palm: F.chestDir([0, 0.2, 1]) });
        props.push({ id: "bar", k: "bar", c, d: F.chestDir([1, 0, 0]) });
      } else if (mode === "pullThrough") {
        const low: V3 = [0, sm[1] - 0.58, sm[2] - 0.2];
        const high = F.root([0, -0.06, 0.2]);
        const c = mix(low, high, u);
        hands = both((s): LimbSpec => ({ at: add(c, [S(s) * 0.05, 0, 0]), pole: [S(s) * 0.4, 0, -1], palm: [-S(s), 0, 0] }));
        const pulley: V3 = [0, 0.16, -1.05];
        const knot = add(c, mul(norm(sub(pulley, c)), 0.18));
        props.push(...cableTower("ct", pulley, knot), { id: "rl", k: "cyl", a: knot, b: hands.l.at, rad: 0.011, m: "rope" }, { id: "rr", k: "cyl", a: knot, b: hands.r.at, rad: 0.011, m: "rope" });
        legs = feet({ stance: 0.24, toe: 0.3 });
      } else {
        const c: V3 = [0, sm[1] - 0.615, sm[2] + 0.03];
        if (mode === "singleLeg") {
          hands = both((s): LimbSpec => ({ at: add(c, [S(s) * 0.17, 0, 0]), pole: [S(s) * 0.3, 0, -1], palm: [-S(s), 0, 0] }));
          props.push({ id: "db", k: "db", c: hands.r.at, d: [0, 0, 1] });
          legs = {
            l: { at: [0.1, BODY.ankle, 0], pole: [0.15, 0, 1], fwd: [0.1, 0, 1] },
            r: { at: [-0.1, -LEG + 0.01, -0.02], pole: [0, 0, 1], space: "root", flex: 0.2, plant: false },
          };
        } else {
          hands = gripBar(c, mode === "rack" || mode === "deadlift" ? 0.25 : 0.24, { pole: (s) => [S(s) * 0.2, 0, -1], palm: [0, 0, -1] });
          props.push({ id: "bar", k: "bar", c });
          if (mode === "rack") {
            props.push(...rack("rk", { z: 0.1, y: 1.4, x: 0.62 }));
            for (const s of [-1, 1]) props.push({ id: `pin${s}`, k: "cyl", a: [s * 0.62, 0.48, -0.35], b: [s * 0.62, 0.48, 0.45], rad: 0.018, m: "steel" });
          }
        }
      }
      return { pose: { root, hands, feet: legs, neck: [lerp(H.a[0], H.b[0], u) * -0.45, 0, 0], shrug: mode === "deadlift" || mode === "rack" ? lerp(0.25, 0, u) : 0 }, props, u };
    },
    { view: mode === "singleLeg" ? "three" : "side", period: 3.6 },
  );
}

/** Kettlebell swing (hip hinge driven). */
export function kbSwing(): Demo {
  return demo(
    (t) => {
      // u: 0 = bell back between the legs, 1 = bell at chest height
      const u = t < 0.45 ? ease(t / 0.45) : t < 0.55 ? 1 : 1 - ease((t - 0.55) / 0.45);
      const root = hingeRoot(lerp(1.0, -0.04, u), lerp(0.74, BODY.standY, u), lerp(-0.3, 0.0, u));
      const F = torsoFrame({ root });
      const sm = shoulderMid(F);
      const ang = lerp(-0.55, 1.52, ease(u));
      const dir: V3 = [0, -Math.cos(ang), Math.sin(ang)];
      const c = add(sm, mul(dir, 0.6));
      const hands = both((s): LimbSpec => ({ at: add(c, [S(s) * 0.04, 0, 0]), pole: [S(s) * 0.3, 0, -1], palm: [-S(s) * 0.6, 0, -0.8] }));
      return { pose: { root, hands, feet: feet({ stance: 0.22, toe: 0.3 }), neck: [lerp(-0.5, 0, u), 0, 0] }, props: [{ id: "kb", k: "kb", c, up: mul(dir, -1) }], u };
    },
    { view: "side", period: 2.4, start: 0.02, end: 0.5 },
  );
}

/** 45° back extension (hyperextension). */
export function hyper(): Demo {
  return demo(
    (t) => {
      const u = rep(t, 0.42);
      const pitch = lerp(Math.PI / 4, Math.PI / 4 + 1.25, u);
      const root: PoseSpec["root"] = { p: [0, 0.86, 0], r: [pitch, 0, 0] };
      const ankles = both((s): LimbSpec => ({ at: [S(s) * 0.1, 0.86 - 0.594, -0.594], pole: [0, -0.7, 0.7], fwd: [0, -1, -0.2], plant: false }));
      const hands = both((s): LimbSpec => ({ at: [S(s) * 0.07, 0.17, 0.13], pole: [S(s), -0.3, 0], palm: [0, 0, -1], space: "chest" }));
      const props: Prop[] = [
        { id: "pad", k: "box", c: [0, 0.78, 0.07], s: [0.36, 0.08, 0.34], r: [-Math.PI / 4, 0, 0], m: "pad" },
        { id: "fp", k: "box", c: [0, 0.2, -0.66], s: [0.4, 0.04, 0.3], r: [-Math.PI / 4, 0, 0], m: "frame" },
        { id: "roll", k: "cyl", a: [-0.16, 0.31, -0.5], b: [0.16, 0.31, -0.5], rad: 0.045, m: "pad" },
        { id: "rail", k: "cyl", a: [0, 0.05, -0.8], b: [0, 0.72, 0.0], rad: 0.035, m: "frame" },
        { id: "base", k: "box", c: [0, 0.03, -0.3], s: [0.6, 0.06, 1.1], m: "frame" },
      ];
      return { pose: { root, hands, feet: ankles, neck: [lerp(-0.3, 0.2, u), 0, 0] }, props, u };
    },
    { view: "side", start: 0.02, end: 0.52 },
  );
}

/* ═══════════════════════════ MACHINES ═══════════════════════════ */

const seatedRoot = (y = 0.58): PoseSpec["root"] => ({ p: [0, y, 0], r: [-0.05, 0, 0] });

export function legExtension(): Demo {
  return demo(
    (t) => {
      const u = rep(t, 0.38);
      const phi = lerp(0.12, 1.45, u);
      const root = seatedRoot();
      const legs = both((s): LimbSpec => {
        const knee: V3 = [S(s) * 0.1, 0.56, 0.43];
        const sd: V3 = [0, -Math.cos(phi), Math.sin(phi)];
        return { at: add(knee, mul(sd, BODY.shin)), pole: [0, 0.2, 1], fwd: [0, Math.sin(phi), Math.cos(phi)], plant: false, flex: -0.1 };
      });
      const sd: V3 = [0, -Math.cos(phi), Math.sin(phi)];
      const front: V3 = [0, Math.sin(phi), Math.cos(phi)];
      const padC = add(add([0, 0.56, 0.43], mul(sd, 0.36)), mul(front, 0.065));
      const props: Prop[] = [
        { id: "seat", k: "box", c: [0, 0.46, 0.16], s: [0.42, 0.08, 0.52], m: "pad" },
        { id: "back", k: "box", c: [0, 0.88, -0.17], s: [0.42, 0.7, 0.08], r: [-0.1, 0, 0], m: "pad" },
        { id: "roll", k: "cyl", a: add(padC, [-0.18, 0, 0]), b: add(padC, [0.18, 0, 0]), rad: 0.05, m: "pad" },
        { id: "arm", k: "cyl", a: [0.3, 0.56, 0.43], b: add(padC, [0.24, 0, 0]), rad: 0.025, m: "frame" },
        { id: "piv", k: "cyl", a: [0.26, 0.56, 0.43], b: [0.36, 0.56, 0.43], rad: 0.045, m: "accent" },
        { id: "post", k: "box", c: [0, 0.21, 0.1], s: [0.08, 0.42, 0.08], m: "frame" },
        { id: "base", k: "box", c: [0, 0.03, 0.1], s: [0.7, 0.06, 1.1], m: "frame" },
      ];
      const hands = both((s): LimbSpec => ({ at: [S(s) * 0.3, 0.52, 0.0], pole: [S(s), 0, -0.5], palm: [-S(s), 0, 0] }));
      return { pose: { root, hands, feet: legs }, props, u };
    },
    { view: "side", period: 3.2 },
  );
}

export function legCurl(o: { kind?: "lying" | "seated" } = {}): Demo {
  if (o.kind === "seated") {
    return demo(
      (t) => {
        const u = rep(t, 0.38);
        const phi = lerp(0.18, 2.05, u);
        const root = seatedRoot(0.6);
        const sd: V3 = [0, -Math.sin(phi), Math.cos(phi)];
        const back: V3 = [0, -Math.cos(phi), -Math.sin(phi)];
        const knee: V3 = [0, 0.58, 0.44];
        const legs = both((s): LimbSpec => ({ at: add([S(s) * 0.1, knee[1], knee[2]], mul(sd, BODY.shin)), pole: [0, 0.3, 1], plant: false, flex: 0.1 }));
        const padC = add(add(knee, mul(sd, 0.36)), mul(back, 0.07));
        const props: Prop[] = [
          { id: "seat", k: "box", c: [0, 0.47, 0.16], s: [0.42, 0.08, 0.52], m: "pad" },
          { id: "back", k: "box", c: [0, 0.9, -0.17], s: [0.42, 0.7, 0.08], r: [-0.1, 0, 0], m: "pad" },
          { id: "tp", k: "cyl", a: [-0.2, 0.72, 0.3], b: [0.2, 0.72, 0.3], rad: 0.05, m: "pad" },
          { id: "roll", k: "cyl", a: add(padC, [-0.18, 0, 0]), b: add(padC, [0.18, 0, 0]), rad: 0.05, m: "pad" },
          { id: "arm", k: "cyl", a: [0.3, knee[1], knee[2]], b: add(padC, [0.24, 0, 0]), rad: 0.025, m: "frame" },
          { id: "post", k: "box", c: [0, 0.22, 0.1], s: [0.08, 0.44, 0.08], m: "frame" },
          { id: "base", k: "box", c: [0, 0.03, 0.15], s: [0.7, 0.06, 1.2], m: "frame" },
        ];
        const hands = both((s): LimbSpec => ({ at: [S(s) * 0.3, 0.55, 0.0], pole: [S(s), 0, -0.5], palm: [-S(s), 0, 0] }));
        return { pose: { root, hands, feet: legs }, props, u };
      },
      { view: "side", period: 3.2 },
    );
  }
  return demo(
    (t) => {
      const u = rep(t, 0.38);
      const th = lerp(0.12, 1.9, u);
      const root = prone(0.64, 0.2);
      const sd: V3 = [0, Math.sin(th), -Math.cos(th)];
      const back: V3 = [0, Math.cos(th), Math.sin(th)];
      const knee: V3 = [0, 0.6, 0.2 - BODY.thigh];
      const legs = both((s): LimbSpec => ({ at: add([S(s) * 0.1, knee[1], knee[2]], mul(sd, BODY.shin)), pole: [0, -1, 0], plant: false, flex: 0.15 }));
      const padC = add(add(knee, mul(sd, 0.37)), mul(back, 0.065));
      const props: Prop[] = [
        { id: "pad", k: "box", c: [0, 0.5, 0.25], s: [0.4, 0.08, 1.1], m: "pad" },
        { id: "roll", k: "cyl", a: add(padC, [-0.18, 0, 0]), b: add(padC, [0.18, 0, 0]), rad: 0.05, m: "pad" },
        { id: "arm", k: "cyl", a: [0.3, knee[1] - 0.04, knee[2]], b: add(padC, [0.24, 0, 0]), rad: 0.025, m: "frame" },
        { id: "l1", k: "box", c: [0, 0.24, 0.65], s: [0.08, 0.48, 0.08], m: "frame" },
        { id: "l2", k: "box", c: [0, 0.24, -0.2], s: [0.08, 0.48, 0.08], m: "frame" },
        { id: "base", k: "box", c: [0, 0.03, 0.2], s: [0.6, 0.06, 1.5], m: "frame" },
      ];
      for (const s of [-1, 1]) props.push({ id: `hd${s}`, k: "cyl", a: [s * 0.2, 0.42, 0.62], b: [s * 0.2, 0.42, 0.74], rad: 0.016, m: "steel" });
      const hands = both((s): LimbSpec => ({ at: [S(s) * 0.2, 0.42, 0.68], pole: [S(s), 0.3, -0.3], palm: [-S(s), 0, 0] }));
      return { pose: { root, hands, feet: legs, neck: [-0.4, 0, 0] }, props, u };
    },
    { view: "side", period: 3.2 },
  );
}

/** Leg press (45° sled) — also used for calf raises on the sled. */
export function legPress(o: { calf?: boolean } = {}): Demo {
  const d = norm([0, 0.66, 0.75]);
  const root: PoseSpec["root"] = { p: [0, 0.48, 0], r: [-0.95, 0, 0] };
  return demo(
    (t) => {
      const u = rep(t, o.calf ? 0.36 : 0.45);
      const k = o.calf ? 0.83 : lerp(0.84, 0.46, u);
      const hip: V3 = [0, 0.48, 0];
      const a = o.calf ? lerp(-0.25, 0.55, u) : 0;
      const plat = add(hip, mul(d, k + 0.09 + (o.calf ? 0.12 * Math.sin(a) : 0)));
      const legs = both((s): LimbSpec => ({ at: add(add(hip, mul(d, k)), [S(s) * 0.15, 0, 0]), pole: [S(s) * 0.4, 0.6, 0], up: mul(d, -1), fwd: [0, 0.75, -0.66], plant: false, flex: a }));
      const props: Prop[] = [
        { id: "sled", k: "box", c: plat, s: [0.75, 0.62, 0.05], r: [-Math.atan2(d[1], d[2]), 0, 0], m: "frame" },
        { id: "seat", k: "box", c: [0, 0.37, -0.05], s: [0.46, 0.08, 0.45], r: [0.2, 0, 0], m: "pad" },
        { id: "back", k: "box", c: [0, 0.68, -0.42], s: [0.46, 0.75, 0.08], r: [-0.95, 0, 0], m: "pad" },
        { id: "rl", k: "cyl", a: add([0.42, 0.48, 0], mul(d, 0.45)), b: add([0.42, 0.48, 0], mul(d, 1.45)), rad: 0.03, m: "steel" },
        { id: "rr", k: "cyl", a: add([-0.42, 0.48, 0], mul(d, 0.45)), b: add([-0.42, 0.48, 0], mul(d, 1.45)), rad: 0.03, m: "steel" },
        { id: "rb", k: "cyl", a: [0, 0.06, 1.3], b: add([0, 0.48, 0], mul(d, 1.4)), rad: 0.035, m: "frame" },
        { id: "base", k: "box", c: [0, 0.03, 0.4], s: [1.0, 0.06, 2.0], m: "frame" },
      ];
      const hands = both((s): LimbSpec => ({ at: [S(s) * 0.32, 0.45, 0.02], pole: [S(s), 0, -0.4], palm: [-S(s), 0, 0] }));
      return { pose: { root, hands, feet: legs, neck: [0.3, 0, 0] }, props, u };
    },
    { view: "side", period: o.calf ? 2.8 : 3.6 },
  );
}

/* ═══════════════════════════ LUNGES ═══════════════════════════ */

export function lunge(o: { kind?: "walking" | "reverse" | "bulgarian" } = {}): Demo {
  const kind = o.kind ?? "walking";
  if (kind === "bulgarian") {
    return demo(
      (t) => {
        const u = rep(t, 0.45);
        const root: PoseSpec["root"] = { p: [0.01, lerp(0.86, 0.55, u), lerp(-0.04, -0.12, u)], r: [lerp(0.08, 0.22, u), 0, 0] };
        const legs = {
          l: { at: [0.12, BODY.ankle, 0.3] as V3, pole: [0.1, 0, 1] as V3, fwd: [0.05, 0, 1] as V3 },
          r: { at: [-0.11, 0.54, -0.62] as V3, pole: [0, -1, 0.3] as V3, fwd: [0, -0.5, -1] as V3, up: [0, 1, -0.2] as V3, plant: false, flex: 0.9 },
        };
        const F = torsoFrame({ root });
        const sm = shoulderMid(F);
        const hands = both((s): LimbSpec => ({ at: [S(s) * 0.21, sm[1] - 0.62, sm[2] + 0.02], pole: [S(s) * 0.3, 0, -1], palm: [-S(s), 0, 0] }));
        const props: Prop[] = [...bench("bench", { z: -0.75, length: 0.55 }), { id: "dbl", k: "db", c: hands.l.at, d: [0, 0, 1] }, { id: "dbr", k: "db", c: hands.r.at, d: [0, 0, 1] }];
        return { pose: { root, hands, feet: legs }, props, u };
      },
      { view: "side", period: 3.6 },
    );
  }
  return demo(
    (t) => {
      const walking = kind === "walking";
      const a = walking ? alt(t) : { side: "l" as Side, u: rep(t, 0.45) };
      const u = a.u;
      const lead = a.side;
      const back: Side = lead === "l" ? "r" : "l";
      const step = smooth(Math.min(1, u * 1.7));
      const drop = smooth((u - 0.25) / 0.75);
      const leadZ = walking ? lerp(0, 0.62, step) : 0;
      const backZ = walking ? 0 : lerp(0, -0.62, step);
      const lift = Math.sin(Math.PI * Math.min(1, u * 1.7)) * 0.07 * (u < 0.6 ? 1 : 0);
      const root: PoseSpec["root"] = { p: [0, lerp(BODY.standY, 0.56, drop), walking ? lerp(0, 0.24, step) : lerp(0, -0.22, step)], r: [0.06, 0, 0] };
      const heel = drop * 0.85;
      const legs: PoseSpec["feet"] = {
        [lead]: { at: [S(lead) * 0.11, BODY.ankle + (walking ? lift : 0), leadZ], pole: [S(lead) * 0.1, 0, 1], fwd: [0, 0, 1] },
        [back]: walking
          ? { at: ballFoot([S(back) * 0.11, 0, backZ + 0.13], heel), pole: [S(back) * 0.05, -0.3, 1], fwd: [0, 0, 1], plant: true, flex: heel }
          : { at: ballFoot([S(back) * 0.11, 0, backZ + 0.13], heel), pole: [S(back) * 0.05, -0.3, 1], fwd: [0, 0, 1], plant: true, flex: heel + (1 - step) * 0 },
      } as PoseSpec["feet"];
      if (!walking) (legs[back] as LimbSpec).at[1] += Math.sin(Math.PI * Math.min(1, u * 1.7)) * 0.06 * (u < 0.6 ? 1 : 0);
      return { pose: { root, hands: hipsHands, feet: legs }, props: [], u };
    },
    { view: "side", period: kind === "walking" ? 5.2 : 3.4, end: kind === "walking" ? 0.26 : undefined },
  );
}

/** Step-ups onto a box. */
export function stepUp(): Demo {
  const boxH = 0.45;
  return demo(
    (t) => {
      const u = rep(t, 0.42);
      const rUp = smooth((u - 0.55) / 0.45);
      const root: PoseSpec["root"] = { p: [0, lerp(0.76, BODY.standY + boxH - 0.01, smooth(u)), lerp(0.05, 0.34, smooth(u))], r: [lerp(0.35, 0.04, u), 0, 0] };
      const legs = {
        l: { at: [0.12, boxH + BODY.ankle, 0.38] as V3, pole: [0.1, 0, 1] as V3, fwd: [0, 0, 1] as V3, plant: true },
        r: { at: mix([-0.12, BODY.ankle, -0.08], [-0.12, boxH + BODY.ankle + 0.02, 0.34], rUp), pole: [-0.1, 0, 1] as V3, fwd: [0, 0, 1] as V3, plant: rUp < 0.05 || rUp > 0.95 },
      };
      const F = torsoFrame({ root });
      const sm = shoulderMid(F);
      const hands = both((s): LimbSpec => ({ at: [S(s) * 0.21, sm[1] - 0.62, sm[2] + 0.02], pole: [S(s) * 0.3, 0, -1], palm: [-S(s), 0, 0] }));
      return { pose: { root, hands, feet: legs }, props: [{ id: "box", k: "box", c: [0, boxH / 2, 0.36], s: [0.6, boxH, 0.42], m: "pad" }, { id: "dbl", k: "db", c: hands.l.at, d: [0, 0, 1] }, { id: "dbr", k: "db", c: hands.r.at, d: [0, 0, 1] }], u };
    },
    { view: "side", period: 3.6 },
  );
}

/* ═══════════════════════════ HAMSTRINGS ═══════════════════════════ */

/** Nordic curl (kneeling) or glute-ham raise (GHD). Body pivots at the knees. */
export function nordic(o: { kind?: "nordic" | "ghr" } = {}): Demo {
  const ghr = o.kind === "ghr";
  const kneeY = ghr ? 0.98 : 0.075;
  return demo(
    (t) => {
      const u = ghr ? rep(t, 0.4) : rep(t, 0.5, 0.06, 0.04);
      const alpha = ghr ? lerp(1.5, 0.05, u) : lerp(0.05, 1.12, u);
      const knee: V3 = [0, kneeY, 0];
      const hip = add(knee, mul([0, Math.cos(alpha), Math.sin(alpha)], BODY.thigh));
      const root: PoseSpec["root"] = { p: hip, r: [alpha, 0, 0] };
      const legs = both((s): LimbSpec => ({ at: [S(s) * 0.11, kneeY + 0.03, -BODY.shin + 0.01], pole: [0, -1, 0.3], fwd: [0, -1, 0], plant: false, flex: ghr ? 0 : -0.4 }));
      const hands = ghr
        ? both((s): LimbSpec => ({ at: [S(s) * 0.07, 0.17, 0.13], pole: [S(s), -0.3, 0], palm: [0, 0, -1], space: "chest" }))
        : both((s): LimbSpec => ({ at: [S(s) * 0.2, 0.15, 0.35], pole: [S(s), -1, -0.2], palm: [0, -1, 0.4], space: "chest" }));
      const props: Prop[] = ghr
        ? [
            { id: "pad", k: "box", c: [0, kneeY - 0.08, 0.17], s: [0.4, 0.1, 0.36], r: [0.25, 0, 0], m: "pad" },
            { id: "fp", k: "box", c: [0, kneeY - 0.05, -0.52], s: [0.42, 0.3, 0.04], m: "frame" },
            { id: "roll", k: "cyl", a: [-0.16, kneeY + 0.1, -0.4], b: [0.16, kneeY + 0.1, -0.4], rad: 0.045, m: "pad" },
            { id: "rail", k: "box", c: [0, kneeY / 2, -0.1], s: [0.1, kneeY, 0.1], m: "frame" },
            { id: "base", k: "box", c: [0, 0.03, -0.1], s: [0.7, 0.06, 1.3], m: "frame" },
          ]
        : [
            { id: "pad", k: "box", c: [0, 0.03, -0.12], s: [0.5, 0.05, 0.7], m: "pad" },
            { id: "anc", k: "cyl", a: [-0.2, 0.17, -0.4], b: [0.2, 0.17, -0.4], rad: 0.04, m: "pad" },
          ];
      return { pose: { root, hands, feet: legs, neck: [ghr ? -0.4 : -0.25, 0, 0] }, props, u };
    },
    { view: "side", period: ghr ? 3.6 : 4.2 },
  );
}

/** Stability-ball leg curl: bridge with heels on the ball, roll it in. */
export function ballCurl(): Demo {
  return demo(
    (t) => {
      const u = rep(t, 0.4);
      const ballZ = lerp(0.95, 0.42, u);
      const R = 0.32;
      const heel: V3 = [0, 2 * R - 0.03, ballZ - 0.06];
      const hipY = lerp(0.34, 0.5, u);
      const root: PoseSpec["root"] = { p: [0, hipY, lerp(0.05, 0.02, u)], r: [-Math.PI / 2 - lerp(0.32, 0.55, u), 0, 0] };
      const legs = both((s): LimbSpec => ({ at: add(heel, [S(s) * 0.1, 0.03, 0]), pole: [S(s) * 0.15, 1, 0], fwd: [0, 1, 0.3], plant: false, flex: -0.2 }));
      const hands = both((s): LimbSpec => ({ at: [S(s) * 0.3, 0.035, -0.2], pole: [S(s), 0.3, 0], palm: [0, -1, 0] }));
      return { pose: { root, hands, feet: legs, lumbar: [-0.05, 0, 0], neck: [0.25, 0, 0] }, props: [{ id: "ball", k: "ball", c: [0, R, ballZ], rad: R }, { id: "mat", k: "box", c: [0, 0.006, -0.1], s: [0.7, 0.012, 1.6], m: "pad" }], u };
    },
    { view: "side" },
  );
}

/* ═══════════════════════════ GLUTES ═══════════════════════════ */

/** Hip thrust off a bench (barbell, or single-leg) or a floor glute bridge. */
export function hipThrust(o: { floor?: boolean; single?: boolean } = {}): Demo {
  const floor = !!o.floor;
  const P: V3 = floor ? [0, 0.13, -0.42] : [0, 0.47, -0.12];
  const ank = floor ? 0.4 : 0.74;
  return demo(
    (t) => {
      const u = rep(t, 0.34, 0.08, 0.1);
      const ang = floor ? lerp(-0.02, 0.32, u) : lerp(-0.62, 0.02, u);
      const hip = add(P, mul([0, -Math.sin(-ang), Math.cos(ang)], 0.46));
      const root: PoseSpec["root"] = { p: [hip[0], hip[1] + (floor ? 0.02 : 0), hip[2]], r: [-Math.PI / 2 + ang, 0, 0] };
      const F = torsoFrame({ root });
      const legs = both((s): LimbSpec =>
        o.single && s === "r" ? { at: [-0.1, -LEG + 0.02, 0.08], pole: [0, 0, 1], space: "root", plant: false } : { at: [S(s) * 0.17, BODY.ankle, ank], pole: [S(s) * 0.3, 1, 0.3], fwd: [S(s) * 0.15, 0, 1] },
      );
      const props: Prop[] = [];
      let hands: PoseSpec["hands"];
      if (floor || o.single) {
        hands = floor ? both((s): LimbSpec => ({ at: [S(s) * 0.3, 0.035, root.p[2] - 0.05], pole: [S(s), 0.4, 0], palm: [0, -1, 0] })) : both((s): LimbSpec => ({ at: [S(s) * 0.55, 0.49, -0.12], pole: [S(s), 0.4, 0], palm: [0, -1, 0] }));
        if (floor) props.push({ id: "mat", k: "box", c: [0, 0.006, -0.1], s: [0.7, 0.012, 1.6], m: "pad" });
      } else {
        const c = F.root([0, -0.03, 0.17]);
        hands = gripBar(c, 0.34, { pole: (s) => [S(s) * 0.6, 0.6, 0], palm: [0, -1, 0] });
        props.push({ id: "bar", k: "bar", c });
      }
      if (!floor) {
        props.push(
          { id: "bpad", k: "box", c: [0, 0.4, -0.3], s: [1.1, 0.08, 0.32], m: "pad" },
          { id: "bl1", k: "box", c: [-0.42, 0.18, -0.3], s: [0.07, 0.36, 0.07], m: "frame" },
          { id: "bl2", k: "box", c: [0.42, 0.18, -0.3], s: [0.07, 0.36, 0.07], m: "frame" },
        );
      }
      return { pose: { root, hands, feet: legs, neck: [lerp(0.45, 0.6, u), 0, 0] }, props, u };
    },
    { view: "side", period: 3.2 },
  );
}

/** Standing cable leg work: glute kickback or hip abduction (right leg works). */
export function cableLeg(o: { kind?: "kickback" | "abduction" } = {}): Demo {
  const kb = o.kind !== "abduction";
  return demo(
    (t) => {
      const u = rep(t, 0.38);
      const root: PoseSpec["root"] = kb ? hingeRoot(lerp(0.32, 0.42, u), BODY.standY - 0.03, -0.04) : { p: [0.04, BODY.standY - 0.01, 0], r: [0.04, 0, 0.04] };
      const work: LimbSpec = kb
        ? { at: mix([-0.1, 0.14, 0.06], [-0.1, 0.5, -0.62], u), pole: [-0.1, -0.2, 1], fwd: [0, -0.3, 1], plant: false, flex: 0.25 }
        : { at: mix([-0.04, 0.1, 0.02], [-0.5, 0.3, 0.03], u), pole: [-0.3, 0, 1], fwd: [-0.1, 0, 1], plant: false };
      const legs = { l: { at: [0.11, BODY.ankle, 0.02] as V3, pole: [0.15, 0, 1] as V3, fwd: [0.1, 0, 1] as V3 }, r: work };
      const pulley: V3 = kb ? [0, 0.12, 0.62] : [0.72, 0.12, 0.05];
      const hands = kb
        ? both((s): LimbSpec => ({ at: [S(s) * 0.2, 1.25, 0.5], pole: [S(s), -1, -0.3], palm: [0, 0, -1] }))
        : { l: { at: [0.62, 1.15, 0.05] as V3, pole: [0.3, -1, -0.5] as V3, palm: [1, 0, 0] as V3 }, r: { at: [-0.19, -0.18, 0.03] as V3, pole: [-1, 0, -0.5] as V3, palm: [1, 0, 0] as V3, space: "chest" as const } };
      const grab: Prop[] = kb ? [{ id: "grab", k: "cyl", a: [-0.32, 1.25, 0.52], b: [0.32, 1.25, 0.52], rad: 0.018, m: "steel" }, { id: "gp", k: "box", c: [0, 1.25, 0.62], s: [0.08, 0.06, 0.2], m: "frame" }] : [];
      return { pose: { root, hands, feet: legs }, props: [...grab, ...cableTower("ct", pulley, work.at, { postX: kb ? 0 : 0.78 }), { id: "cuff", k: "cyl", a: add(work.at, [0.05, 0.02, 0]), b: add(work.at, [-0.05, 0.02, 0]), rad: 0.05, m: "pad" }], u };
    },
    { view: kb ? "side" : "front" },
  );
}

/* ═══════════════════════════ CALVES ═══════════════════════════ */

type CalfSetup = "machine" | "bodyweight" | "single" | "step" | "smith" | "donkey" | "seated" | "bentKnee";

export function calfRaise(o: { setup?: CalfSetup } = {}): Demo {
  const setup = o.setup ?? "machine";
  const blockH = setup === "bodyweight" || setup === "bentKnee" ? 0 : setup === "seated" ? 0.08 : 0.1;
  return demo(
    (t) => {
      const u = rep(t, 0.36, 0.1, 0.12);
      const a = lerp(blockH ? -0.32 : 0, 0.62, u);
      const ballZ = 0.12;
      const ank = (s: Side): V3 => ballFoot([S(s) * (setup === "single" ? 0.1 : 0.12), blockH, ballZ], a);
      const ankleRise = ank("l")[1] - BODY.ankle;
      const props: Prop[] = [];
      if (blockH) props.push({ id: "blk", k: "box", c: [0, blockH / 2, ballZ + 0.1], s: [0.6, blockH, 0.22], m: "frame" });
      let root: PoseSpec["root"];
      let hands: PoseSpec["hands"] = hipsHands;
      let legs: PoseSpec["feet"] = both((s) => ({ at: ank(s), pole: [S(s) * 0.15, 0, 1], fwd: [0, 0, 1], plant: true, flex: a }));
      if (setup === "seated") {
        root = { p: [0, 0.6, -0.42], r: [-0.04, 0, 0] };
        legs = both((s) => ({ at: ank(s), pole: [S(s) * 0.15, 0.6, 1], fwd: [0, 0, 1], plant: true, flex: a }));
        const kneeY = 0.6 + ankleRise * 0.9;
        props.push(
          { id: "seat", k: "box", c: [0, 0.5, -0.4], s: [0.42, 0.08, 0.42], m: "pad" },
          { id: "kp", k: "cyl", a: [-0.24, kneeY + 0.06, 0.0], b: [0.24, kneeY + 0.06, 0.0], rad: 0.05, m: "pad" },
          { id: "arm", k: "cyl", a: [0.3, kneeY + 0.06, 0.0], b: [0.3, 0.55, -0.5], rad: 0.025, m: "frame" },
          { id: "post", k: "box", c: [0, 0.23, -0.4], s: [0.08, 0.46, 0.08], m: "frame" },
          { id: "base", k: "box", c: [0, 0.03, -0.2], s: [0.7, 0.06, 1.0], m: "frame" },
        );
        hands = both((s): LimbSpec => ({ at: [S(s) * 0.2, kneeY + 0.11, -0.02], pole: [S(s), 0, -1], palm: [0, -1, 0] }));
      } else if (setup === "donkey") {
        root = { p: [0, BODY.standY - 0.02 + ankleRise, -0.03], r: [1.4, 0, 0] };
        const F = torsoFrame({ root });
        hands = both((s) => flatHand([S(s) * 0.22, 0.86, F.chest(SHOULDER(s))[2] + 0.02], [0, 0, 1], [S(s) * 0.5, 0.2, -1]));
        props.push({ id: "sup", k: "box", c: [0, 0.8, F.chest([0, 0.24, 0])[2]], s: [0.6, 0.08, 0.36], m: "pad" }, { id: "sl", k: "box", c: [0, 0.4, F.chest([0, 0.24, 0])[2]], s: [0.08, 0.8, 0.08], m: "frame" });
      } else {
        const bend = setup === "bentKnee" ? 0.12 : 0;
        root = { p: [0, BODY.standY - 0.005 + ankleRise - bend, setup === "bentKnee" ? -0.08 : 0], r: [setup === "bentKnee" ? 0.25 : 0.02, 0, 0] };
        const F = torsoFrame({ root });
        if (setup === "machine" || setup === "smith") {
          const c = F.chest([0, 0.275, -0.1]);
          if (setup === "smith") {
            hands = gripBar(c, 0.36, { d: F.chestDir([1, 0, 0]), pole: (s) => F.chestDir([S(s) * 0.3, -1, -0.6]), palm: F.chestDir([0, 0.2, 1]) });
            props.push({ id: "bar", k: "bar", c }, { id: "r1", k: "box", c: [-0.75, 1.1, c[2]], s: [0.06, 2.2, 0.06], m: "steel" }, { id: "r2", k: "box", c: [0.75, 1.1, c[2]], s: [0.06, 2.2, 0.06], m: "steel" });
          } else {
            hands = both((s): LimbSpec => ({ at: F.chest([S(s) * 0.25, 0.36, 0.08]), pole: [S(s), -1, 0], palm: [0, 0, 1] }));
            props.push(
              { id: "spl", k: "box", c: F.chest([0.15, 0.31, 0.0]), s: [0.1, 0.07, 0.24], m: "pad" },
              { id: "spr", k: "box", c: F.chest([-0.15, 0.31, 0.0]), s: [0.1, 0.07, 0.24], m: "pad" },
              { id: "arm", k: "box", c: F.chest([0, 0.37, -0.12]), s: [0.6, 0.06, 0.06], m: "frame" },
              { id: "col", k: "box", c: [0, 1.0, -0.35], s: [0.12, 2.0, 0.12], m: "frame" },
            );
          }
        } else if (setup === "single") {
          hands = { l: { at: [0.42, 1.12, 0.2], pole: [0.5, -1, -0.3], palm: [-1, 0, 0] }, r: { at: [-0.2, -0.2, 0.02], pole: [-1, 0, -0.5], palm: [1, 0, 0], space: "chest" } };
          legs = { l: { at: ank("l"), pole: [0.15, 0, 1], fwd: [0, 0, 1], plant: true, flex: a }, r: { at: add(ank("l"), [-0.13, 0.12, -0.14]), pole: [-0.1, 0, 1], fwd: [0, -0.4, 1], plant: false, flex: 0.4 } };
          props.push({ id: "post", k: "box", c: [0.5, 0.7, 0.2], s: [0.06, 1.4, 0.06], m: "frame" });
        } else if (setup === "step") {
          hands = { l: { at: [0.42, 1.12, 0.2], pole: [0.5, -1, -0.3], palm: [-1, 0, 0] }, r: { at: [-0.42, 1.12, 0.2], pole: [-0.5, -1, -0.3], palm: [1, 0, 0] } };
          props.push({ id: "p1", k: "box", c: [0.5, 0.7, 0.2], s: [0.06, 1.4, 0.06], m: "frame" }, { id: "p2", k: "box", c: [-0.5, 0.7, 0.2], s: [0.06, 1.4, 0.06], m: "frame" });
        } else if (setup === "bentKnee") {
          hands = hipsHands;
        }
      }
      return { pose: { root, hands, feet: legs }, props, u };
    },
    { view: setup === "seated" || setup === "donkey" ? "side" : "three", period: 2.8 },
  );
}

/* ═══════════════════════════ CARRIES & HOLDS ═══════════════════════════ */

/** Loaded carries walked on the spot: farmer's carry, suitcase carry, farmer's walk on toes. */
export function carry(o: { kind?: "farmer" | "suitcase" | "toes" } = {}): Demo {
  const kind = o.kind ?? "farmer";
  const toes = kind === "toes";
  return demo(
    (t) => {
      const ph = t * Math.PI * 4;
      const stride = toes ? 0.13 : 0.2;
      const a = toes ? 0.58 : 0;
      const bob = Math.abs(Math.cos(ph)) * 0.018;
      const root: PoseSpec["root"] = { p: [0, BODY.standY - 0.025 + bob + (toes ? 0.09 : 0), 0], r: [0.02, Math.sin(ph) * 0.06, 0] };
      const legs = both((s): LimbSpec => {
        const p = ph + (s === "l" ? 0 : Math.PI);
        const z = Math.sin(p) * stride * 0.5;
        const swing = Math.max(0, Math.cos(p)) * 0.07;
        const base = toes ? ballFoot([S(s) * 0.11, 0, z + 0.13], a) : ([S(s) * 0.11, BODY.ankle, z] as V3);
        return { at: [base[0], base[1] + swing, base[2]], pole: [S(s) * 0.1, 0, 1], fwd: [0, 0, 1], plant: swing < 0.01, flex: a };
      });
      const F = torsoFrame({ root });
      const hands = both((s): LimbSpec => {
        const sh = F.chest(SHOULDER(s));
        if (kind === "suitcase" && s === "l") return { at: F.chest([0.3, -0.25, 0.08]), pole: [1, -0.4, -0.5], palm: [0, -1, 0] };
        return { at: [sh[0] + S(s) * 0.04, sh[1] - 0.62, sh[2] + 0.02], pole: [S(s) * 0.3, 0, -1], palm: [-S(s), 0, 0] };
      });
      const props: Prop[] = [];
      if (kind !== "suitcase" || true) props.push({ id: "dbr", k: "db", c: hands.r.at, d: [0, 0, 1], size: kind === "suitcase" ? 1.3 : 1.15 });
      if (kind !== "suitcase") props.push({ id: "dbl", k: "db", c: hands.l.at, d: [0, 0, 1], size: 1.15 });
      return { pose: { root, hands, feet: legs, shrug: 0.05 }, props, u: 0.5 + 0.5 * Math.sin(ph) };
    },
    { view: "three", period: 2.4, start: 0.0, end: 0.25 },
  );
}

void [DEG, rotX, sub, supine, hangArms, standing];
