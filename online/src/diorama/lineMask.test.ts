import { describe, it, expect } from 'vitest';
import type { LineKind, MaskLine } from './landMask';
import { LINE_CHANNELS, rasterizeLines } from './lineMask';

const SMALL = 10000; // block side under the thinning threshold

function horizontal(kind: LineKind, u0 = 0.1, u1 = 0.9, v = 0.5): MaskLine {
  return { kind, points: [u0, v, u1, v] };
}

/** Channel value at (column, row). */
const at = (m: Uint8Array, size: number, c: number, r: number, ch = 0) => m[(r * size + c) * LINE_CHANNELS + ch];

describe('rasterizeLines (030 D1)', () => {
  const size = 2048;
  // row whose centre is closest to v = 0.5: v × size − 0.5 = 1023.5 → 1023 or 1024
  const centre = 1024;

  it('draws a 5 px highway in R only, nothing beyond its half width', () => {
    const m = rasterizeLines([horizontal('highway')], size, SMALL);
    expect(at(m, size, 1024, centre)).toBe(255);
    expect(at(m, size, 1024, centre, 1)).toBe(0);
    for (const dr of [-5, 5, 10]) expect(at(m, size, 1024, centre + dr)).toBe(0);
  });

  it('draws rivers in G only', () => {
    const m = rasterizeLines([horizontal('river')], size, SMALL);
    expect(at(m, size, 1024, centre, 1)).toBe(255);
    expect(at(m, size, 1024, centre, 0)).toBe(0);
  });

  it('dashes paths 6 on, 4 off', () => {
    const m = rasterizeLines([horizontal('path')], size, SMALL);
    let c = 0;
    while (at(m, size, c, centre) === 0) c++;
    const runs: Array<[boolean, number]> = [];
    for (let k = c; k < c + 40; k++) {
      const on = at(m, size, k, centre) > 0;
      if (runs.length && runs[runs.length - 1][0] === on) runs[runs.length - 1][1]++;
      else runs.push([on, 1]);
    }
    const inner = runs.slice(1, -1);
    expect(inner.length).toBeGreaterThanOrEqual(4);
    for (const [on, n] of inner) expect(Math.abs(n - (on ? 6 : 4))).toBeLessThanOrEqual(1);
  });

  it('clips lines that run past the block without bleeding into other rows', () => {
    // west end past the block: a column < 0 would wrap to the east edge of the row above
    const west = rasterizeLines([horizontal('highway', -0.5, 0.5)], size, SMALL);
    expect(at(west, size, 0, centre)).toBe(255);
    for (let r = 0; r < size; r++) expect(at(west, size, size - 1, r)).toBe(0);
    // east end past the block: a column ≥ size would wrap to the west edge of the row below
    const east = rasterizeLines([horizontal('highway', 0.5, 1.5)], size, SMALL);
    expect(at(east, size, size - 1, centre)).toBe(255);
    for (let r = 0; r < size; r++) expect(at(east, size, 0, r)).toBe(0);
  });

  it('thins minor roads and paths on blocks wider than 20 km', () => {
    const kinds: LineKind[] = ['major_road', 'minor_road', 'path'];
    const lines = kinds.map((k, i) => horizontal(k, 0.1, 0.9, 0.2 + i * 0.3));
    const row = (v: number) => Math.round(v * size - 0.5);
    const big = rasterizeLines(lines, size, 30000);
    expect(at(big, size, 1024, row(0.2))).toBeGreaterThan(0);
    expect(big.slice((row(0.5) - 10) * size * LINE_CHANNELS, (row(0.8) + 10) * size * LINE_CHANNELS).some((v) => v > 0)).toBe(false);
    const small = rasterizeLines(lines, size, SMALL);
    for (const v of [0.2, 0.5, 0.8]) {
      // paths are dashed: look along a stretch of the row
      let any = false;
      for (let c = 1000; c < 1020; c++) any ||= at(small, size, c, row(v)) > 0;
      expect(any).toBe(true);
    }
  });

  it('takes the maximum where two roads cross', () => {
    const m = rasterizeLines([horizontal('highway'), { kind: 'highway', points: [0.5, 0.1, 0.5, 0.9] }], size, SMALL);
    expect(at(m, size, 1024, centre)).toBe(255);
  });

  it('scales the width with the texture size', () => {
    const coverage = (s: number) => {
      const m = rasterizeLines([horizontal('highway')], s, SMALL);
      let sum = 0;
      for (let r = 0; r < s; r++) sum += at(m, s, s / 2, r) / 255;
      return sum;
    };
    expect(Math.abs(coverage(2048) - 5)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(coverage(1024) - 2.5)).toBeLessThanOrEqual(0.5);
  });
});

