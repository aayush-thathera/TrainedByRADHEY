/** Upper-body movement patterns: presses, flys, pulls, rows, shoulder raises, arm work. */

import { BODY, torsoFrame, type LimbSpec, type PoseSpec, type Side, type V3 } from "../rig";
import type { Prop } from "../props";
import {
  DEG, FORE, REACH, S, SHOULDER, across, add, alt, armPoint, bench, both, cableTower, demo, ease, feet, flatHand, flexSide, gripBar, hingeRoot, lerp, mix, mul, norm, prone, pullupBar, rack, rep, rotX, rotY, smooth, standing, sub, type Demo,
} from "../kit";

const chestMid = (F: ReturnType<typeof torsoFrame>) => F.chest([0, BODY.shoulder[1], BODY.shoulder[2]]);
const handle = (id: string, c: V3, d: V3 = [1, 0, 0], w = 0.13): Prop => ({ id, k: "cyl", a: add(c, mul(norm(d), -w / 2)), b: add(c, mul(norm(d), w / 2)), rad: 0.016, m: "steel" });

/* ═══════════════════════════ LYING PRESSES ═══════════════════════════ */

/** Supine on a bench (flat / incline / decline). Returns the torso and a frame mapper. */
function benchBody(inc: number) {
  const a = inc * DEG;
  const h = inc < 0 ? 0.5 : 0.44;
  const nrm: V3 = [0, Math.cos(a), Math.sin(a)];
  const base = { root: { p: add([0, h, 0], mul(nrm, 0.134)), r: [a - Math.PI / 2, 0, 0] as V3 }, lumbar: [-0.06, 0, 0] as V3, chest: [-0.04, 0, 0] as V3 };
  const legs =
    inc < 0
      ? both((s): LimbSpec => ({ at: [S(s) * 0.1, 0.4, 0.6], pole: [S(s) * 0.15, 1, 0.3], fwd: [0, -0.2, 1], plant: false }))
      : feet({ stance: 0.3, z: 0.42, toe: 0.35 });
  const props: Prop[] = [...bench("bench", { z: 0.12, back: inc, h, length: inc ? 0.9 : 1.2 })];
  if (inc < 0) props.push({ id: "roll1", k: "cyl", a: [-0.16, 0.42, 0.56], b: [0.16, 0.42, 0.56], rad: 0.05, m: "pad" }, { id: "roll2", k: "cyl", a: [-0.16, 0.32, 0.7], b: [0.16, 0.32, 0.7], rad: 0.05, m: "pad" });
  return { base, F: torsoFrame(base), legs, props };
}

export function benchPress(o: { incline?: number; implement?: "barbell" | "dumbbell"; grip?: number } = {}): Demo {
  const inc = o.incline ?? 0;
  const { base, F, legs, props: bp } = benchBody(inc);
  const db = o.implement === "dumbbell";
  const half = o.grip ?? (db ? 0.24 : 0.4);
  const close = half < 0.3;
  return demo(
    (t) => {
      const u = rep(t, 0.45);
      const top = F.chest([0, 0.24, 0.66]);
      const bot = F.chest([0, inc > 10 ? 0.2 : close ? 0.12 : 0.14, db ? 0.2 : 0.17]);
      const c = mix(top, bot, u);
      const d = F.chestDir([1, 0, 0]);
      const props = [...bp];
      let hands: PoseSpec["hands"];
      if (db) {
        const spread = lerp(0.2, 0.27, u);
        hands = both((s): LimbSpec => ({ at: add(c, mul(d, spread * S(s))), pole: F.chestDir([S(s) * 0.9, -0.2, -0.6]), palm: F.chestDir([0, -1, 0]) }));
        props.push({ id: "dbl", k: "db", c: hands.l.at, d: F.chestDir([0, 1, 0]) }, { id: "dbr", k: "db", c: hands.r.at, d: F.chestDir([0, 1, 0]) });
      } else {
        hands = gripBar(c, half, { d, pole: (s) => F.chestDir([S(s) * (close ? 0.35 : 0.85), -0.35, -0.6]), palm: F.chestDir([0, -1, 0.15]) });
        props.push({ id: "bar", k: "bar", c, d });
        props.push(...rack("rack", { z: F.chest([0, 0.3, 0])[2] - 0.08, y: top[1], x: 0.62 }));
      }
      return { pose: { ...base, neck: [0.05, 0, 0], hands, feet: legs, protract: lerp(0.3, -0.5, u) }, props, u };
    },
    { view: "high", period: 3.6 },
  );
}

/** Dumbbell fly on a flat bench, or standing cable crossover. */
export function fly(o: { setup?: "bench" | "cable" } = {}): Demo {
  if (o.setup === "cable") {
    const base = { root: hingeRoot(0.22, BODY.standY - 0.02, -0.04), lumbar: [0.05, 0, 0] as V3 };
    const F = torsoFrame(base);
    return demo(
      (t) => {
        const u = rep(t, 0.4);
        const hands = both((s): LimbSpec => {
          const dir = norm(mix([S(s) * 1, 0.25, 0.25], [S(s) * 0.1, -0.5, 1], u));
          return { at: F.chest(add(SHOULDER(s), mul(dir, 0.6))), pole: F.chestDir([S(s) * 0.6, 0.4, -0.7]), palm: F.chestDir(norm(mix([0, -0.3, 1], [-S(s), -0.2, 0.2], u))) };
        });
        const props: Prop[] = [];
        for (const s of ["l", "r"] as Side[]) {
          const pul: V3 = [S(s) * 0.95, 1.95, -0.3];
          props.push(...cableTower(`ct${s}`, pul, hands[s].at, { postX: S(s) * 1.05 }), handle(`h${s}`, hands[s].at, [0, 1, 0], 0.12));
        }
        return { pose: { ...base, hands, feet: feet({ stance: 0.14, zl: 0.18, zr: -0.12 }) }, props, u };
      },
      { view: "three" },
    );
  }
  const { base, F, legs, props: bp } = benchBody(0);
  return demo(
    (t) => {
      const u = rep(t, 0.45);
      const hands = both((s): LimbSpec => {
        const dir = norm(mix([S(s) * 0.12, -0.05, 1], [S(s) * 1, -0.05, -0.12], u));
        return { at: F.chest(add(SHOULDER(s), mul(dir, 0.58))), pole: F.chestDir([S(s) * 0.4, -0.4, -1]), palm: F.chestDir(norm(mix([-S(s), 0, 0.05], [0, 0, 1], u))) };
      });
      const props = [...bp, { id: "dbl", k: "db", c: hands.l.at, d: F.chestDir([0, 1, 0]) } as Prop, { id: "dbr", k: "db", c: hands.r.at, d: F.chestDir([0, 1, 0]) } as Prop];
      return { pose: { ...base, hands, feet: legs, protract: lerp(0.2, -0.6, u) }, props, u };
    },
    { view: "high", period: 3.6 },
  );
}

