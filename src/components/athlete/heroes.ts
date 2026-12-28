/**
 * Hero athletes for the site-wide particle sculpture: the skinned athlete is posed, baked and its
 * surface sampled into the same particle format the background scene uses.
 */
import * as THREE from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import type { AthleteKind } from "@/lib/types";
import { Athlete, loadBody } from "./body";
import { S, SHOULDER, add, armPoint, both, feet, flexSide, gripBar, hingeRoot, norm, standing, type Frame } from "./kit";
import { makeDemo } from "./patterns";
import { PropSet, type Prop } from "./props";
import { BODY, torsoFrame, type LimbSpec, type PoseSpec, type V3 } from "./rig";

function physique(): Frame {
  const hands = both((s): LimbSpec => {
    const up: V3 = [S(s), 0.18, 0.05];
    const f = (x: number): V3 => norm([S(s) * Math.cos(x) * 0.2, Math.sin(x), 0.12]);
    return { at: armPoint(SHOULDER(s), up, f(1.35)), pole: [S(s) * 0.3, -1, 0], palm: flexSide(f, 1.35), space: "chest" };
  });
  return { pose: { root: standing(-0.01), chest: [-0.06, 0, 0], hands, feet: feet({ stance: 0.2, toe: 0.3 }), protract: -0.4 }, props: [], u: 1 };
}

function overhead(): Frame {
  const root = standing(-0.02);
  const F = torsoFrame({ root });
  const c = F.chest([0, 0.82, 0.02]);
  return { pose: { root, hands: gripBar(c, 0.55, { pole: (s) => [S(s), -0.3, 0], palm: [0, 0, 1] }), feet: feet({ stance: 0.2, toe: 0.3 }), shrug: 0.5 }, props: [{ id: "bar", k: "bar", c }], u: 1 };
}

function sprint(): Frame {
  const root: PoseSpec["root"] = { p: [0, BODY.standY + 0.02, 0], r: [0.22, 0, 0] };
  return {
    pose: {
      root,
      hands: {
        l: { at: [0.22, -0.3, -0.32], pole: [0.2, 0.3, -1], palm: [-1, 0, 0], space: "chest" },
        r: { at: [-0.16, 0.12, 0.36], pole: [-0.2, -1, -0.3], palm: [1, 0, 0], space: "chest" },
      },
      feet: {
        l: { at: [0.09, -0.4, 0.38], pole: [0, 0.3, 1], space: "root", plant: false, flex: 0.2 },
        r: { at: [-0.09, -0.78, -0.36], pole: [0, 0, 1], space: "root", plant: false, flex: 0.7 },
      },
      neck: [-0.2, 0, 0],
    },
    props: [],
    u: 1,
  };
}

function hybrid(): Frame {
  const root = hingeRoot(1.0, 0.78, -0.2);
  const hands = both((s): LimbSpec => ({ at: [S(s) * 0.26, 0.98, 0.62], pole: [S(s) * 0.5, -1, -0.2], palm: [-S(s), 0, 0] }));
  const props: Prop[] = [
    { id: "sled", k: "box", c: [0, 0.18, 1.0], s: [0.7, 0.3, 0.5], m: "frame" },
    { id: "pl", k: "plate", c: [0, 0.4, 1.05], d: [0, 1, 0], rad: 0.22, w: 0.06 },
    ...(["l", "r"] as const).map((s): Prop => ({ id: `pole${s}`, k: "cyl", a: [S(s) * 0.26, 0.25, 0.95], b: add(hands[s].at, [0, 0.04, 0.02]), rad: 0.02, m: "steel" })),
  ];
  return {
    pose: {
      root,
      hands,
      feet: {
        l: { at: [0.11, BODY.ankle, 0.16], pole: [0.1, 0, 1], fwd: [0, 0, 1] },
        r: { at: [-0.11, 0.13, -0.62], pole: [0, -0.2, 1], fwd: [0, -0.4, 1], plant: true, flex: 0.8 },
      },
      neck: [-0.5, 0, 0],
    },
    props,
    u: 1,
  };
}

