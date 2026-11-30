/**
 * 030 D1 — roads and waterways rasterised into one RGB texture
 * (R = road ink, G = river ink, B = rail ink since 033 D6), sampled by the
 * terrain shader.
 *
 * Each pixel gets the coverage of its distance to the nearest segment,
 * fading out over one pixel, so the lines are antialiased before mipmapping.
 */
import type { LineKind, MaskLine } from './landMask';

/** Channels per texel: R road, G river, B rail. */
export const LINE_CHANNELS = 3;

/** Blocks wider than this drop the `thin` kinds (D1 thinning). */
export const THIN_ABOVE_METERS = 20000;

interface LineSpec {
  /** Width in texture pixels at size 2048; smaller textures scale it down. */
  width: number;
  /** 0 road (R), 1 river (G), 2 rail (B, 033 D6). */
  channel: number;
  /** Dropped on blocks wider than THIN_ABOVE_METERS. */
  thin?: boolean;
  /** [on, period] in texture pixels; `scaled` ones follow the texture size. */
  dash?: { on: number; period: number; scaled: boolean };
  /** 033 D6: cross ties every `period` px, `length` long, `thick` thick (2048 base). */
  ties?: { period: number; length: number; thick: number };
}

const TIE = { length: 7, thick: 1.5 };

/** Every line kind's look in one table (033 simplify). */
export const LINE_SPEC: Record<LineKind, LineSpec> = {
  highway: { width: 5, channel: 0 },
  major_road: { width: 4, channel: 0 },
  minor_road: { width: 2.5, channel: 0, thin: true },
  // path dashes stay unscaled (030 D1)
  path: { width: 2, channel: 0, thin: true, dash: { on: 6, period: 10, scaled: false } },
  river: { width: 4, channel: 1 },
  stream: { width: 2, channel: 1 },
  rail: { width: 2.5, channel: 2, ties: { period: 12, ...TIE } },
  metro: { width: 2, channel: 2, thin: true },
  funicular: { width: 2, channel: 2, ties: { period: 6, ...TIE } },
  aerial: { width: 1.5, channel: 2, thin: true, dash: { on: 2, period: 6, scaled: true } },
};

export function rasterizeLines(lines: MaskLine[], size: number, sideMeters: number): Uint8Array {
  const out = new Uint8Array(size * size * LINE_CHANNELS);
  const thin = sideMeters > THIN_ABOVE_METERS;
  const scale = size / 2048;
  for (const line of lines) {
    const spec = LINE_SPEC[line.kind];
    if (thin && spec.thin) continue;
    const half = (spec.width * scale) / 2;
    const dashScale = spec.dash?.scaled ? scale : 1;
    const dashOn = spec.dash ? spec.dash.on * dashScale : 0;
    const dashPeriod = spec.dash ? spec.dash.period * dashScale : 0;
    const tie = spec.ties;
    const tiePeriod = tie ? tie.period * scale : 0;
    const tieHalf = tie ? (tie.length * scale) / 2 : 0;
    const tieThickHalf = tie ? (tie.thick * scale) / 2 : 0;
    // nothing is inked farther than this from the centre line
    const reach = Math.max(half, tieHalf) + 0.5;
    const pts = line.points;
    let along = 0; // texture pixels from the start of the line
    for (let k = 0; k + 3 < pts.length; k += 2) {
      // pixel space: pixel (c, r) has its centre at (c + 0.5, r + 0.5)
      const ax = pts[k] * size, ay = pts[k + 1] * size;
      const bx = pts[k + 2] * size, by = pts[k + 3] * size;
      const dx = bx - ax, dy = by - ay;
      const len2 = dx * dx + dy * dy;
      const len = Math.sqrt(len2);
      const pad = reach + 0.5;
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
          const s = along + t * len;
          if (dashPeriod > 0 && s % dashPeriod >= dashOn) continue;
          const d = Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
          if (d >= reach) continue;
          let cover = Math.min(1, Math.max(0, half + 0.5 - d));
          if (tie) {
            // distance along the line to the nearest tie's centre line
            const phase = Math.abs((s % tiePeriod) - tiePeriod / 2);
            const across = Math.min(1, Math.max(0, tieHalf + 0.5 - d));
            cover = Math.max(cover, Math.min(across, Math.min(1, Math.max(0, tieThickHalf + 0.5 - phase))));
          }
          if (cover <= 0) continue;
          const i = (r * size + c) * LINE_CHANNELS + spec.channel;
          const v = Math.round(cover * 255);
          if (v > out[i]) out[i] = v;
        }
      }
      along += len;
    }
  }
  return out;
}