/** Seated chest-press machine. */
export function machinePress(): Demo {
  const base = { root: { p: [0, 0.56, 0] as V3, r: [-0.12, 0, 0] as V3 } };
  const F = torsoFrame(base);
  const pivotY = 1.55;
  return demo(
    (t) => {
      const u = rep(t, 0.4, 0.07, 0.05);
      const k = 1 - u; // 0 = arms extended (end of press) → start is handles at chest
      const hands = both((s): LimbSpec => ({ at: F.chest(mix([S(s) * 0.22, 0.17, 0.13], [S(s) * 0.17, 0.18, 0.6], 1 - k)), pole: F.chestDir([S(s) * 0.8, -0.6, -0.4]), palm: F.chestDir([0, 0, 1]) }));
      const props: Prop[] = [
        { id: "seat", k: "box", c: [0, 0.42, 0.05], s: [0.4, 0.08, 0.42], m: "pad" },
        { id: "back", k: "box", c: [0, 0.86, -0.22], s: [0.42, 0.75, 0.08], r: [-0.12, 0, 0], m: "pad" },
        { id: "post", k: "box", c: [0, 0.2, -0.05], s: [0.08, 0.4, 0.08], m: "frame" },
        { id: "spine", k: "box", c: [0, 0.9, -0.36], s: [0.1, 1.8, 0.1], m: "frame" },
        { id: "base", k: "box", c: [0, 0.03, -0.1], s: [0.9, 0.06, 1.1], m: "frame" },
      ];
      for (const s of ["l", "r"] as Side[]) {
        props.push({ id: `lev${s}`, k: "cyl", a: [S(s) * 0.42, pivotY, -0.3], b: add(hands[s].at, [S(s) * 0.05, 0.08, 0]), rad: 0.025, m: "frame" });
        props.push(handle(`h${s}`, hands[s].at, [0, 1, 0], 0.14));
      }
      return { pose: { ...base, hands, feet: feet({ stance: 0.2, z: 0.46, toe: 0.2 }) }, props, u };
    },
    { view: "three", start: 0.02, end: 0.52 },
  );
}

/* ═══════════════════════════ PUSH-UPS ═══════════════════════════ */

/** High-plank body for given shoulder height. Hands planted at handZ. */
export function plankBody(shoulderY: number, o: { handX?: number; handZ?: number; ankleY?: number; knees?: boolean } = {}) {
  const ankleY = o.ankleY ?? 0.13;
  const handZ = o.handZ ?? 0.62;
  const L = BODY.chest[1] + BODY.lumbar[1] + BODY.shoulder[1] + LEGLEN;
  const slope = Math.asin(Math.max(-0.5, Math.min(0.9, (shoulderY - ankleY) / L)));
  const head: V3 = [0, Math.sin(slope), Math.cos(slope)];
  const shoulderZ = handZ - 0.02;
  const ankleZ = shoulderZ - Math.cos(slope) * L;
  const root = add([0, ankleY, ankleZ], mul(head, LEGLEN));
  return { root: prone(root[1] + 0.02, root[2], slope), slope, ankleZ, ankleY, head };
}
const LEGLEN = BODY.thigh + BODY.shin - 0.005;

export function pushUp(o: { diamond?: boolean } = {}): Demo {
  const hx = o.diamond ? 0.06 : 0.25;
  return demo(
    (t) => {
      const u = rep(t, 0.42);
      const shoulderY = lerp(0.66, 0.2, u);
      const pb = plankBody(shoulderY, { handZ: 0.62 });
      const hands = both((s) => flatHand([S(s) * hx, 0.035, 0.6], o.diamond ? [-S(s) * 0.5, 0, 0.85] : [0, 0, 1], o.diamond ? [S(s) * 0.35, 0.3, -1] : [S(s) * 0.8, 0.4, -0.6]));
      const legs = both((s): LimbSpec => ({ at: [S(s) * 0.1, -LEGLEN, 0.02], pole: [0, 0, -1], space: "root", flex: -0.35, plant: false }));
      return { pose: { root: pb.root, neck: [-0.15, 0, 0], hands, feet: legs, protract: lerp(0.4, -0.3, u) }, props: [], u };
    },
    { view: "side", period: 3 },
  );
}

/* ═══════════════════════════ MACHINE FLYS ═══════════════════════════ */

/** Pec deck (reverse = rear-delt fly facing the pad). */
export function pecDeck(o: { reverse?: boolean } = {}): Demo {
  const rev = !!o.reverse;
  const base = { root: { p: [0, 0.57, rev ? 0.02 : 0] as V3, r: [rev ? 0.12 : -0.08, 0, 0] as V3 } };
  const F = torsoFrame(base);
  return demo(
    (t) => {
      const u = rep(t, 0.42);
      const k = rev ? u : 1 - u; // k=1 → arms open
      const hands = both((s): LimbSpec => {
        const dir = norm(mix([S(s) * 0.12, -0.02, 1], [S(s) * 1, -0.02, -0.12], k));
        return { at: F.chest(add(SHOULDER(s), mul(dir, 0.6))), pole: F.chestDir([0, -0.3, -1]), palm: F.chestDir(rotY([-S(s), 0, 0], S(s) * k * 1.45)) };
      });
      const props: Prop[] = [
        { id: "seat", k: "box", c: [0, 0.43, 0.04], s: [0.4, 0.08, 0.4], m: "pad" },
        rev
          ? { id: "pad", k: "box", c: [0, 1.15, 0.22], s: [0.36, 0.55, 0.09], m: "pad" }
          : { id: "pad", k: "box", c: [0, 0.98, -0.2], s: [0.4, 0.8, 0.08], m: "pad" },
        { id: "col", k: "box", c: [0, 1.05, rev ? 0.36 : -0.34], s: [0.12, 2.1, 0.12], m: "frame" },
        { id: "base", k: "box", c: [0, 0.03, 0], s: [0.8, 0.06, 1.0], m: "frame" },
        { id: "post", k: "box", c: [0, 0.2, 0.04], s: [0.08, 0.4, 0.08], m: "frame" },
      ];
      for (const s of ["l", "r"] as Side[]) {
        const top: V3 = add(hands[s].at, [0, 0.12, 0]);
        props.push({ id: `arm${s}`, k: "cyl", a: [S(s) * 0.12, 1.62, rev ? 0.2 : -0.1], b: top, rad: 0.022, m: "frame" });
        props.push(handle(`h${s}`, hands[s].at, [0, 1, 0], 0.16));
      }
      return { pose: { ...base, hands, feet: feet({ stance: 0.2, z: 0.45, toe: 0.2 }), protract: lerp(-0.3, 0.4, 1 - k) }, props, u };
    },
    { view: rev ? "rear" : "three" },
  );
}

/** Dumbbell pullover on a flat bench. */
export function pullover(): Demo {
  const { base, F, legs, props: bp } = benchBody(0);
  return demo(
    (t) => {
      const u = rep(t, 0.45);
      const dir = norm(mix([0, 0.1, 1], [0, 1, -0.25], u));
      const c = F.chest(add([0, BODY.shoulder[1], BODY.shoulder[2]], mul(dir, 0.56)));
      const hands = both((s): LimbSpec => ({ at: add(c, F.chestDir([S(s) * 0.045, 0, 0])), pole: F.chestDir([S(s) * 0.6, -0.3, -0.5]), palm: F.chestDir([-S(s), 0, 0]) }));
      const props = [...bp, { id: "db", k: "db", c: add(c, mul(F.chestDir(dir), 0.06)), d: F.chestDir(dir), size: 1.3 } as Prop];
      return { pose: { ...base, hands, feet: legs, lumbar: [lerp(-0.06, -0.12, u), 0, 0] }, props, u };
    },
    { view: "side", period: 3.8 },
  );
}

