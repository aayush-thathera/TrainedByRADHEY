/**
 * Hand-built animal silhouettes for animals whose emoji is only a face (🦁 renders as a cartoon
 * head on every platform). Each painter draws a grayscale side profile into the shape canvas; the
 * tones matter: luminance edges (mane strands, eye, muscle lines) become the sculpture's feature lines.
 * Drawn facing left in a 100 × 100 design space.
 */
import type { Animal } from "@/lib/types";

export type SilhouettePainter = (ctx: CanvasRenderingContext2D, size: number) => void;

type Pt = [number, number];

const gray = (v: number) => `rgb(${v},${v},${v})`;

/** Smooth closed (or open) curve through points — Catmull-Rom converted to cubic Béziers. */
function curve(ctx: CanvasRenderingContext2D, pts: Pt[], closed = true) {
  const n = pts.length;
  const at = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  if (closed) ctx.closePath();
}

function seeded(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function stroke(ctx: CanvasRenderingContext2D, color: string, width: number) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
}

const lion: SilhouettePainter = (ctx, size) => {
  const r = seeded(41);
  ctx.save();
  ctx.scale(size / 100, size / 100);

  // Far-side legs (darker, behind the body).
  ctx.fillStyle = gray(96);
  curve(ctx, [[37, 64], [39.2, 73], [39.6, 81], [38, 86.4], [45.8, 87], [45.8, 81.5], [44.8, 73], [45, 64]]);
  ctx.fill();
  curve(ctx, [[57.5, 58], [60, 69], [59, 78.5], [57, 86.4], [63.8, 87], [64.8, 80], [66.4, 70], [68, 58]]);
  ctx.fill();

  // Tail with a dark tuft.
  ctx.beginPath();
  ctx.moveTo(84, 48.5);
  ctx.bezierCurveTo(90.5, 49.5, 93, 58, 92.2, 70.5);
  stroke(ctx, gray(140), 1.9);
  ctx.fillStyle = gray(64);
  curve(ctx, [[92.2, 68.6], [94.8, 71.4], [94.2, 76.4], [91.6, 76.8], [90.2, 72.6]]);
  ctx.fill();

  // Body + near legs: deep chest, tucked flank, heavy paws.
  const body = ctx.createLinearGradient(0, 38, 0, 72);
  body.addColorStop(0, gray(182));
  body.addColorStop(1, gray(118));
  ctx.fillStyle = body;
  curve(ctx, [
    [26, 58], [27, 66], [28, 75], [27.6, 81.6], [24.8, 84.6], [25, 86.8], [33.4, 87], [34.4, 83.6], [34.8, 76], [36.4, 68.4],
    [43, 68.6], [52, 67.6], [59.6, 65], [64, 61.8], [66.4, 64.6], [69.2, 71], [70, 78], [68.4, 83.4], [66.6, 86.8], [75.2, 87],
    [75.8, 83], [76.8, 77.6], [80.2, 70.2], [83.2, 62], [85.2, 53.4], [84.2, 47.6], [79, 44.6], [66, 44.2], [56, 43],
    [46, 40.4], [40, 38.6],
  ]);
  ctx.fill();

  // Muscle contours: shoulder, ribcage, thigh.
  ctx.beginPath();
  ctx.moveTo(49, 44);
  ctx.quadraticCurveTo(54, 56, 46.5, 66);
  stroke(ctx, gray(98), 1.1);
  ctx.beginPath();
  ctx.moveTo(53, 60.5);
  ctx.quadraticCurveTo(58.5, 63, 62.5, 59);
  stroke(ctx, gray(140), 0.8);
  ctx.beginPath();
  ctx.moveTo(77, 46);
  ctx.quadraticCurveTo(68.5, 54, 71, 66);
  stroke(ctx, gray(96), 1.1);
  ctx.beginPath();
  ctx.moveTo(72.6, 69);
  ctx.quadraticCurveTo(75.4, 74, 75.8, 80);
  stroke(ctx, gray(146), 0.7);

  // Mane: a lobed cloud around head, neck and chest.
  const mx = 33, my = 47.5, rx = 15, ry = 20.5;
  const mane = new Path2D();
  mane.ellipse(mx, my, rx, ry, -0.12, 0, Math.PI * 2);
  for (let i = 0; i < 34; i++) {
    const a = -2.7 + (i / 33) * 5.2;
    const lobe = 3.6 + r() * 3.2;
    const px = mx + Math.cos(a) * (rx - 1.2), py = my + Math.sin(a) * (ry - 1.2);
    const lobePath = new Path2D();
    lobePath.ellipse(px + Math.cos(a) * lobe * 0.35, py + Math.sin(a) * lobe * 0.35 + 1.2, lobe * 0.8, lobe, a, 0, Math.PI * 2);
    mane.addPath(lobePath);
  }
  ctx.fillStyle = gray(150);
  ctx.fill(mane, "nonzero");

  // Flowing locks: from the head outwards, swept back and down — kept inside the mane.
  ctx.save();
  ctx.clip(mane, "nonzero");
  for (let i = 0; i < 150; i++) {
    const a = -2.75 + r() * 5.3;
    const sx = mx - 6 + Math.cos(a) * (4 + r() * 6), sy = my - 3 + Math.sin(a) * (5 + r() * 7);
    const len = 8 + r() * 9;
    const dx = Math.cos(a) * 0.75 + 0.35, dy = Math.sin(a) * 0.75 + 0.55;
    const norm = Math.hypot(dx, dy) || 1;
    const ex = sx + (dx / norm) * len, ey = sy + (dy / norm) * len;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo((sx + ex) / 2 - dy * 2.2, (sy + ey) / 2 + dx * 1.2, ex, ey);
    stroke(ctx, gray(i % 3 === 0 ? 232 : 58), 0.55 + r() * 0.75);
  }
  ctx.restore();

  // Head in profile: broad, square muzzle.
  const face = ctx.createLinearGradient(3, 0, 25, 0);
  face.addColorStop(0, gray(226));
  face.addColorStop(1, gray(184));
  ctx.fillStyle = face;
  curve(ctx, [[24.5, 34.6], [17.4, 33], [12.4, 35], [7, 38.4], [4, 40.4], [3.5, 43.2], [4.4, 46.4], [6.6, 48.6], [9.2, 51.6], [15.2, 52.6], [20.6, 50.6], [24.6, 46]]);
  ctx.fill();
  ctx.fillStyle = gray(196);
  curve(ctx, [[21.2, 34], [22.2, 30.6], [25, 30.4], [26, 33.8]]);
  ctx.fill();

  // Facial features: eye, brow, nose, mouth, cheek line.
  ctx.fillStyle = gray(24);
  ctx.beginPath();
  ctx.ellipse(13.6, 37.6, 1.7, 0.85, -0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(10.6, 36.6);
  ctx.quadraticCurveTo(13.6, 34.6, 17.6, 35.2);
  stroke(ctx, gray(96), 0.9);
  ctx.fillStyle = gray(36);
  curve(ctx, [[3.4, 40.6], [6.8, 39.4], [7.6, 41.8], [4, 43.2]]);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(4.6, 46.4);
  ctx.quadraticCurveTo(8.6, 48.4, 13.4, 47.8);
  stroke(ctx, gray(54), 0.85);
  ctx.beginPath();
  ctx.moveTo(8, 41.2);
  ctx.quadraticCurveTo(14, 42.6, 19.6, 47.6);
  stroke(ctx, gray(150), 0.75);
  ctx.restore();
};

export const SILHOUETTES: Partial<Record<Animal, SilhouettePainter>> = { lion };
