/**
 * Shape generation for the particle "beast" sculptures.
 *
 * Two sources:
 *  1. A GLB model (if configured in config/beasts.ts) — its surface is sampled with MeshSurfaceSampler.
 *  2. A procedural sculpture: a glyph or painted silhouette is rasterised, a distance field is computed over its
 *     silhouette and the silhouette is "inflated" into a closed 3D volume (front + back surface),
 *     with tonal relief from the glyph's luminance and a rim term for cinematic edge lighting.
 *
 * Every shape is normalised to fit a [-1, 1] box so the scene can scale it to the viewport.
 */

type SilhouettePainter = (ctx: CanvasRenderingContext2D, size: number) => void;

export interface BeastShape {
  positions: Float32Array; // xyz
  tone: Float32Array; // per particle: [luminance, rim]
}

const GRID = 224;

function rand(seed: number) {
  // mulberry32 — deterministic so sculptures look identical between visits
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function shapeFromGlyph(source: string | SilhouettePainter, count: number, flip = false, seed = 7): BeastShape | null {
  if (typeof document === "undefined") return null;
  const S = GRID;
  const canvas = document.createElement("canvas");
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  if (typeof source === "function") {
    source(ctx, S);
  } else {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `${Math.floor(S * 0.8)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","Twemoji Mozilla",sans-serif`;
    ctx.fillText(source, S / 2, S / 2 + S * 0.04);
  }
  const img = ctx.getImageData(0, 0, S, S).data;

  const N = S * S;
  const mask = new Uint8Array(N);
  const lum = new Float32Array(N);
  let minX = S, minY = S, maxX = 0, maxY = 0, filled = 0;
  for (let i = 0; i < N; i++) {
    if (img[i * 4 + 3] > 110) {
      mask[i] = 1;
      filled++;
      const x = i % S, y = (i / S) | 0;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      lum[i] = (0.299 * img[i * 4] + 0.587 * img[i * 4 + 1] + 0.114 * img[i * 4 + 2]) / 255;
    }
  }
  if (filled < 600) return null; // glyph not rendered on this platform

  // Contrast-stretch luminance (5th–95th percentile) so dark animals still read well.
  const lums: number[] = [];
  for (let i = 0; i < N; i += 3) if (mask[i]) lums.push(lum[i]);
  lums.sort((a, b) => a - b);
  const lo = lums[Math.floor(lums.length * 0.05)] ?? 0;
  const hi = lums[Math.floor(lums.length * 0.95)] ?? 1;
  const span = Math.max(0.05, hi - lo);

  // Chamfer (3-4) distance transform inside the silhouette.
  const INF = 1e9;
  const dist = new Float32Array(N);
  for (let i = 0; i < N; i++) dist[i] = mask[i] ? INF : 0;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!mask[i]) continue;
      let d = dist[i];
      if (x > 0) d = Math.min(d, dist[i - 1] + 3);
      if (y > 0) {
        d = Math.min(d, dist[i - S] + 3);
        if (x > 0) d = Math.min(d, dist[i - S - 1] + 4);
        if (x < S - 1) d = Math.min(d, dist[i - S + 1] + 4);
      } else d = Math.min(d, 3);
      if (x === 0) d = Math.min(d, 3);
      dist[i] = d;
    }
  }
  let maxD = 1;
  for (let y = S - 1; y >= 0; y--) {
    for (let x = S - 1; x >= 0; x--) {
      const i = y * S + x;
      if (!mask[i]) continue;
      let d = dist[i];
      if (x < S - 1) d = Math.min(d, dist[i + 1] + 3);
      else d = Math.min(d, 3);
      if (y < S - 1) {
        d = Math.min(d, dist[i + S] + 3);
        if (x < S - 1) d = Math.min(d, dist[i + S + 1] + 4);
        if (x > 0) d = Math.min(d, dist[i + S - 1] + 4);
      } else d = Math.min(d, 3);
      dist[i] = d;
      if (d > maxD) maxD = d;
    }
  }

  const idx = new Int32Array(filled);
  for (let i = 0, k = 0; i < N; i++) if (mask[i]) idx[k++] = i;

  // Feature lines: interior luminance edges (eyes, nose, mane, muscle contours).
  const grad = new Float32Array(N);
  const grads: number[] = [];
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!mask[i] || !mask[i - 1] || !mask[i + 1] || !mask[i - S] || !mask[i + S]) continue;
      const gx = lum[i + 1] - lum[i - 1];
      const gy = lum[i + S] - lum[i - S];
      grad[i] = Math.sqrt(gx * gx + gy * gy);
      grads.push(grad[i]);
    }
  }
  grads.sort((a, b) => a - b);
  const gThresh = Math.max(0.06, grads[Math.floor(grads.length * 0.86)] ?? 1);
  const featureList: number[] = [];
  for (let i = 0; i < N; i++) if (grad[i] >= gThresh) featureList.push(i);
  const features = Int32Array.from(featureList);

  const r = rand(seed);
  const positions = new Float32Array(count * 3);
  const tone = new Float32Array(count * 2);
  const w = maxX - minX + 1;
  const h = maxY - minY + 1;
  const scale = 2 / Math.max(w, h);
  const cx = (minX + maxX + 1) / 2;
  const cy = (minY + maxY + 1) / 2;

  for (let k = 0; k < count; k++) {
    // A share of samples trace interior feature lines so faces and anatomy read clearly.
    if (features.length > 200 && r() < 0.24) {
      const p = features[Math.floor(r() * features.length)];
      const px = (p % S) + r();
      const py = ((p / S) | 0) + r();
      let x = (px - cx) * scale;
      if (flip) x = -x;
      const dn = dist[p] / maxD;
      positions[k * 3] = x;
      positions[k * 3 + 1] = -(py - cy) * scale;
      positions[k * 3 + 2] = Math.sqrt(dn) * 0.46 + 0.02;
      tone[k * 2] = 0.82 + r() * 0.18;
      tone[k * 2 + 1] = 0.2;
      continue;
    }
    // Bias a share of samples toward the silhouette edge for a crisp outline.
    let p = idx[Math.floor(r() * filled)];
    if (r() < 0.22) {
      for (let tries = 0; tries < 6; tries++) {
        const q = idx[Math.floor(r() * filled)];
        if (dist[q] / maxD < 0.12) {
          p = q;
          break;
        }
      }
    }
    const px = (p % S) + r();
    const py = ((p / S) | 0) + r();
    let x = (px - cx) * scale;
    if (flip) x = -x;
    const y = -(py - cy) * scale;
    const dn = dist[p] / maxD;
    const bulge = Math.sqrt(dn) * 0.46;
    const l = Math.min(1, Math.max(0, (lum[p] - lo) / span));
    const front = r() < 0.64;
    const z = front ? bulge + (l - 0.5) * 0.07 : -bulge * 0.92;
    positions[k * 3] = x;
    positions[k * 3 + 1] = y;
    positions[k * 3 + 2] = z;
    tone[k * 2] = front ? l * 0.7 : l * 0.35;
    tone[k * 2 + 1] = 1 - Math.min(1, dn / 0.16);
  }
  return { positions, tone };
}