/* ═══════════════════════════ VERTICAL PULLS ═══════════════════════════ */

const BAR_Y = 2.28;

/** Pull-up, dead hang, or hanging leg raise base. */
export function pullUp(o: { hang?: boolean } = {}): Demo {
  return demo(
    (t) => {
      const u = o.hang ? rep(t, 0.4, 0.1, 0.2) : rep(t, 0.38, 0.08, 0.08);
      const rise = o.hang ? u * 0.05 : u * 0.5;
      const lean = o.hang ? 0 : u * 0.22;
      const shoulderY = BAR_Y - 0.6 + rise - (o.hang ? 0.02 : 0);
      const rootY = shoulderY - 0.535 - 0.02;
      const root: PoseSpec["root"] = { p: [0, rootY, -0.06 - lean * 0.2], r: [-lean * 0.5, 0, 0] };
      const hands = both((s): LimbSpec => ({ at: [S(s) * 0.38, BAR_Y, 0], pole: [S(s) * 0.9, -1, 0.15], palm: [0, 0, 1] }));
      const legs = both((s): LimbSpec => ({ at: [S(s) * 0.06, -0.8, -0.14], pole: [0, 0, 1], space: "root", flex: 0.6, plant: false }));
      return { pose: { root, chest: [-lean * 0.6, 0, 0], neck: [-0.1, 0, 0], hands, feet: legs, shrug: o.hang ? lerp(0.9, 0.2, u) : lerp(0.8, -0.3, u) }, props: pullupBar("pu", BAR_Y), u };
    },
    { view: "three", period: o.hang ? 4 : 3.4 },
  );
}

/** Seated lat pulldown. */
export function pulldown(): Demo {
  const base = { root: { p: [0, 0.6, 0] as V3, r: [-0.16, 0, 0] as V3 } };
  const F = torsoFrame(base);
  return demo(
    (t) => {
      const u = rep(t, 0.38);
      const top = F.chest([0, 0.9, 0.18]);
      const bot = F.chest([0, 0.3, 0.22]);
      const c = mix(top, bot, u);
      const hands = gripBar(c, 0.45, { pole: (s) => [S(s) * 1, -1, -0.25], palm: [0, 0, 1] });
      const props: Prop[] = [
        { id: "bar", k: "cyl", a: [-0.62, c[1], c[2]], b: [0.62, c[1], c[2]], rad: 0.016, m: "steel" },
        { id: "seat", k: "box", c: [0, 0.45, 0.02], s: [0.42, 0.08, 0.4], m: "pad" },
        { id: "knee", k: "cyl", a: [-0.25, 0.72, 0.3], b: [0.25, 0.72, 0.3], rad: 0.05, m: "pad" },
        { id: "col", k: "box", c: [0, 1.15, -0.45], s: [0.14, 2.3, 0.14], m: "frame" },
        { id: "beam", k: "box", c: [0, 2.3, -0.17], s: [0.1, 0.1, 0.65], m: "frame" },
        { id: "pul", k: "cyl", a: [-0.03, 2.25, 0.1], b: [0.03, 2.25, 0.1], rad: 0.05, m: "accent" },
        { id: "cab", k: "line", a: [0, 2.25, 0.1], b: c },
        { id: "base", k: "box", c: [0, 0.03, -0.1], s: [0.8, 0.06, 1.1], m: "frame" },
        { id: "post", k: "box", c: [0, 0.2, 0.02], s: [0.08, 0.4, 0.08], m: "frame" },
      ];
      return { pose: { ...base, hands, feet: feet({ stance: 0.2, z: 0.48, toe: 0.2 }), shrug: lerp(0.7, -0.2, u), neck: [-0.15, 0, 0] }, props, u };
    },
    { view: "three" },
  );
}

/** Standing straight-arm pulldown. */
export function straightArmPulldown(): Demo {
  const base = { root: hingeRoot(0.38, BODY.standY - 0.05, -0.1) };
  const F = torsoFrame(base);
  return demo(
    (t) => {
      const u = rep(t, 0.38);
      const sm = chestMid(F);
      const dir = norm(mix([0, 0.62, 0.8], [0, -0.96, 0.25], u));
      const c = add(sm, mul(dir, 0.6));
      const hands = gripBar(c, 0.22, { pole: (s) => [S(s) * 0.4, 1, -0.4], palm: norm(mix([0, -1, 0.3], [0, -0.3, -1], u)) });
      const props: Prop[] = [{ id: "bar", k: "bar", c, len: 0.62, plates: 0 }, ...cableTower("ct", [0, 2.05, 0.85], c)];
      return { pose: { ...base, hands, feet: feet({ stance: 0.15 }), neck: [-0.3, 0, 0] }, props, u };
    },
    { view: "side" },
  );
}

/* ═══════════════════════════ ROWS ═══════════════════════════ */

