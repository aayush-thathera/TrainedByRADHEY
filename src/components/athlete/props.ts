/**
 * Gym equipment for the exercise demonstrations. Patterns describe equipment as a flat list of props each frame;
 * PropSet keeps a pool of meshes and only updates transforms (geometry is rebuilt only when a prop's shape changes).
 */

import * as THREE from "three";
import type { V3 } from "./rig";

export type PropMat = "steel" | "frame" | "pad" | "plate" | "accent" | "rubber" | "ball" | "rope" | "floor";

export type Prop =
  | { id: string; k: "bar"; c: V3; d?: V3; len?: number; plates?: number; ez?: boolean }
  | { id: string; k: "db"; c: V3; d?: V3; size?: number }
  | { id: string; k: "kb"; c: V3; up?: V3 }
  | { id: string; k: "box"; c: V3; s: V3; r?: V3; m?: PropMat }
  | { id: string; k: "cyl"; a: V3; b: V3; rad: number; m?: PropMat }
  | { id: string; k: "ball"; c: V3; rad: number; m?: PropMat }
  | { id: string; k: "plate"; c: V3; d: V3; rad: number; w?: number }
  | { id: string; k: "line"; a: V3; b: V3 }
  | { id: string; k: "tube"; pts: V3[]; rad: number; m?: PropMat }
  | { id: string; k: "wheel"; c: V3; d?: V3 };

const MATS: Record<PropMat, () => THREE.Material> = {
  steel: () => new THREE.MeshStandardMaterial({ color: "#c9ccd2", metalness: 0.92, roughness: 0.26 }),
  frame: () => new THREE.MeshStandardMaterial({ color: "#2a2a30", metalness: 0.65, roughness: 0.4 }),
  pad: () => new THREE.MeshPhysicalMaterial({ color: "#151517", roughness: 0.62, clearcoat: 0.35, clearcoatRoughness: 0.5 }),
  plate: () => new THREE.MeshStandardMaterial({ color: "#121212", roughness: 0.55, metalness: 0.1 }),
  accent: () => new THREE.MeshStandardMaterial({ color: "#ff6b00", roughness: 0.4, metalness: 0.2, emissive: "#ff4a00", emissiveIntensity: 0.25 }),
  rubber: () => new THREE.MeshStandardMaterial({ color: "#0c0c0c", roughness: 0.9 }),
  ball: () => new THREE.MeshPhysicalMaterial({ color: "#34343c", roughness: 0.38, clearcoat: 0.6 }),
  rope: () => new THREE.MeshStandardMaterial({ color: "#3b3b3e", roughness: 0.92 }),
  floor: () => new THREE.MeshStandardMaterial({ color: "#1a1a1d", roughness: 0.85 }),
};

class MatBank {
  private cache = new Map<PropMat, THREE.Material>();
  get(m: PropMat) {
    let v = this.cache.get(m);
    if (!v) this.cache.set(m, (v = MATS[m]()));
    return v;
  }
  dispose() {
    this.cache.forEach((m) => m.dispose());
  }
}

const unitBox = new THREE.BoxGeometry(1, 1, 1);
const unitCyl = new THREE.CylinderGeometry(1, 1, 1, 20, 1);
const unitSphere = new THREE.SphereGeometry(1, 28, 18);
const plateGeo = new THREE.CylinderGeometry(1, 1, 1, 40, 1);
const ringGeo = new THREE.TorusGeometry(0.62, 0.035, 8, 40);

const Y = new THREE.Vector3(0, 1, 0);
const X = new THREE.Vector3(1, 0, 0);
const tv = new THREE.Vector3();
const tv2 = new THREE.Vector3();

function cylMesh(mat: THREE.Material, r: number, len: number, x = 0) {
  const m = new THREE.Mesh(unitCyl, mat);
  m.scale.set(r, len, r);
  m.rotation.z = Math.PI / 2;
  m.position.x = x;
  return m;
}

