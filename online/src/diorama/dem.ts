/**
 * 029 D7/D10 — heights for the diorama: stitch the covering DEM tiles into
 * one mosaic, sample the block grid from it, and read heights back at any
 * (u, v) for routes, pins and trees.
 */
import { TILE_SIZE } from '../core/terrain/elevationSource';
import { fromBlockUV, type DioramaExtent } from './extent';
import { tileX, tileY, type TileXY } from './tiles';

export interface Mosaic {
  data: Float32Array;
  width: number;
  height: number;
  z: number;
  /** Tile column/row of the mosaic's north-west tile. */
  x0: number;
  y0: number;
}

/**
 * Tiles come from coveringTiles(): row by row, north first, same count per
 * row. Grids are TILE_SIZE² decoded heights.
 */
export function buildMosaic(tiles: TileXY[], grids: Float32Array[], z: number): Mosaic {
  const S = TILE_SIZE;
  const nx = tiles.filter((t) => t.y === tiles[0].y).length;
  const ny = tiles.length / nx;
  const width = nx * S;
  const data = new Float32Array(width * ny * S);
  tiles.forEach((_, k) => {
    const col = k % nx;
    const row = Math.floor(k / nx);
    const g = grids[k];
    for (let r = 0; r < S; r++) data.set(g.subarray(r * S, r * S + S), (row * S + r) * width + col * S);
  });
  return { data, width, height: ny * S, z, x0: tiles[0].x, y0: tiles[0].y };
}

/** Bilinear sample of a row-major w × h grid at pixel (x, y), clamped to its edges. */
function bilinear(data: Float32Array, w: number, h: number, x: number, y: number): number {
  const fx = Math.min(w - 1, Math.max(0, x));
  const fy = Math.min(h - 1, Math.max(0, y));
  const c0 = Math.min(w - 2, Math.floor(fx));
  const r0 = Math.min(h - 2, Math.floor(fy));
  const tx = fx - c0;
  const ty = fy - r0;
  const i = r0 * w + c0;
  const top = data[i] * (1 - tx) + data[i + 1] * tx;
  const bot = data[i + w] * (1 - tx) + data[i + w + 1] * tx;
  return top * (1 - ty) + bot * ty;
}

/** A lat/lng in mosaic pixels (pixel (c, r) spans c..c + 1); shared with 033 peakElevation. */
export function mosaicPixel(m: Mosaic, lat: number, lng: number): [number, number] {
  const n = 2 ** m.z;
  let fx = tileX(lng, n) - m.x0;
  if (fx < 0) fx += n; // block across the antimeridian
  return [fx * TILE_SIZE, (tileY(lat, n) - m.y0) * TILE_SIZE];
}

/** Bilinear height at a lat/lng inside the mosaic (pixel centres at +0.5). */
export function mosaicHeight(m: Mosaic, lat: number, lng: number): number {
  const [px, py] = mosaicPixel(m, lat, lng);
  return bilinear(m.data, m.width, m.height, px - 0.5, py - 0.5);
}

/**
 * grid × grid heights, row 0 north, column 0 west (the mesh layout).
 * Below sea level counts as 0: Terrarium carries bathymetry, and the sea
 * floor would otherwise set the block's base and exaggeration (as in ①).
 */
export function sampleHeights(m: Mosaic, e: DioramaExtent, grid: number): Float32Array {
  const out = new Float32Array(grid * grid);
  for (let j = 0; j < grid; j++) {
    for (let i = 0; i < grid; i++) {
      const [lat, lng] = fromBlockUV(i / (grid - 1), j / (grid - 1), e);
      out[j * grid + i] = Math.max(0, mosaicHeight(m, lat, lng));
    }
  }
  return out;
}

/** Bilinear height at block (u, v) from the sampled grid. */
export function heightAtUV(heights: Float32Array, grid: number, u: number, v: number): number {
  return bilinear(heights, grid, grid, u * (grid - 1), v * (grid - 1));
}

/** Scene position (x east, y north, z up) of block (u, v) lifted by `lift` metres. */
export function scenePoint(
  heights: Float32Array,
  grid: number,
  side: number,
  exag: number,
  u: number,
  v: number,
  lift = 0,
): [number, number, number] {
  return [(u - 0.5) * side, (0.5 - v) * side, (heightAtUV(heights, grid, u, v) + lift) * exag];
}

/**
 * D10: route points every ≤ half a grid cell, with cumulative ground
 * distance (metres) for the dash pattern.
 */
export function densifyRoute(
  uv: Array<[number, number]>,
  grid: number,
  side: number,
): Array<{ u: number; v: number; dist: number }> {
  if (uv.length === 0) return [];
  const maxStep = 0.5 / (grid - 1);
  const out = [{ u: uv[0][0], v: uv[0][1], dist: 0 }];
  let dist = 0;
  for (let k = 1; k < uv.length; k++) {
    const [au, av] = uv[k - 1];
    const [bu, bv] = uv[k];
    const len = Math.hypot(bu - au, bv - av);
    const steps = Math.max(1, Math.ceil(len / maxStep));
    for (let s = 1; s <= steps; s++) {
      dist += (len / steps) * side;
      out.push({ u: au + ((bu - au) * s) / steps, v: av + ((bv - av) * s) / steps, dist });
    }
  }
  return out;
}