export function row(o: { implement?: "barbell" | "tbar" | "supported" } = {}): Demo {
  const impl = o.implement ?? "barbell";
  if (impl === "supported") {
    const tilt = 40 * DEG;
    const base = { root: prone(0.72, -0.18, tilt) };
    const F = torsoFrame(base);
    return demo(
      (t) => {
        const u = rep(t, 0.36);
        const hands = both((s): LimbSpec => {
          const sh = F.chest(SHOULDER(s));
          const hang = add(sh, [S(s) * 0.03, -0.6, 0.04]);
          const top = F.chest([S(s) * 0.24, 0.06, -0.02]);
          return { at: mix(hang, top, u), pole: [S(s) * 0.2, 1, -0.8], palm: [-S(s), 0, 0] };
        });
        const padC = F.root([0, 0.36, 0.17]);
        const props: Prop[] = [
          { id: "pad", k: "box", c: padC, s: [0.3, 0.85, 0.07], r: [Math.PI / 2 - tilt, 0, 0], m: "pad" },
          { id: "leg", k: "cyl", a: [0, 0.05, padC[2] - 0.2], b: padC, rad: 0.03, m: "frame" },
          { id: "foot", k: "box", c: [0, 0.03, padC[2] - 0.2], s: [0.5, 0.06, 0.6], m: "frame" },
          { id: "dbl", k: "db", c: hands.l.at, d: [0, 0, 1] },
          { id: "dbr", k: "db", c: hands.r.at, d: [0, 0, 1] },
        ];
        return { pose: { ...base, hands, feet: feet({ stance: 0.17, z: -0.62 }), protract: lerp(0.5, -0.7, u), neck: [-0.35, 0, 0] }, props, u };
      },
      { view: "three" },
    );
  }
  const h = impl === "tbar" ? 0.95 : 0.88;
  const base = { root: hingeRoot(h, 0.8, -0.28), lumbar: [0.02, 0, 0] as V3 };
  const F = torsoFrame(base);
  return demo(
    (t) => {
      const u = rep(t, 0.34, 0.08, 0.08);
      const sm = chestMid(F);
      const hang: V3 = [0, sm[1] - 0.6, sm[2] + 0.04];
      const top = F.chest([0, 0.04, 0.16]);
      const c = mix(hang, top, u);
      const props: Prop[] = [];
      let hands: PoseSpec["hands"];
      if (impl === "tbar") {
        hands = both((s): LimbSpec => ({ at: add(c, [S(s) * 0.07, 0, 0]), pole: [S(s) * 0.3, 1, -0.5], palm: [-S(s), 0, 0] }));
        const pivot: V3 = [0, 0.05, -1.3];
        const dirv = norm(sub(c, pivot));
        const end = add(c, mul(dirv, 0.22));
        props.push(
          { id: "tb", k: "cyl", a: pivot, b: end, rad: 0.016, m: "steel" },
          { id: "pl", k: "plate", c: add(c, mul(dirv, 0.12)), d: dirv, rad: 0.17, w: 0.05 },
          { id: "vh", k: "cyl", a: add(c, [-0.1, 0, 0]), b: add(c, [0.1, 0, 0]), rad: 0.015, m: "steel" },
          { id: "lm", k: "box", c: [0, 0.04, -1.3], s: [0.16, 0.08, 0.16], m: "frame" },
        );
      } else {
        hands = gripBar(c, 0.26, { pole: (s) => [S(s) * 0.4, 1, -0.5], palm: [0, -0.1, -1] });
        props.push({ id: "bar", k: "bar", c });
      }
      return { pose: { ...base, hands, feet: feet({ stance: impl === "tbar" ? 0.22 : 0.15, toe: 0.25 }), protract: lerp(0.4, -0.6, u), neck: [-0.55, 0, 0] }, props, u };
    },
    { view: "side" },
  );
}

/** Seated cable row with a V-handle. */
export function seatedRow(): Demo {
  return demo(
    (t) => {
      const u = rep(t, 0.36, 0.08, 0.08);
      const base = { root: { p: [0, 0.48, 0] as V3, r: [lerp(0.32, -0.08, u), 0, 0] as V3 } };
      const F = torsoFrame(base);
      const reach = F.chest([0, 0.2, 0.66]);
      const pulled = F.chest([0, 0.02, 0.2]);
      const c = mix(mix(reach, [0, reach[1], reach[2]], 0), pulled, u);
      const hands = both((s): LimbSpec => ({ at: add(c, [S(s) * 0.06, 0, 0]), pole: [S(s) * 0.4, 0.3, -1], palm: [-S(s), 0, 0] }));
      const pulley: V3 = [0, 0.34, 1.18];
      const props: Prop[] = [
        { id: "seat", k: "box", c: [0, 0.34, -0.05], s: [0.3, 0.07, 1.0], m: "pad" },
        { id: "rail", k: "box", c: [0, 0.16, 0.25], s: [0.1, 0.3, 1.7], m: "frame" },
        { id: "fp", k: "box", c: [0, 0.27, 0.86], s: [0.44, 0.3, 0.04], r: [-0.4, 0, 0], m: "frame" },
        { id: "tower", k: "box", c: [0, 0.8, 1.32], s: [0.16, 1.6, 0.16], m: "frame" },
        { id: "pul", k: "cyl", a: [-0.03, pulley[1], pulley[2]], b: [0.03, pulley[1], pulley[2]], rad: 0.045, m: "accent" },
        { id: "cab", k: "line", a: pulley, b: c },
        { id: "vh", k: "cyl", a: add(c, [-0.09, 0, 0]), b: add(c, [0.09, 0, 0]), rad: 0.015, m: "steel" },
      ];
      return { pose: { ...base, hands, feet: both((s): LimbSpec => ({ at: [S(s) * 0.15, 0.36, 0.8], pole: [S(s) * 0.3, 1, 0.3], up: [0, 0.4, -1], fwd: [0, 1, 0.4], plant: false })), protract: lerp(0.6, -0.6, u) }, props, u };
    },
    { view: "side" },
  );
}

/** Single-arm dumbbell row with knee and hand on a bench (right arm works). */
export function oneArmRow(): Demo {
  const base = { root: { p: [0.02, 0.86, -0.05] as V3, r: [1.38, 0, 0] as V3 } };
  const F = torsoFrame(base);
  return demo(
    (t) => {
      const u = rep(t, 0.36);
      const sh = F.chest(SHOULDER("r"));
      const hang = add(sh, [0.02, -0.6, 0.02]);
      const top = F.chest([-0.22, -0.02, 0.04]);
      const rH: LimbSpec = { at: mix(hang, top, u), pole: [-0.3, 1, -0.6], palm: [1, 0, 0] };
      const lH = flatHand([0.17, 0.475, F.chest(SHOULDER("l"))[2] + 0.02], [0, 0, 1], [0.3, 0.2, -1]);
      const legs = {
        l: { at: [0.13, 0.52, -0.46] as V3, pole: [0, -1, 0.2] as V3, fwd: [0, -0.3, -1] as V3, plant: false, flex: 0.6 },
        r: { at: [-0.3, BODY.ankle, -0.02] as V3, pole: [-0.4, 0, 1] as V3, fwd: [-0.2, 0, 1] as V3 },
      };
      const props: Prop[] = [...bench("bench", { x: 0.15, z: 0.62, length: 1.2 }), { id: "db", k: "db", c: rH.at, d: [0, 0, 1] }];
      return { pose: { ...base, hands: { l: lH, r: rH }, feet: legs, neck: [-0.5, 0, 0], chest: [0, lerp(0, -0.15, u), 0] }, props, u };
    },
    { view: "rear" },
  );
}

/* ═══════════════════════════ OVERHEAD PRESSING ═══════════════════════════ */

