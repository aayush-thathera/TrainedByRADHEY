/**
 * Builds the skinned athlete body (public/models/athlete.bin) from the muscle sculpt in
 * src/components/athlete/rig.ts:
 *   1. every muscle volume is evaluated as a signed distance field in the bind pose,
 *   2. the volumes are blended with a smooth union into one continuous body,
 *   3. a surface-nets mesh is extracted,
 *   4. each vertex gets skin weights (bones), a muscle-group id and a crease value (anatomical separation lines).
 *
 * Run:  npm run build:athlete
 */
import { writeFileSync } from "node:fs";
import * as THREE from "three";
import { MUSCLE_IDS, Rig, placedParts } from "../src/components/athlete/rig.ts";

const H = 0.0088; // grid cell (m)
const K = 0.0065; // smooth-union blend radius
const KW = 0.012; // skin-weight falloff
const MARGIN = K * 6;

const rig = new Rig();
const boneM = rig.boneMatrices();
const parts = placedParts().map((pp) => {
  const m = pp.mirror ? -1 : 1;
  const d = pp.def;
  const local = new THREE.Matrix4().compose(
    new THREE.Vector3(d.c[0] * m, d.c[1], d.c[2]),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(d.rot?.[0] ?? 0, (d.rot?.[1] ?? 0) * m, (d.rot?.[2] ?? 0) * m)),
    new THREE.Vector3(1, 1, 1),
  );
  const W = new THREE.Matrix4().multiplyMatrices(boneM[pp.bone], local);
  const inv = W.clone().invert();
  const taper = d.taper ?? 0;
  const r = d.r;
  const grow = 1 + Math.abs(taper);
  const box = new THREE.Box3();
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) box.expandByPoint(new THREE.Vector3(sx * r[0] * grow, sy * r[1], sz * r[2] * grow).applyMatrix4(W));
  box.expandByScalar(MARGIN);
  return { r, taper, inv: inv.elements.slice(), box, bone: pp.bone, g: d.g ? MUSCLE_IDS.indexOf(d.g) + 1 : 0 };
});

function sd(pi: (typeof parts)[number], x: number, y: number, z: number) {
  const e = pi.inv;
  let lx = e[0] * x + e[4] * y + e[8] * z + e[12];
  const ly = e[1] * x + e[5] * y + e[9] * z + e[13];
  let lz = e[2] * x + e[6] * y + e[10] * z + e[14];
  const [rx, ry, rz] = pi.r;
  if (pi.taper) {
    const t = Math.max(-1, Math.min(1, ly / ry));
    const sc = 1 + pi.taper * t;
    lx /= sc;
    lz /= sc;
  }
  const k0 = Math.hypot(lx / rx, ly / ry, lz / rz);
  const k1 = Math.hypot(lx / (rx * rx), ly / (ry * ry), lz / (rz * rz));
  return k1 > 1e-9 ? (k0 * (k0 - 1)) / k1 : -Math.min(rx, ry, rz);
}

// ── grid ──
const bounds = new THREE.Box3();
for (const p of parts) bounds.union(p.box);
const o = bounds.min.clone();
const nx = Math.ceil((bounds.max.x - o.x) / H) + 2;
const ny = Math.ceil((bounds.max.y - o.y) / H) + 2;
const nz = Math.ceil((bounds.max.z - o.z) / H) + 2;
const N = nx * ny * nz;
const acc = new Float64Array(N);
console.log(`grid ${nx}×${ny}×${nz} = ${(N / 1e6).toFixed(2)}M points, ${parts.length} parts`);
for (const p of parts) {
  const x0 = Math.max(0, Math.floor((p.box.min.x - o.x) / H)), x1 = Math.min(nx - 1, Math.ceil((p.box.max.x - o.x) / H));
  const y0 = Math.max(0, Math.floor((p.box.min.y - o.y) / H)), y1 = Math.min(ny - 1, Math.ceil((p.box.max.y - o.y) / H));
  const z0 = Math.max(0, Math.floor((p.box.min.z - o.z) / H)), z1 = Math.min(nz - 1, Math.ceil((p.box.max.z - o.z) / H));
  for (let k = z0; k <= z1; k++)
    for (let j = y0; j <= y1; j++)
      for (let i = x0; i <= x1; i++) {
        const d = sd(p, o.x + i * H, o.y + j * H, o.z + k * H);
        if (d < MARGIN) acc[i + nx * (j + ny * k)] += Math.exp(-d / K);
      }
}
const F = new Float32Array(N);
for (let i = 0; i < N; i++) F[i] = acc[i] > 1e-12 ? -K * Math.log(acc[i]) : MARGIN;
const at = (i: number, j: number, k: number) => F[i + nx * (j + ny * k)];