function buildBar(bank: MatBank, len = 2.2, plates = 0.225, ez = false) {
  const g = new THREE.Group();
  const steel = bank.get("steel");
  const sleeve = ez ? 0.2 : 0.42;
  const shaft = len - sleeve * 2;
  g.add(cylMesh(steel, 0.0135, shaft));
  for (const s of [-1, 1]) {
    g.add(cylMesh(steel, 0.035, 0.02, s * (shaft / 2 + 0.01)));
    g.add(cylMesh(steel, ez ? 0.017 : 0.025, sleeve, s * (shaft / 2 + 0.02 + sleeve / 2)));
    if (plates > 0) {
      const w = plates > 0.18 ? 0.06 : 0.035;
      const n = plates > 0.18 ? 2 : 1;
      for (let i = 0; i < n; i++) {
        const x = s * (shaft / 2 + 0.03 + w / 2 + i * (w + 0.004));
        const p = new THREE.Mesh(plateGeo, bank.get("plate"));
        p.scale.set(plates, w, plates);
        p.rotation.z = Math.PI / 2;
        p.position.x = x;
        g.add(p);
        if (i === 0) {
          const ring = new THREE.Mesh(ringGeo, bank.get("accent"));
          ring.scale.setScalar(plates);
          ring.rotation.y = Math.PI / 2;
          ring.position.x = x + s * (w / 2 + 0.001);
          g.add(ring);
        }
      }
    }
  }
  return g;
}

function buildDumbbell(bank: MatBank, size = 1) {
  const g = new THREE.Group();
  g.add(cylMesh(bank.get("steel"), 0.016, 0.14));
  for (const s of [-1, 1]) {
    const head = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 6), bank.get("plate"));
    head.scale.set(0.05 * size, 0.075 * size, 0.05 * size);
    head.rotation.z = Math.PI / 2;
    head.position.x = s * (0.07 + 0.0375 * size);
    g.add(head);
    const cap = cylMesh(bank.get("accent"), 0.022 * size, 0.004, s * (0.07 + 0.075 * size + 0.002));
    g.add(cap);
  }
  return g;
}

function buildKettlebell(bank: MatBank) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(unitSphere, bank.get("plate"));
  body.scale.set(0.1, 0.092, 0.1);
  body.position.y = -0.135;
  g.add(body);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.013, 10, 24, Math.PI), bank.get("plate"));
  handle.position.y = -0.055;
  g.add(handle);
  const grip = cylMesh(bank.get("plate"), 0.013, 0.11);
  g.add(grip);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.006, 6, 32), bank.get("accent"));
  band.rotation.x = Math.PI / 2;
  band.position.y = -0.135;
  g.add(band);
  return g;
}

function buildWheel(bank: MatBank) {
  const g = new THREE.Group();
  const w = new THREE.Mesh(plateGeo, bank.get("plate"));
  w.scale.set(0.09, 0.06, 0.09);
  w.rotation.z = Math.PI / 2;
  g.add(w);
  const ring = new THREE.Mesh(ringGeo, bank.get("accent"));
  ring.scale.setScalar(0.09);
  ring.rotation.y = Math.PI / 2;
  ring.position.x = 0.031;
  g.add(ring);
  g.add(cylMesh(bank.get("steel"), 0.012, 0.34));
  for (const s of [-1, 1]) g.add(cylMesh(bank.get("rubber"), 0.02, 0.1, s * 0.12));
  return g;
}

interface Slot {
  key: string;
  obj: THREE.Object3D;
}

function shapeKey(p: Prop) {
  switch (p.k) {
    case "bar":
      return `bar:${p.len ?? 2.2}:${p.plates ?? 0.225}:${p.ez ? 1 : 0}`;
    case "db":
      return `db:${p.size ?? 1}`;
    case "box":
    case "cyl":
    case "ball":
    case "tube":
      return `${p.k}:${p.m ?? "frame"}`;
    default:
      return p.k;
  }
}

/** Keeps a pool of equipment meshes in sync with the props a pattern returns each frame. */
export class PropSet {
  readonly group = new THREE.Group();
  private bank = new MatBank();
  private slots = new Map<string, Slot>();
  private seen = new Set<string>();
  shadows = false;