describe('rasterizeLines rail (033 D6)', () => {
  const size = 2048;
  const centre = 1024;
  /** On/off runs along a row, from the first inked pixel, over `n` columns. */
  const runs = (m: Uint8Array, r: number, ch: number, n = 60) => {
    let c = 0;
    while (c < size && at(m, size, c, r, ch) === 0) c++;
    const out: Array<[boolean, number]> = [];
    for (let k = c; k < c + n; k++) {
      const on = at(m, size, k, r, ch) > 0;
      if (out.length && out[out.length - 1][0] === on) out[out.length - 1][1]++;
      else out.push([on, 1]);
    }
    return out;
  };

  it('draws rail in B only', () => {
    const m = rasterizeLines([horizontal('rail')], size, SMALL);
    expect(at(m, size, 1024, centre, 2)).toBe(255);
    expect(at(m, size, 1024, centre, 0)).toBe(0);
    expect(at(m, size, 1024, centre, 1)).toBe(0);
  });

  it('gives rail cross ties every 12 px that reach past the line, not past 3.5 px', () => {
    const m = rasterizeLines([horizontal('rail')], size, SMALL);
    // 3 rows off the centre: outside the 2.5 px line, inside the 7 px ties
    const ties = runs(m, centre + 3, 2).slice(1, -1);
    const on = ties.filter(([v]) => v);
    expect(on.length).toBeGreaterThanOrEqual(3);
    for (const [v, n] of ties) if (!v) expect(Math.abs(n + 2 - 12)).toBeLessThanOrEqual(2);
    // 5 rows off: past the tie ends
    for (let c = 300; c < 1700; c++) expect(at(m, size, c, centre + 5, 2)).toBe(0);
  });

  it('packs funicular ties twice as close as rail', () => {
    const m = rasterizeLines([horizontal('funicular')], size, SMALL);
    const on = runs(m, centre + 3, 2).filter(([v]) => v);
    expect(on.length).toBeGreaterThanOrEqual(8);
  });

  it('draws metro as a plain line, no ties', () => {
    const m = rasterizeLines([horizontal('metro')], size, SMALL);
    expect(at(m, size, 1024, centre, 2)).toBe(255);
    for (let c = 300; c < 1700; c++) expect(at(m, size, c, centre + 3, 2)).toBe(0);
  });

  it('dots aerial ropeways 2 on, 4 off', () => {
    const m = rasterizeLines([horizontal('aerial')], size, SMALL);
    const inner = runs(m, centre, 2, 40).slice(1, -1);
    expect(inner.length).toBeGreaterThanOrEqual(4);
    for (const [v, n] of inner) expect(Math.abs(n - (v ? 2 : 4))).toBeLessThanOrEqual(1);
  });

  it('drops metro and aerial above 20 km but keeps rail', () => {
    const lines = [horizontal('rail', 0.1, 0.9, 0.2), horizontal('metro', 0.1, 0.9, 0.5), horizontal('aerial', 0.1, 0.9, 0.8)];
    const row = (v: number) => Math.round(v * size - 0.5);
    const big = rasterizeLines(lines, size, 25000);
    expect(at(big, size, 1024, row(0.2), 2)).toBeGreaterThan(0);
    expect(big.slice((row(0.5) - 10) * size * LINE_CHANNELS, (row(0.8) + 10) * size * LINE_CHANNELS).some((v) => v > 0)).toBe(false);
  });
});