export function overheadPress(o: { implement?: "barbell" | "dumbbell" | "arnold" | "machine" } = {}): Demo {
  const impl = o.implement ?? "barbell";
  const seated = impl !== "barbell";
  const base = seated ? { root: { p: [0, 0.56, 0] as V3, r: [-0.06, 0, 0] as V3 } } : { root: standing() };
  const F = torsoFrame(base);
  return demo(
    (t) => {
      const u = rep(t, 0.38, 0.08, 0.06);
      const props: Prop[] = [];
      let hands: PoseSpec["hands"];
      let neck: V3 = [0, 0, 0];
      if (impl === "barbell") {
        const c = F.chest(mix([0, 0.29, 0.14], [0, 0.88, 0.0], u));
        neck = [-0.22 * Math.sin(Math.PI * u), 0, 0];
        hands = gripBar(c, 0.26, { pole: (s) => norm(mix([S(s) * 0.3, -1, 0.5], [S(s) * 1, -0.2, 0], u)), palm: norm(mix([0, 0.4, 1], [0, 0, 1], u)), flex: lerp(-0.5, 0, u) });
        props.push({ id: "bar", k: "bar", c });
      } else {
        const turn = impl === "arnold" ? smooth(Math.min(1, u * 2.2)) : 1;
        hands = both((s): LimbSpec => {
          const startP: V3 = impl === "arnold" ? mix([S(s) * 0.12, 0.27, 0.16], [S(s) * 0.31, 0.3, 0.06], turn) : [S(s) * 0.31, 0.3, 0.06];
          const press = impl === "arnold" ? smooth((u - 0.35) / 0.65) : u;
          const at = F.chest(mix(startP, [S(s) * 0.13, 0.87, 0.02], press));
          const palm = F.chestDir(impl === "arnold" ? norm(mix([0, 0.2, -1], [0, 0, 1], turn)) : [0, 0, 1]);
          return { at, pole: F.chestDir(norm(mix([S(s) * (impl === "arnold" ? 0.3 : 1), -1, impl === "arnold" ? 0.6 : -0.1], [S(s), -0.3, 0], press))), palm };
        });
        if (impl === "machine") {
          for (const s of ["l", "r"] as Side[]) {
            props.push(handle(`h${s}`, hands[s].at, [0, 0, 1], 0.14), { id: `lev${s}`, k: "cyl", a: [S(s) * 0.38, 0.95, -0.38], b: add(hands[s].at, [0, 0, -0.07]), rad: 0.025, m: "frame" });
          }
          props.push({ id: "tower", k: "box", c: [0, 1.0, -0.42], s: [0.7, 0.1, 0.1], m: "frame" });
        } else {
          props.push({ id: "dbl", k: "db", c: hands.l.at, d: F.chestDir(across(hands.l.palm!, [0, 1, 0])) }, { id: "dbr", k: "db", c: hands.r.at, d: F.chestDir(across(hands.r.palm!, [0, 1, 0])) });
        }
        props.push(
          { id: "seat", k: "box", c: [0, 0.43, 0.04], s: [0.36, 0.07, 0.4], m: "pad" },
          { id: "back", k: "box", c: [0, 0.86, -0.2], s: [0.32, 0.72, 0.07], r: [-0.08, 0, 0], m: "pad" },
          { id: "post", k: "box", c: [0, 0.2, -0.05], s: [0.08, 0.4, 0.08], m: "frame" },
          { id: "base", k: "box", c: [0, 0.03, -0.05], s: [0.5, 0.06, 0.7], m: "frame" },
        );
      }
      return { pose: { ...base, hands, neck, feet: seated ? feet({ stance: 0.22, z: 0.46, toe: 0.25 }) : feet({ stance: 0.15 }) }, props, u };
    },
    { view: "three" },
  );
}

/* ═══════════════════════════ RAISES ═══════════════════════════ */

export function raise(o: { kind?: "lateral" | "front" | "cable" | "rear" | "proneY" } = {}): Demo {
  const kind = o.kind ?? "lateral";
  if (kind === "rear" || kind === "proneY") {
    const proneY = kind === "proneY";
    const tilt = 38 * DEG;
    const base = proneY ? { root: prone(0.72, -0.18, tilt) } : { root: hingeRoot(1.22, 0.82, -0.36), lumbar: [0.02, 0, 0] as V3 };
    const F = torsoFrame(base);
    return demo(
      (t) => {
        const u = rep(t, 0.4);
        const head = F.chestDir([0, 1, 0]);
        const hands = both((s): LimbSpec => {
          const sh = F.chest(SHOULDER(s));
          const down: V3 = [S(s) * 0.08, -1, 0.06];
          const upDir: V3 = proneY ? norm(add(mul(head, 0.85), [S(s) * 0.55, 0.15, 0])) : [S(s) * 1, 0.05, -0.08];
          const dir = norm(mix(down, upDir, u));
          return { at: add(sh, mul(dir, 0.6)), pole: proneY ? [S(s), 0.5, -0.3] : [0, 1, -0.4], palm: proneY ? norm(mix([-S(s), 0, 0], [-S(s), -0.6, 0.3], u)) : norm(mix([-S(s), 0, 0], [0, -1, 0], u)) };
        });
        const props: Prop[] = [];
        if (proneY) {
          const padC = F.root([0, 0.36, 0.17]);
          props.push(
            { id: "pad", k: "box", c: padC, s: [0.3, 0.85, 0.07], r: [Math.PI / 2 - tilt, 0, 0], m: "pad" },
            { id: "leg", k: "cyl", a: [0, 0.05, padC[2] - 0.2], b: padC, rad: 0.03, m: "frame" },
            { id: "foot", k: "box", c: [0, 0.03, padC[2] - 0.2], s: [0.5, 0.06, 0.6], m: "frame" },
          );
        }
        for (const s of ["l", "r"] as Side[]) {
          const armDir = norm(sub(hands[s].at, F.chest(SHOULDER(s))));
          props.push({ id: `db${s}`, k: "db", c: hands[s].at, d: across(hands[s].palm!, armDir), size: proneY ? 0.7 : 0.85 });
        }
        return { pose: { ...base, hands, feet: proneY ? feet({ stance: 0.17, z: -0.62 }) : feet({ stance: 0.15, toe: 0.25 }), neck: [-0.45, 0, 0], protract: lerp(0.3, -0.6, u) }, props, u };
      },
      { view: proneY ? "three" : "rear" },
    );
  }
  const cable = kind === "cable";
  const base = { root: cable ? { p: [0.03, BODY.standY - 0.01, 0] as V3, r: [0.05, 0, -0.07] as V3 } : standing() };
  const F = torsoFrame(base);
  return demo(
    (t) => {
      const u = rep(t, 0.4);
      const hands = both((s): LimbSpec => {
        if (cable && s === "r") return { at: [-0.52, 1.12, 0.02], pole: [-0.3, -1, -0.3], palm: [-1, 0, 0] };
        const down: V3 = cable ? [-0.3, -1, 0.12] : [S(s) * 0.15, -1, 0.06];
        const upDir: V3 = kind === "front" ? [S(s) * 0.12, 0.08, 1] : [S(s) * 1, -0.04, 0.12];
        const dir = norm(mix(down, upDir, u));
        const palm: V3 = kind === "front" ? norm(mix([0, 0, -1], [0, -1, 0], u)) : norm(mix([-S(s), 0, 0.1], [0, -1, 0], u));
        return { at: add(SHOULDER(s), mul(dir, 0.6)), pole: kind === "front" ? [S(s) * 0.4, 1, 0] : [0, 0.4, -1], palm, space: "chest" };
      });
      const props: Prop[] = [];
      if (cable) {
        const g = F.chest(hands.l.at);
        props.push(...cableTower("ct", [-0.62, 0.14, 0.05], g, { postX: -0.68 }), handle("h", g, [0, 0, 1], 0.12));
      } else {
        for (const s of ["l", "r"] as Side[]) {
          const armDir = norm(sub(hands[s].at, SHOULDER(s)));
          props.push({ id: `db${s}`, k: "db", c: F.chest(hands[s].at), d: across(hands[s].palm!, armDir), size: 0.85 });
        }
      }
      return { pose: { ...base, hands, feet: feet({ stance: cable ? 0.16 : 0.14 }), shrug: lerp(0, 0.15, u) }, props, u };
    },
    { view: kind === "front" ? "side" : "front" },
  );
}

