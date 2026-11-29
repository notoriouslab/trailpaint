/**
 * 030 D1 — roads and waterways rasterised into one RG texture
 * (R = road ink, G = river ink), sampled by the terrain shader.
 *
 * Each pixel gets the coverage of its distance to the nearest segment,
 * fading out over one pixel, so the lines are antialiased before mipmapping.
 */
import type { LineKind, MaskLine } from './landMask';

/** Widths in texture pixels at size 2048; smaller textures scale them down. */
export const LINE_WIDTH: Record<LineKind, number> = {
  highway: 5,
  major_road: 4,
  minor_road: 2.5,
  path: 2,
  river: 4,
  stream: 2,
};

/** Blocks wider than this skip minor roads and paths (D1 thinning). */
export const THIN_ABOVE_METERS = 20000;

const PATH_DASH = 6;
const PATH_PERIOD = 10;

export function rasterizeLines(lines: MaskLine[], size: number, sideMeters: number): Uint8Array {
  const out = new Uint8Array(size * size * 2);
  const thin = sideMeters > THIN_ABOVE_METERS;
  for (const line of lines) {
    if (thin && (line.kind === 'minor_road' || line.kind === 'path')) continue;
    const channel = line.kind === 'river' || line.kind === 'stream' ? 1 : 0;
    const half = (LINE_WIDTH[line.kind] * size) / 2048 / 2;
    const dashed = line.kind === 'path';
    const pts = line.points;
    let along = 0; // texture pixels from the start of the line
    for (let k = 0; k + 3 < pts.length; k += 2) {
      // pixel space: pixel (c, r) has its centre at (c + 0.5, r + 0.5)
      const ax = pts[k] * size, ay = pts[k + 1] * size;
      const bx = pts[k + 2] * size, by = pts[k + 3] * size;
      const dx = bx - ax, dy = by - ay;
      const len2 = dx * dx + dy * dy;
      const len = Math.sqrt(len2);
      const pad = half + 1;
      const c0 = Math.max(0, Math.floor(Math.min(ax, bx) - pad));
      const c1 = Math.min(size - 1, Math.ceil(Math.max(ax, bx) + pad));
      const r0 = Math.max(0, Math.floor(Math.min(ay, by) - pad));
      const r1 = Math.min(size - 1, Math.ceil(Math.max(ay, by) + pad));
      for (let r = r0; r <= r1; r++) {
        const py = r + 0.5;
        for (let c = c0; c <= c1; c++) {
          const px = c + 0.5;
          // projection onto the segment, clamped to its ends
          const t = len2 > 0 ? Math.min(1, Math.max(0, ((px - ax) * dx + (py - ay) * dy) / len2)) : 0;
          if (dashed && (along + t * len) % PATH_PERIOD >= PATH_DASH) continue;
          const d = Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
          const cover = Math.min(1, Math.max(0, half + 0.5 - d));
          if (cover <= 0) continue;
          const i = (r * size + c) * 2 + channel;
          const v = Math.round(cover * 255);
          if (v > out[i]) out[i] = v;
        }
      }
      along += len;
    }
  }
  return out;
}