// ── surface nets ──
const EDGES: [number, number][] = [];
for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) if ([1, 2, 4].includes(a ^ b)) EDGES.push([a, b]);
const cx = nx - 1, cy = ny - 1, cz = nz - 1;
const cellVert = new Int32Array(cx * cy * cz).fill(-1);
const verts: number[] = [];
for (let k = 0; k < cz; k++)
  for (let j = 0; j < cy; j++)
    for (let i = 0; i < cx; i++) {
      const v = new Array(8);
      let mask = 0;
      for (let c = 0; c < 8; c++) {
        v[c] = at(i + (c & 1), j + ((c >> 1) & 1), k + ((c >> 2) & 1));
        if (v[c] < 0) mask |= 1 << c;
      }
      if (mask === 0 || mask === 255) continue;
      let sx = 0, sy = 0, sz = 0, n = 0;
      for (const [a, b] of EDGES) {
        if ((v[a] < 0) === (v[b] < 0)) continue;
        const t = v[a] / (v[a] - v[b]);
        sx += (a & 1) + t * ((b & 1) - (a & 1));
        sy += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1));
        sz += ((a >> 2) & 1) + t * (((b >> 2) & 1) - ((a >> 2) & 1));
        n++;
      }
      cellVert[i + cx * (j + cy * k)] = verts.length / 3;
      verts.push(o.x + (i + sx / n) * H, o.y + (j + sy / n) * H, o.z + (k + sz / n) * H);
    }
const cell = (i: number, j: number, k: number) => (i < 0 || j < 0 || k < 0 || i >= cx || j >= cy || k >= cz ? -1 : cellVert[i + cx * (j + cy * k)]);
const tris: number[] = [];
const grad = (x: number, y: number, z: number) => {
  const i = Math.min(nx - 2, Math.max(1, Math.round((x - o.x) / H)));
  const j = Math.min(ny - 2, Math.max(1, Math.round((y - o.y) / H)));
  const k = Math.min(nz - 2, Math.max(1, Math.round((z - o.z) / H)));
  return new THREE.Vector3(at(i + 1, j, k) - at(i - 1, j, k), at(i, j + 1, k) - at(i, j - 1, k), at(i, j, k + 1) - at(i, j, k - 1));
};
const pushTri = (a: number, b: number, c: number) => {
  const A = new THREE.Vector3(verts[a * 3], verts[a * 3 + 1], verts[a * 3 + 2]);
  const B = new THREE.Vector3(verts[b * 3], verts[b * 3 + 1], verts[b * 3 + 2]);
  const C = new THREE.Vector3(verts[c * 3], verts[c * 3 + 1], verts[c * 3 + 2]);
  const nrm = new THREE.Vector3().crossVectors(B.clone().sub(A), C.clone().sub(A));
  const cen = A.add(B).add(C).multiplyScalar(1 / 3);
  if (nrm.dot(grad(cen.x, cen.y, cen.z)) < 0) tris.push(a, c, b);
  else tris.push(a, b, c);
};
for (let k = 0; k < nz - 1; k++)
  for (let j = 0; j < ny - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const f0 = at(i, j, k) < 0;
      // edge along x
      if (j > 0 && k > 0 && f0 !== at(i + 1, j, k) < 0) {
        const q = [cell(i, j, k), cell(i, j - 1, k), cell(i, j - 1, k - 1), cell(i, j, k - 1)];
        if (q.every((x) => x >= 0)) (pushTri(q[0], q[1], q[2]), pushTri(q[0], q[2], q[3]));
      }
      if (i > 0 && k > 0 && f0 !== at(i, j + 1, k) < 0) {
        const q = [cell(i, j, k), cell(i - 1, j, k), cell(i - 1, j, k - 1), cell(i, j, k - 1)];
        if (q.every((x) => x >= 0)) (pushTri(q[0], q[1], q[2]), pushTri(q[0], q[2], q[3]));
      }
      if (i > 0 && j > 0 && f0 !== at(i, j, k + 1) < 0) {
        const q = [cell(i, j, k), cell(i - 1, j, k), cell(i - 1, j - 1, k), cell(i, j - 1, k)];
        if (q.every((x) => x >= 0)) (pushTri(q[0], q[1], q[2]), pushTri(q[0], q[2], q[3]));
      }
    }