/** Barbell upright row. */
export function uprightRow(): Demo {
  const base = { root: standing() };
  const F = torsoFrame(base);
  return demo(
    (t) => {
      const u = rep(t, 0.38);
      const c = F.chest(mix([0, -0.38, 0.13], [0, 0.22, 0.14], u));
      const hands = gripBar(c, 0.13, { pole: (s) => [S(s) * 1, 0.6, -0.3], palm: [0, 0, -1], flex: lerp(0, 0.5, u) });
      return { pose: { ...base, hands, feet: feet({ stance: 0.14 }), shrug: lerp(0, 0.3, u) }, props: [{ id: "bar", k: "bar", c, len: 1.6, plates: 0.17 }], u };
    },
    { view: "front" },
  );
}

/** Cable face pull with a rope. */
export function facePull(): Demo {
  const base = { root: hingeRoot(-0.08, BODY.standY - 0.03, 0.02) };
  const F = torsoFrame(base);
  return demo(
    (t) => {
      const u = rep(t, 0.36);
      const hands = both((s): LimbSpec => ({ at: F.chest(mix([S(s) * 0.05, 0.32, 0.6], [S(s) * 0.25, 0.4, 0.1], u)), pole: F.chestDir(norm(mix([S(s) * 0.5, -0.6, -0.4], [S(s), 0.1, -0.6], u))), palm: F.chestDir(norm(mix([-S(s), 0, 0.2], [-S(s) * 0.3, 0, 1], u))) }));
      const pulley: V3 = [0, 1.72, 1.02];
      const knot = add(pulley, mul(norm(sub(mix(hands.l.at, hands.r.at, 0.5), pulley)), 0.32));
      const props: Prop[] = [
        ...cableTower("ct", pulley, knot),
        { id: "rl", k: "cyl", a: knot, b: hands.l.at, rad: 0.011, m: "rope" },
        { id: "rr", k: "cyl", a: knot, b: hands.r.at, rad: 0.011, m: "rope" },
      ];
      return { pose: { ...base, hands, feet: feet({ stance: 0.15, zl: 0.15, zr: -0.12 }), protract: lerp(0.4, -0.7, u) }, props, u };
    },
    { view: "three" },
  );
}

/* ═══════════════════════════ ARMS ═══════════════════════════ */

type CurlSetup = "standing" | "preacher" | "concentration" | "incline" | "spider";

/** Biceps curls: standing (barbell, dumbbell, hammer, reverse, EZ, cable) and supported variations. */
export function curl(o: { implement?: "barbell" | "dumbbell" | "ez" | "cable"; grip?: "sup" | "neutral" | "pron"; alternate?: boolean; setup?: CurlSetup } = {}): Demo {
  const impl = o.implement ?? "barbell";
  const grip = o.grip ?? "sup";
  const setup = o.setup ?? "standing";
  const seatedRoot = { p: [0, 0.56, 0] as V3, r: [0, 0, 0] as V3 };
  const base =
    setup === "preacher"
      ? { root: { p: [0, 0.6, 0] as V3, r: [0.3, 0, 0] as V3 } }
      : setup === "concentration"
        ? { root: { p: [0, 0.56, 0] as V3, r: [0.75, 0, 0] as V3 }, lumbar: [0.15, 0, 0] as V3 }
        : setup === "incline"
          ? { root: { p: add([0, 0.46, -0.02], mul([0, Math.cos(-0.6), Math.sin(-0.6)], 0.134)) as V3, r: [-0.6 - 0 * DEG, 0, 0] as V3 } }
          : setup === "spider"
            ? { root: prone(0.74, -0.2, 45 * DEG) }
            : { root: setup === "standing" ? standing() : seatedRoot };
  const F = torsoFrame(base);
  // forearm direction for flexion th (world or chest space depending on setup), and the elbow position
  const arm = (s: Side, th: number): { at: V3; palm: V3 } => {
    let E: V3;
    let f: (x: number) => V3;
    if (setup === "standing") {
      E = F.chest(add(SHOULDER(s), [S(s) * 0.012, -0.296, 0.045]));
      f = (x) => F.chestDir([0, -Math.cos(x), Math.sin(x)]);
    } else if (setup === "preacher") {
      const u0 = norm([S(s) * 0.05, -0.62, 0.78]);
      E = F.chest(add(SHOULDER(s), mul(u0, BODY.upperArm)));
      f = (x) => F.chestDir(rotX(u0, -x));
    } else if (setup === "spider" || setup === "incline") {
      const sh = F.chest(SHOULDER(s));
      E = add(sh, [S(s) * 0.02, -BODY.upperArm, setup === "incline" ? -0.02 : 0.03]);
      f = (x) => [0, -Math.cos(x), Math.sin(x)];
    } else {
      // concentration: right arm braced on the inner thigh
      const sh = F.chest(SHOULDER(s));
      E = add(sh, [S(s) * 0.03, -BODY.upperArm, 0.02]);
      f = (x) => norm([-S(s) * 0.25 * Math.sin(x), -Math.cos(x), -0.35 * Math.sin(x)]);
    }
    const dir = f(th);
    const sup = flexSide(f, th);
    const palm: V3 = grip === "sup" ? sup : grip === "pron" ? mul(sup, -1) : setup === "standing" ? F.chestDir([-S(s), 0, 0]) : [-S(s), 0, 0];
    return { at: add(E, mul(dir, FORE)), palm };
  };
  const range: [number, number] = setup === "preacher" ? [0.15, 2.0] : setup === "spider" ? [0.05, 2.1] : setup === "incline" ? [0.05, 2.3] : [0.12, 2.35];
  return demo(
    (t) => {
      let u: number;
      const props: Prop[] = [];
      const active = (s: Side) => setup !== "concentration" || s === "r";
      let uL: number;
      let uR: number;
      if (impl === "dumbbell" && o.alternate) {
        const a = alt(t);
        u = a.u;
        uL = a.side === "l" ? a.u : 0;
        uR = a.side === "r" ? a.u : 0;
      } else {
        u = rep(t, 0.36);
        uL = uR = u;
      }
      const hands = both((s): LimbSpec => {
        if (!active(s)) return { at: F.chest([0.2, -0.2, 0.42]), pole: [0.5, 0, -1], palm: [0, -1, 0] };
        const k = s === "l" ? uL : uR;
        const r = arm(s, lerp(range[0], range[1], k));
        return { at: r.at, pole: setup === "standing" ? F.chestDir([S(s) * 0.15, 0, -1]) : setup === "preacher" ? F.chestDir([S(s) * 0.2, -1, 0]) : [S(s) * 0.15, 0.1, -1], palm: r.palm };
      });
      const one = impl === "dumbbell" || setup === "concentration" || setup === "incline";
      if (one) {
        for (const s of ["l", "r"] as Side[]) {
          if (!active(s)) continue;
          const dirArm = norm(sub(hands[s].at, F.chest(SHOULDER(s))));
          props.push({ id: `db${s}`, k: "db", c: hands[s].at, d: grip === "neutral" ? across(hands[s].palm!, dirArm) : norm(sub(hands.l.at, hands.r.at)), size: 0.85 });
        }
      } else {
        const c = mix(hands.l.at, hands.r.at, 0.5);
        const d = norm(sub(hands.l.at, hands.r.at));
        if (impl === "cable") props.push({ id: "bar", k: "bar", c, d, len: 0.5, plates: 0 }, ...cableTower("ct", [0, 0.12, 0.62], c));
        else props.push({ id: "bar", k: "bar", c, d, len: impl === "ez" ? 1.25 : 1.5, plates: 0.13, ez: impl === "ez" });
      }
      if (setup === "preacher") {
        const padC = F.chest([0, 0.02, 0.3]);
        props.push(
          { id: "pad", k: "box", c: padC, s: [0.46, 0.06, 0.36], r: [0.95, 0, 0], m: "pad" },
          { id: "pp", k: "cyl", a: [0, 0.05, padC[2]], b: add(padC, [0, -0.08, -0.04]), rad: 0.03, m: "frame" },
          { id: "seat", k: "box", c: [0, 0.45, -0.02], s: [0.34, 0.07, 0.34], m: "pad" },
          { id: "base", k: "box", c: [0, 0.03, 0.1], s: [0.5, 0.06, 0.8], m: "frame" },
        );
      } else if (setup === "incline") props.push(...bench("bench", { z: 0.1, back: 55, length: 0.85 }));
      else if (setup === "spider") {
        const padC = F.root([0, 0.36, 0.17]);
        props.push(
          { id: "pad", k: "box", c: padC, s: [0.3, 0.85, 0.07], r: [Math.PI / 2 - 45 * DEG, 0, 0], m: "pad" },
          { id: "leg", k: "cyl", a: [0, 0.05, padC[2] - 0.2], b: padC, rad: 0.03, m: "frame" },
          { id: "foot", k: "box", c: [0, 0.03, padC[2] - 0.2], s: [0.5, 0.06, 0.6], m: "frame" },
        );
      } else if (setup === "concentration") props.push(...bench("bench", { z: 0.12, length: 1.0 }));
      const legs =
        setup === "standing"
          ? feet({ stance: 0.12 })
          : setup === "spider"
            ? feet({ stance: 0.17, z: -0.64 })
            : setup === "concentration"
              ? feet({ stance: 0.36, z: 0.42, toe: 0.55 })
              : feet({ stance: 0.2, z: setup === "incline" ? 0.5 : 0.44, toe: 0.25 });
      return { pose: { ...base, hands, feet: legs, neck: setup === "concentration" ? [-0.25, 0, 0] : setup === "spider" ? [-0.4, 0, 0] : [0, 0, 0] }, props, u };
    },
    { view: setup === "standing" ? "three" : "side", period: o.alternate ? 4.4 : 3, end: o.alternate ? 0.26 : undefined },
  );
}

