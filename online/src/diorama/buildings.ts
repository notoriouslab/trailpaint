/**
 * 031 D1/D2 — buildings as small boxes: each OSM footprint from the
 * Protomaps buildings layer becomes its minimum-area bounding rectangle,
 * drawn later as one instanced unit cube.
 */
import { VectorTile } from '@mapbox/vector-tile';
import Pbf from 'pbf';
import type { DioramaExtent } from './extent';
import { tileToUV, type FetchBuffer } from './landMask';
import { coveringTiles } from './tiles';
import { protomapsTileUrl } from '../map/protomapsUrl';
import { readLabelPoints, type LabelPoint } from './labelPoints';

/** Same limit as the trees. 032 QA raised 10 → 20 km so city walks (London: 12 km of route, 16.8 km block) get their landmarks. */
export const BUILDING_MAX_SIDE = 20000;
/** Two storeys when OSM has no height. */
export const DEFAULT_HEIGHT = 6;
const MAX_TILES = 25;
const POLYGON = 3;
/** Floats per building from fetchBuildings: cx, cy, w, d, angle, height, u, v. */
export const RAW_STRIDE = 8;

/**
 * z15 carries every building, z14 to z12 only large ones (031 measured 5,916,
 * 61, 28 and 8 in one Taipei tile). Use the most detailed zoom that needs ≤ 25 tiles.
 */
export function buildingTileZoom(e: DioramaExtent): number | null {
  if (e.sideMeters > BUILDING_MAX_SIDE) return null;
  for (const z of [15, 14, 13, 12]) if (coveringTiles(e, z).length <= MAX_TILES) return z;
  return null;
}

export interface OrientedBox {
  cx: number;
  cy: number;
  /** Extent along `angle`. */
  w: number;
  /** Extent across `angle`. */
  d: number;
  /** Radians, direction of the w side. */
  angle: number;
}

/** Convex hull (monotone chain) of flat [x0, y0, x1, y1, …] points. */
function hull(points: Array<[number, number]>): Array<[number, number]> {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (pts.length < 3) return pts;
  const cross = (o: [number, number], a: [number, number], b: [number, number]) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: Array<[number, number]> = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper: Array<[number, number]> = [];
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
    upper.push(p);
  }
  return lower.slice(0, -1).concat(upper.slice(0, -1));
}

/**
 * Minimum-area bounding rectangle: one side always lies on a hull edge, so
 * trying every hull edge direction is exact (rotating calipers, brute force).
 */
export function orientedBox(ring: number[]): OrientedBox | null {
  const pts: Array<[number, number]> = [];
  for (let k = 0; k + 1 < ring.length; k += 2) pts.push([ring[k], ring[k + 1]]);
  // MVT rings repeat the first point at the end
  if (pts.length > 1 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) pts.pop();
  if (pts.length < 3) return null;
  const h = hull(pts);
  if (h.length < 3) return null;
  let best: OrientedBox | null = null;
  let bestArea = Infinity;
  for (let i = 0; i < h.length; i++) {
    const [ax, ay] = h[i];
    const [bx, by] = h[(i + 1) % h.length];
    const angle = Math.atan2(by - ay, bx - ax);
    const c = Math.cos(angle), s = Math.sin(angle);
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    for (const [x, y] of h) {
      const u = x * c + y * s;
      const v = -x * s + y * c;
      if (u < u0) u0 = u;
      if (u > u1) u1 = u;
      if (v < v0) v0 = v;
      if (v > v1) v1 = v;
    }
    const area = (u1 - u0) * (v1 - v0);
    if (area < bestArea) {
      bestArea = area;
      const mu = (u0 + u1) / 2, mv = (v0 + v1) / 2;
      best = { cx: mu * c - mv * s, cy: mu * s + mv * c, w: u1 - u0, d: v1 - v0, angle };
    }
  }
  return best;
}

export interface BuildingTiles {
  /** RAW_STRIDE floats per building. */
  buildings: Float32Array;
  /** 033 D1: place names and peaks from the same tiles. */
  places: LabelPoint[];
  peaks: LabelPoint[];
}

/**
 * Boxes of every building under the block: RAW_STRIDE floats each
 * (cx, cy, w, d, angle in scene metres / radians, height in metres, u, v of
 * the centre), largest footprints first, at most `max`, plus the tiles'
 * place names and peaks (033 D1). Empty when the block is too large; null
 * when any tile fails, so no half-built town is drawn.
 */
export async function fetchBuildings(
  e: DioramaExtent,
  key: string,
  fetcher: FetchBuffer,
  max: number,
  lang = 'en',
): Promise<BuildingTiles | null> {
  const z = buildingTileZoom(e);
  if (z === null) return { buildings: new Float32Array(0), places: [], peaks: [] };
  const tiles = coveringTiles(e, z);
  let buffers: ArrayBuffer[];
  try {
    buffers = await Promise.all(
      tiles.map((t) =>
        fetcher(protomapsTileUrl(z, t.x, t.y, key)),
      ),
    );
  } catch {
    return null;
  }
  const side = e.sideMeters;
  const boxes: Array<OrientedBox & { height: number }> = [];
  const places: LabelPoint[] = [];
  const peaks: LabelPoint[] = [];
  tiles.forEach((t, ti) => {
    const vt = new VectorTile(new Pbf(buffers[ti]));
    const labels = readLabelPoints(vt, z, t, e, lang);
    places.push(...labels.places);
    peaks.push(...labels.peaks);
    const layer = vt.layers.buildings;
    if (!layer) return;
    for (let i = 0; i < layer.length; i++) {
      const f = layer.feature(i);
      if (f.type !== POLYGON || f.properties.kind !== 'building') continue;
      const outer = f.loadGeometry()[0];
      if (!outer) continue;
      const flat: number[] = [];
      for (const p of outer) {
        const [u, v] = tileToUV(z, t.x, t.y, p.x, p.y, f.extent, e);
        flat.push((u - 0.5) * side, (0.5 - v) * side);
      }
      const box = orientedBox(flat);
      if (!box) continue;
      const u = box.cx / side + 0.5, v = 0.5 - box.cy / side;
      if (u < 0 || u > 1 || v < 0 || v > 1) continue;
      const hgt = f.properties.height;
      boxes.push({ ...box, height: typeof hgt === 'number' && hgt > 0 ? hgt : DEFAULT_HEIGHT });
    }
  });
  boxes.sort((a, b) => b.w * b.d - a.w * a.d);
  const kept = boxes.slice(0, max);
  const out = new Float32Array(kept.length * RAW_STRIDE);
  kept.forEach((b, k) => {
    out.set([b.cx, b.cy, b.w, b.d, b.angle, b.height, b.cx / side + 0.5, 0.5 - b.cy / side], k * RAW_STRIDE);
  });
  return { buildings: out, places, peaks };
}