  private build(p: Prop): THREE.Object3D {
    const b = this.bank;
    switch (p.k) {
      case "bar":
        return buildBar(b, p.len, p.plates ?? 0.225, p.ez);
      case "db":
        return buildDumbbell(b, p.size);
      case "kb":
        return buildKettlebell(b);
      case "wheel":
        return buildWheel(b);
      case "box":
        return new THREE.Mesh(unitBox, b.get(p.m ?? "frame"));
      case "cyl":
        return new THREE.Mesh(unitCyl, b.get(p.m ?? "frame"));
      case "ball":
        return new THREE.Mesh(unitSphere, b.get(p.m ?? "ball"));
      case "plate": {
        const g = new THREE.Group();
        g.add(new THREE.Mesh(plateGeo, b.get("plate")));
        const ring = new THREE.Mesh(ringGeo, b.get("accent"));
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.51;
        g.add(ring);
        return g;
      }
      case "line":
        return new THREE.Mesh(unitCyl, b.get("steel"));
      case "tube":
        return new THREE.Mesh(new THREE.BufferGeometry(), b.get(p.m ?? "rope"));
    }
  }

  sync(props: Prop[]) {
    this.seen.clear();
    for (const p of props) {
      this.seen.add(p.id);
      const key = shapeKey(p);
      let slot = this.slots.get(p.id);
      if (!slot || slot.key !== key) {
        if (slot) this.group.remove(slot.obj);
        const obj = this.build(p);
        obj.traverse((o) => {
          if ((o as THREE.Mesh).isMesh) {
            o.castShadow = this.shadows;
            o.receiveShadow = this.shadows;
          }
        });
        slot = { key, obj };
        this.slots.set(p.id, slot);
        this.group.add(obj);
      }
      const o = slot.obj;
      o.visible = true;
      switch (p.k) {
        case "bar":
        case "db":
        case "wheel":
          o.position.set(...p.c);
          o.quaternion.setFromUnitVectors(X, tv.set(...(p.d ?? [1, 0, 0])).normalize());
          break;
        case "kb":
          o.position.set(...p.c);
          o.quaternion.setFromUnitVectors(Y, tv.set(...(p.up ?? [0, 1, 0])).normalize());
          break;
        case "box":
          o.position.set(...p.c);
          o.scale.set(...p.s);
          o.rotation.set(...(p.r ?? [0, 0, 0]), "YXZ");
          break;
        case "ball":
          o.position.set(...p.c);
          o.scale.setScalar(p.rad);
          break;
        case "plate":
          o.position.set(...p.c);
          o.scale.set(p.rad, p.w ?? 0.03, p.rad);
          o.quaternion.setFromUnitVectors(Y, tv.set(...p.d).normalize());
          break;
        case "cyl":
        case "line": {
          const a = tv.set(...p.a);
          const d = tv2.set(...p.b).sub(a);
          const len = Math.max(1e-4, d.length());
          o.position.copy(a).addScaledVector(d, 0.5);
          o.quaternion.setFromUnitVectors(Y, d.divideScalar(len));
          const r = p.k === "line" ? 0.0045 : p.rad;
          o.scale.set(r, len, r);
          break;
        }
        case "tube": {
          const mesh = o as THREE.Mesh;
          const curve = new THREE.CatmullRomCurve3(p.pts.map((q) => new THREE.Vector3(...q)));
          mesh.geometry.dispose();
          mesh.geometry = new THREE.TubeGeometry(curve, Math.max(16, p.pts.length * 6), p.rad, 7, false);
          break;
        }
      }
    }
    this.slots.forEach((slot, id) => {
      if (!this.seen.has(id)) slot.obj.visible = false;
    });
  }

  dispose() {
    this.slots.forEach((s) =>
      s.obj.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh && m.geometry.type === "TubeGeometry") m.geometry.dispose();
      }),
    );
    this.bank.dispose();
  }
}