// ── per-vertex attributes ──
const V = verts.length / 3;
const skinIndex = new Uint8Array(V * 4);
const skinWeight = new Uint8Array(V * 4);
const muscle = new Uint8Array(V);
const crease = new Uint8Array(V);
const cloth = new Uint8Array(V);
const dist = new Float64Array(parts.length);
for (let v = 0; v < V; v++) {
  const x = verts[v * 3], y = verts[v * 3 + 1], z = verts[v * 3 + 2];
  let i1 = 0;
  for (let p = 0; p < parts.length; p++) {
    dist[p] = sd(parts[p], x, y, z);
    if (dist[p] < dist[i1]) i1 = p;
  }
  const d1 = dist[i1];
  const boneW = new Map<number, number>();
  for (let p = 0; p < parts.length; p++) {
    const dd = dist[p] - d1;
    if (dd > 0.06) continue;
    const w = Math.exp(-dd / KW);
    boneW.set(parts[p].bone, (boneW.get(parts[p].bone) ?? 0) + w);
  }
  const top = [...boneW.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).filter((e, idx) => idx === 0 || e[1] > 0.03);
  const sum = top.reduce((s, e) => s + e[1], 0);
  let used = 0;
  top.forEach((e, idx) => {
    skinIndex[v * 4 + idx] = e[0];
    const q = idx === top.length - 1 ? 255 - used : Math.round((e[1] / sum) * 255);
    skinWeight[v * 4 + idx] = q;
    used += q;
  });
  muscle[v] = parts[i1].g;
  let d2 = Infinity;
  for (let p = 0; p < parts.length; p++) {
    if (p === i1) continue;
    if (!parts[p].g && !parts[i1].g) continue;
    if (dist[p] < d2) d2 = dist[p];
  }
  const c = Math.max(0, Math.min(1, 1 - (d2 - d1) / 0.0042));
  crease[v] = Math.round(c * c * (3 - 2 * c) * 255);
  // shorts: waist to mid-thigh on the torso/legs; shoes: below the ankle bone
  if (y < 0.1 && Math.abs(x) < 0.3) cloth[v] = 2;
  else if (Math.abs(x) < 0.27 && y < 1.035 && y > 0.68) cloth[v] = 1;
}

// ── write ──
const big = V > 65535;
const ORIGIN = [0, 0.92, 0];
const STEP = 1 / 30000;
const header = new ArrayBuffer(32);
const hv = new DataView(header);
[65, 84, 72, 50].forEach((c, i) => hv.setUint8(i, c)); // "ATH1"
hv.setUint32(4, V, true);
hv.setUint32(8, tris.length, true);
hv.setUint32(12, big ? 1 : 0, true);
hv.setFloat32(16, ORIGIN[0], true);
hv.setFloat32(20, ORIGIN[1], true);
hv.setFloat32(24, ORIGIN[2], true);
hv.setFloat32(28, STEP, true);
const pos = new Int16Array(V * 3);
for (let i = 0; i < V * 3; i++) pos[i] = Math.round((verts[i] - ORIGIN[i % 3]) / STEP);
const pad = (n: number) => new Uint8Array((4 - (n % 4)) % 4);
const idx = big ? new Uint32Array(tris) : new Uint16Array(tris);
const chunks = [new Uint8Array(header), new Uint8Array(pos.buffer), pad(pos.byteLength), skinIndex, skinWeight, muscle, crease, cloth, pad(V * 3), new Uint8Array(idx.buffer)];
const total = chunks.reduce((s, c) => s + c.byteLength, 0);
const out = new Uint8Array(total);
let off = 0;
for (const c of chunks) (out.set(c, off), (off += c.byteLength));
writeFileSync(new URL("../public/models/athlete.bin", import.meta.url), out);
console.log(`vertices ${V}, triangles ${tris.length / 3}, ${(total / 1024).toFixed(0)} KB`);