/** Cable pushdown: rope, single handle or straight bar. */
export function pushdown(o: { attach?: "rope" | "single" | "bar" } = {}): Demo {
  const att = o.attach ?? "rope";
  const base = { root: hingeRoot(0.14, BODY.standY - 0.02, -0.03) };
  const F = torsoFrame(base);
  return demo(
    (t) => {
      const u = rep(t, 0.36, 0.07, 0.08);
      const th = lerp(1.75, 0.08, u);
      const hands = both((s): LimbSpec => {
        if (att === "single" && s === "l") return { at: F.chest([0.21, -0.24, 0.1]), pole: [0.6, 0, -1], palm: [-1, 0, 0] };
        const E = add(SHOULDER(s), [S(s) * 0.01, -0.296, 0.04]);
        const f = (x: number): V3 => [att === "rope" ? S(s) * 0.12 * (1 - Math.cos(x)) * 0 + S(s) * 0.1 * u : 0, -Math.cos(x), Math.sin(x)];
        const sup = flexSide(f, th);
        const palm = att === "rope" ? [-S(s), 0, 0] as V3 : mul(sup, -1);
        return { at: add(E, mul(norm(f(th)), FORE)), pole: [S(s) * 0.12, 0, -1], palm, space: "chest" };
      });
      const gl = F.chest(hands.l.at);
      const gr = F.chest(hands.r.at);
      const pulley: V3 = [0, 2.08, 0.5];
      const props: Prop[] = [];
      if (att === "rope") {
        const knot = add(mix(gl, gr, 0.5), [0, 0.18, 0.02]);
        props.push(...cableTower("ct", pulley, knot), { id: "rl", k: "cyl", a: knot, b: gl, rad: 0.011, m: "rope" }, { id: "rr", k: "cyl", a: knot, b: gr, rad: 0.011, m: "rope" });
      } else if (att === "single") props.push(...cableTower("ct", pulley, gr), handle("h", gr, [1, 0, 0], 0.12));
      else {
        const c = mix(gl, gr, 0.5);
        props.push(...cableTower("ct", pulley, c), { id: "bar", k: "bar", c, len: 0.55, plates: 0 });
      }
      return { pose: { ...base, hands, feet: feet({ stance: 0.15 }) }, props, u };
    },
    { view: "three", period: 3 },
  );
}

/** Overhead triceps extension: seated dumbbell (two hands) or cable facing away. */
export function overheadExt(o: { implement?: "dumbbell" | "cable" } = {}): Demo {
  const cable = o.implement === "cable";
  const base = cable ? { root: hingeRoot(0.42, BODY.standY - 0.06, -0.05) } : { root: { p: [0, 0.56, 0] as V3, r: [-0.04, 0, 0] as V3 } };
  const F = torsoFrame(base);
  return demo(
    (t) => {
      const u = rep(t, 0.4);
      const th = cable ? lerp(2.2, 0.08, u) : lerp(0.08, 2.25, u);
      const hands = both((s): LimbSpec => {
        const up0: V3 = cable ? norm([S(s) * 0.1, 0.92, 0.42]) : norm([-S(s) * 0.22, 1, 0.08]);
        const f = (x: number) => rotX(up0, -x);
        const at = armPoint(SHOULDER(s), up0, f(th));
        const c: V3 = cable ? at : add(at, [-S(s) * (at[0] * S(s) - 0.035) * 1, 0, 0]);
        return { at: c, pole: cable ? [S(s) * 0.3, 1, 0.2] : [S(s) * 0.2, 1, 0.3], palm: [-S(s), 0, 0], space: "chest" };
      });
      const gl = F.chest(hands.l.at);
      const gr = F.chest(hands.r.at);
      const c = mix(gl, gr, 0.5);
      const props: Prop[] = [];
      if (cable) {
        const pulley: V3 = [0, 1.7, -0.75];
        const knot = add(c, mul(norm(sub(pulley, c)), 0.2));
        props.push(...cableTower("ct", pulley, knot), { id: "rl", k: "cyl", a: knot, b: gl, rad: 0.011, m: "rope" }, { id: "rr", k: "cyl", a: knot, b: gr, rad: 0.011, m: "rope" });
      } else {
        const fdir = norm(sub(c, F.chest([0, BODY.shoulder[1] + 0.3, 0])));
        props.push({ id: "db", k: "db", c: add(c, mul(fdir, 0.07)), d: fdir, size: 1.25 });
        props.push(
          { id: "seat", k: "box", c: [0, 0.43, 0.04], s: [0.36, 0.07, 0.4], m: "pad" },
          { id: "back", k: "box", c: [0, 0.8, -0.2], s: [0.32, 0.6, 0.07], r: [-0.06, 0, 0], m: "pad" },
          { id: "post", k: "box", c: [0, 0.2, -0.05], s: [0.08, 0.4, 0.08], m: "frame" },
          { id: "base", k: "box", c: [0, 0.03, -0.05], s: [0.5, 0.06, 0.7], m: "frame" },
        );
      }
      return { pose: { ...base, hands, feet: cable ? feet({ stance: 0.15, zl: 0.28, zr: -0.15 }) : feet({ stance: 0.22, z: 0.46 }), neck: [cable ? -0.2 : 0.1, 0, 0] }, props, u };
    },
    { view: cable ? "side" : "three" },
  );
}