/** Fallback when no glyph renders: a turbulent energy orb. */
export function orbShape(count: number, seed = 3): BeastShape {
  const r = rand(seed);
  const positions = new Float32Array(count * 3);
  const tone = new Float32Array(count * 2);
  for (let k = 0; k < count; k++) {
    const u = r() * 2 - 1;
    const th = r() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const rad = 0.78 + Math.sin(th * 5 + u * 7) * 0.06 + (r() - 0.5) * 0.05;
    positions[k * 3] = s * Math.cos(th) * rad;
    positions[k * 3 + 1] = u * rad;
    positions[k * 3 + 2] = s * Math.sin(th) * rad;
    tone[k * 2] = 0.3 + r() * 0.7;
    tone[k * 2 + 1] = Math.abs(u) > 0.85 ? 1 : 0;
  }
  return { positions, tone };
}

/** Particles scattered in a wide shell — used as the "assembling" start state. */
export function scatterShape(count: number, seed = 11): BeastShape {
  const r = rand(seed);
  const positions = new Float32Array(count * 3);
  const tone = new Float32Array(count * 2);
  for (let k = 0; k < count; k++) {
    const u = r() * 2 - 1;
    const th = r() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const rad = 2.2 + r() * 2.5;
    positions[k * 3] = s * Math.cos(th) * rad;
    positions[k * 3 + 1] = u * rad;
    positions[k * 3 + 2] = s * Math.sin(th) * rad - 1.5;
    tone[k * 2] = r() * 0.5;
    tone[k * 2 + 1] = 0;
  }
  return { positions, tone };
}