function jump(): Frame {
  return {
    pose: {
      root: { p: [0, BODY.standY + 0.24, 0], r: [-0.05, 0, 0] },
      chest: [-0.08, 0, 0],
      hands: both((s): LimbSpec => ({ at: [S(s) * 0.3, 0.84, 0.12], pole: [S(s), 0, 0], palm: [-S(s) * 0.4, 0, 1], space: "chest" })),
      feet: both((s): LimbSpec => ({ at: [S(s) * 0.12, -BODY.thigh - BODY.shin + 0.02, -0.03], pole: [0, 0, 1], space: "root", plant: false, flex: 0.85 })),
      neck: [-0.15, 0, 0],
    },
    props: [],
    u: 1,
  };
}

function deadlift(): Frame {
  return makeDemo("hinge").frame(0.24);
}

export const HERO_POSES: Record<AthleteKind, () => Frame> = {
  physique,
  overhead,
  sprint,
  hybrid,
  jump,
  deadlift,
  yoga: () => ({ ...makeDemo("yoga", { pose: "tree" }).frame(0.5), props: [] }),
  marathon: () => makeDemo("run", { kind: "strides" }).frame(0.25),
};

export interface ParticleShape {
  positions: Float32Array;
  tone: Float32Array;
}

/** Pose the athlete and sample its surface (and any equipment) into a normalised particle shape. */
export async function athleteShape(kind: AthleteKind, count: number, seed = 1): Promise<ParticleShape> {
  const data = await loadBody();
  const ath = new Athlete(data);
  const fr = HERO_POSES[kind]();
  ath.setPose(fr.pose);
  ath.group.updateMatrixWorld(true);
  ath.mesh.skeleton.update();
  // bake the skinned pose into a plain mesh
  const src = data.geometry;
  const n = src.getAttribute("position").count;
  const pos = new Float32Array(n * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    ath.mesh.getVertexPosition(i, v);
    v.applyMatrix4(ath.mesh.matrixWorld);
    pos.set([v.x, v.y, v.z], i * 3);
  }
  const baked = new THREE.BufferGeometry();
  baked.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  baked.setIndex(src.getIndex());
  baked.computeVertexNormals();
  const meshes: THREE.Mesh[] = [new THREE.Mesh(baked)];
  const props = new PropSet();
  props.sync(fr.props);
  props.group.updateMatrixWorld(true);
  props.group.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !m.visible) return;
    const g = m.geometry.clone().applyMatrix4(m.matrixWorld);
    meshes.push(new THREE.Mesh(g));
  });
  const samplers = meshes.map((m) => {
    const s = new MeshSurfaceSampler(m);
    (s as unknown as { randomFunction: () => number }).randomFunction = rng(seed);
    return s.build();
  });
  const areas = samplers.map((s) => (s as unknown as { distribution: Float32Array }).distribution.at(-1) ?? 0);
  const total = areas.reduce((a, b) => a + b, 0) || 1;
  const pts = new Float32Array(count * 3);
  const nrm = new Float32Array(count * 3);
  const p = new THREE.Vector3();
  const nv = new THREE.Vector3();
  let k = 0;
  samplers.forEach((s, i) => {
    const share = i === samplers.length - 1 ? count - k : Math.round((areas[i] / total) * count);
    for (let j = 0; j < share && k < count; j++, k++) {
      s.sample(p, nv);
      pts.set([p.x, p.y, p.z], k * 3);
      nrm.set([nv.x, nv.y, nv.z], k * 3);
    }
  });
  meshes.forEach((m, i) => i > 0 && m.geometry.dispose());
  baked.dispose();
  ath.dispose();
  props.dispose();

  const box = new THREE.Box3().setFromArray(pts);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const sc = 2 / Math.max(size.x, size.y, size.z);
  const light = new THREE.Vector3(0.45, 0.75, 0.5).normalize();
  const tone = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    pts[i * 3] = (pts[i * 3] - center.x) * sc;
    pts[i * 3 + 1] = (pts[i * 3 + 1] - center.y) * sc;
    pts[i * 3 + 2] = (pts[i * 3 + 2] - center.z) * sc;
    const nx = nrm[i * 3], ny = nrm[i * 3 + 1], nz = nrm[i * 3 + 2];
    tone[i * 2] = 0.2 + 0.8 * Math.max(0, nx * light.x + ny * light.y + nz * light.z);
    tone[i * 2 + 1] = 1 - Math.abs(nz);
  }
  return { positions: pts, tone };
}

function rng(seed: number) {
  let t = seed >>> 0 || 1;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