/** Lying EZ-bar skull crusher. */
export function skullCrusher(): Demo {
  const { base, F, legs, props: bp } = benchBody(0);
  return demo(
    (t) => {
      const u = rep(t, 0.42);
      const th = lerp(0.04, 1.75, u);
      const up0 = norm([0, 0.28, 1]);
      const hands = both((s): LimbSpec => {
        const f = (x: number) => rotX(up0, -x);
        const sh = add(SHOULDER(s), [-S(s) * 0.05, 0, 0]);
        return { at: armPoint(sh, add(up0, [-S(s) * 0.12, 0, 0]), f(th)), pole: [S(s) * 0.15, -0.3, 1], palm: mul(flexSide(f, th), -1), space: "chest" };
      });
      const gl = F.chest(hands.l.at);
      const gr = F.chest(hands.r.at);
      return { pose: { ...base, hands, feet: legs }, props: [...bp, { id: "bar", k: "bar", c: mix(gl, gr, 0.5), d: norm(sub(gl, gr)), len: 1.25, plates: 0.13, ez: true }], u };
    },
    { view: "side" },
  );
}

/** Bench dips (hands on a bench behind). */
export function benchDip(): Demo {
  return demo(
    (t) => {
      const u = rep(t, 0.42);
      const root: PoseSpec["root"] = { p: [0, lerp(0.57, 0.33, u), lerp(-0.05, -0.1, u)], r: [-0.06, 0, 0] };
      const hands = both((s) => flatHand([S(s) * 0.21, 0.475, -0.27], [0, 0, 1], [S(s) * 0.15, 0.2, -1]));
      const props: Prop[] = [
        { id: "pad", k: "box", c: [0, 0.41, -0.33], s: [1.1, 0.07, 0.3], m: "pad" },
        { id: "l1", k: "box", c: [-0.4, 0.19, -0.33], s: [0.07, 0.38, 0.07], m: "frame" },
        { id: "l2", k: "box", c: [0.4, 0.19, -0.33], s: [0.07, 0.38, 0.07], m: "frame" },
      ];
      return { pose: { root, hands, feet: both((s): LimbSpec => ({ at: [S(s) * 0.13, BODY.ankle, 0.5], pole: [S(s) * 0.1, 1, 0.5] })), neck: [0.05, 0, 0] }, props, u };
    },
    { view: "three" },
  );
}

/** Triceps kickback with knee and hand on a bench (right arm works). */
export function kickback(): Demo {
  const base = { root: { p: [0.02, 0.86, -0.05] as V3, r: [1.38, 0, 0] as V3 } };
  const F = torsoFrame(base);
  return demo(
    (t) => {
      const u = rep(t, 0.36);
      const sh = F.chest(SHOULDER("r"));
      const upper = norm([0.02, 0.12, -1]);
      const th = lerp(1.55, 0.04, u);
      const f = (x: number) => norm(rotX(upper, -x));
      const at = armPoint(sh, upper, f(th));
      const rH: LimbSpec = { at, pole: [0, 1, 0.2], palm: [1, 0, 0] };
      const lH = flatHand([0.17, 0.475, F.chest(SHOULDER("l"))[2] + 0.02], [0, 0, 1], [0.3, 0.2, -1]);
      const legs = {
        l: { at: [0.13, 0.52, -0.46] as V3, pole: [0, -1, 0.2] as V3, fwd: [0, -0.3, -1] as V3, plant: false, flex: 0.6 },
        r: { at: [-0.3, BODY.ankle, -0.02] as V3, pole: [-0.4, 0, 1] as V3, fwd: [-0.2, 0, 1] as V3 },
      };
      return { pose: { ...base, hands: { l: lH, r: rH }, feet: legs, neck: [-0.5, 0, 0] }, props: [...bench("bench", { x: 0.15, z: 0.62, length: 1.2 }), { id: "db", k: "db", c: at, d: [0, 0, 1], size: 0.8 }], u };
    },
    { view: "side" },
  );
}

/** Seated triceps extension machine (upper arms on a pad, forearms press down). */
export function machineTriExt(): Demo {
  const base = { root: { p: [0, 0.58, 0] as V3, r: [0.12, 0, 0] as V3 } };
  const F = torsoFrame(base);
  return demo(
    (t) => {
      const u = rep(t, 0.38);
      const th = lerp(1.9, 0.1, u);
      const up0 = norm([0, -0.5, 0.86]);
      const hands = both((s): LimbSpec => {
        const f = (x: number) => rotX(up0, -x);
        return { at: armPoint(SHOULDER(s), add(up0, [S(s) * 0.05, 0, 0]), f(th)), pole: [S(s) * 0.1, -1, -0.2], palm: [-S(s), 0, 0], space: "chest" };
      });
      const padC = F.chest([0, 0.06, 0.26]);
      const props: Prop[] = [
        { id: "pad", k: "box", c: padC, s: [0.5, 0.06, 0.3], r: [0.55, 0, 0], m: "pad" },
        { id: "pp", k: "cyl", a: [0, 0.05, padC[2]], b: add(padC, [0, -0.06, 0]), rad: 0.03, m: "frame" },
        { id: "seat", k: "box", c: [0, 0.45, -0.02], s: [0.36, 0.07, 0.36], m: "pad" },
        { id: "base", k: "box", c: [0, 0.03, 0.1], s: [0.6, 0.06, 0.9], m: "frame" },
      ];
      for (const s of ["l", "r"] as Side[]) {
        const g = F.chest(hands[s].at);
        props.push(handle(`h${s}`, g, [0, 1, 0], 0.12), { id: `lev${s}`, k: "cyl", a: add(F.chest([S(s) * 0.3, 0.02, 0.28]), [0, 0, 0]), b: g, rad: 0.02, m: "frame" });
      }
      return { pose: { ...base, hands, feet: feet({ stance: 0.2, z: 0.46 }) }, props, u };
    },
    { view: "side" },
  );
}

void [REACH, ease];
