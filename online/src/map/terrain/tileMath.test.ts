import { describe, it, expect } from 'vitest';
import { DEM_MAX_ZOOM, demTileFor, paddedIndex, resamplePadded, tileCenterLat } from './tileMath';
import { PADDED } from '../../core/terrain/demCache';

describe('demTileFor', () => {
  it('uses the map tile itself up to z13', () => {
    expect(demTileFor(12, 3430, 1755)).toEqual({ dz: 12, dx: 3430, dy: 1755, sub: { x0: 0, y0: 0, s: 1 } });
    expect(DEM_MAX_ZOOM).toBe(13);
  });

  it('maps z15 onto its z13 parent with s = 4', () => {
    // 27443 = 6860*4 + 3, 14043 = 3510*4 + 3
    expect(demTileFor(15, 27443, 14043)).toEqual({
      dz: 13,
      dx: 6860,
      dy: 3510,
      sub: { x0: 192, y0: 192, s: 4 },
    });
    expect(demTileFor(14, 2, 5).sub).toEqual({ x0: 0, y0: 128, s: 2 });
  });
});

describe('paddedIndex', () => {
  it('is the identity at s = 1', () => {
    for (const k of [0, 1, 128, 257]) expect(paddedIndex(k, 0, 1)).toBe(k);
  });

  it('stays inside [0, 257] for every sub-tile at s = 2, 4 and 32', () => {
    for (const s of [2, 4, 32]) {
      for (let sub = 0; sub < s; sub++) {
        const x0 = (sub * 256) / s;
        expect(paddedIndex(0, x0, s)).toBeGreaterThanOrEqual(0);
        expect(paddedIndex(257, x0, s)).toBeLessThanOrEqual(257);
      }
    }
  });

  it('gives neighbouring sub-tiles identical samples on their shared edge', () => {
    for (const s of [2, 4, 32]) {
      const a = 0;
      const b = 256 / s;
      expect(paddedIndex(256, a, s)).toBeCloseTo(paddedIndex(0, b, s), 10);
      expect(paddedIndex(257, a, s)).toBeCloseTo(paddedIndex(1, b, s), 10);
    }
  });
});

describe('resamplePadded', () => {
  const ramp = () => {
    const g = new Float32Array(PADDED * PADDED);
    for (let r = 0; r < PADDED; r++) for (let c = 0; c < PADDED; c++) g[r * PADDED + c] = 3 * c + 7 * r;
    return g;
  };

  it('returns the grid unchanged at s = 1', () => {
    const g = ramp();
    expect(resamplePadded(g, 0, 0, 1)).toBe(g);
  });

  it('keeps a linear ramp linear (bilinear does not distort)', () => {
    const out = resamplePadded(ramp(), 64, 128, 4);
    expect(out.length).toBe(PADDED * PADDED);
    const at = (r: number, c: number) => out[r * PADDED + c];
    // value = 3*idxC + 7*idxR with idx = x0 + (k-0.5)/s + 0.5
    const expected = (r: number, c: number) => 3 * paddedIndex(c, 64, 4) + 7 * paddedIndex(r, 128, 4);
    for (const [r, c] of [[0, 0], [10, 200], [257, 257], [128, 3]]) {
      expect(at(r, c)).toBeCloseTo(expected(r, c), 3);
    }
  });
});

describe('tileCenterLat', () => {
  it('is 0 at the middle of z1 and ~24.9° for the Taipei test tile', () => {
    expect(tileCenterLat(1, 0.5)).toBeCloseTo(0, 6);
    expect(tileCenterLat(12, 1755)).toBeCloseTo(24.9, 1);
  });
});
