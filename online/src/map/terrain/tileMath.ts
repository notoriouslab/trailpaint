/**
 * 029 D2 — map tile ↔ DEM tile mapping.
 *
 * SRTM reaches its native resolution around z12–13, so map tiles above z13
 * reuse their z13 ancestor and resample the matching sub-square.
 */
import { PADDED } from '../../core/terrain/demCache';

export const DEM_MAX_ZOOM = 13;

export interface DemTile {
  dz: number;
  dx: number;
  dy: number;
  /** Sub-square of the DEM tile: offset (DEM px) and scale s = 2^(z − dz). */
  sub: { x0: number; y0: number; s: number };
}

export function demTileFor(z: number, x: number, y: number): DemTile {
  if (z <= DEM_MAX_ZOOM) return { dz: z, dx: x, dy: y, sub: { x0: 0, y0: 0, s: 1 } };
  const s = 2 ** (z - DEM_MAX_ZOOM);
  return {
    dz: DEM_MAX_ZOOM,
    dx: Math.floor(x / s),
    dy: Math.floor(y / s),
    sub: { x0: ((x % s) * 256) / s, y0: ((y % s) * 256) / s, s },
  };
}

/**
 * Continuous padded-grid index sampled by output index k (D2): padded index
 * k' has its pixel centre at DEM coordinate k' − 0.5, output index k at
 * x0 + (k − 0.5) / s. Neighbouring sub-tiles share edge samples exactly.
 */
export function paddedIndex(k: number, x0: number, s: number): number {
  return x0 + (k - 0.5) / s + 0.5;
}

/** 258×258 grid for a sub-square of a padded DEM grid (bilinear). */
export function resamplePadded(grid: Float32Array, x0: number, y0: number, s: number): Float32Array {
  if (s === 1) return grid;
  const N = PADDED;
  const out = new Float32Array(N * N);
  for (let r = 0; r < N; r++) {
    const fy = paddedIndex(r, y0, s);
    const r0 = Math.min(N - 2, Math.floor(fy));
    const ty = fy - r0;
    for (let c = 0; c < N; c++) {
      const fx = paddedIndex(c, x0, s);
      const c0 = Math.min(N - 2, Math.floor(fx));
      const tx = fx - c0;
      const i = r0 * N + c0;
      const top = grid[i] * (1 - tx) + grid[i + 1] * tx;
      const bot = grid[i + N] * (1 - tx) + grid[i + N + 1] * tx;
      out[r * N + c] = top * (1 - ty) + bot * ty;
    }
  }
  return out;
}

/** Latitude at a fractional web-mercator tile row (y = 0 is the north edge of row 0). */
export function tileYToLat(z: number, y: number): number {
  const n = Math.PI * (1 - (2 * y) / 2 ** z);
  return (Math.atan(Math.sinh(n)) * 180) / Math.PI;
}

/** Latitude of a web-mercator tile row's centre. */
export function tileCenterLat(z: number, y: number): number {
  return tileYToLat(z, y + 0.5);
}