/** Sample the surface of a GLB model into a particle shape. */
export async function shapeFromModel(url: string, count: number): Promise<BeastShape | null> {
  try {
    const THREE = await import("three");
    const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
    const { MeshSurfaceSampler } = await import("three/examples/jsm/math/MeshSurfaceSampler.js");
    const { MeshoptDecoder } = await import("three/examples/jsm/libs/meshopt_decoder.module.js");
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    const gltf = await loader.loadAsync(url);
    gltf.scene.updateMatrixWorld(true);

    const meshes: InstanceType<typeof THREE.Mesh>[] = [];
    gltf.scene.traverse((o) => {
      const m = o as InstanceType<typeof THREE.Mesh>;
      if (m.isMesh && m.geometry?.attributes?.position) meshes.push(m);
    });
    if (!meshes.length) return null;

    const weights = meshes.map((m) => m.geometry.attributes.position.count);
    const total = weights.reduce((a, b) => a + b, 0);
    const pts = new Float32Array(count * 3);
    const nrm = new Float32Array(count * 3);
    const p = new THREE.Vector3();
    const n = new THREE.Vector3();
    const normalMatrix = new THREE.Matrix3();
    let written = 0;
    meshes.forEach((mesh, mi) => {
      const share = mi === meshes.length - 1 ? count - written : Math.round((weights[mi] / total) * count);
      if (share <= 0) return;
      const sampler = new MeshSurfaceSampler(mesh).build();
      normalMatrix.getNormalMatrix(mesh.matrixWorld);
      for (let i = 0; i < share && written < count; i++, written++) {
        sampler.sample(p, n);
        p.applyMatrix4(mesh.matrixWorld);
        n.applyMatrix3(normalMatrix).normalize();
        pts.set([p.x, p.y, p.z], written * 3);
        nrm.set([n.x, n.y, n.z], written * 3);
      }
    });

    // Normalise into [-1, 1].
    const box = new THREE.Box3().setFromArray(pts);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const s = 2 / Math.max(size.x, size.y, size.z);
    const light = new THREE.Vector3(0.45, 0.75, 0.5).normalize();
    const tone = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      pts[i * 3] = (pts[i * 3] - center.x) * s;
      pts[i * 3 + 1] = (pts[i * 3 + 1] - center.y) * s;
      pts[i * 3 + 2] = (pts[i * 3 + 2] - center.z) * s;
      const nx = nrm[i * 3], ny = nrm[i * 3 + 1], nz = nrm[i * 3 + 2];
      tone[i * 2] = 0.2 + 0.8 * Math.max(0, nx * light.x + ny * light.y + nz * light.z);
      tone[i * 2 + 1] = 1 - Math.abs(nz);
    }
    return { positions: pts, tone };
  } catch (err) {
    console.warn("[beast] Could not load model", url, err);
    return null;
  }
}
