/**
 * 029 D9 — water and woodland from the Protomaps vector tiles the 2D
 * basemap already uses, rasterised into one block-sized mask
 * (R = water, G = wood).
 *
 * Polygons are filled with a plain scanline (even-odd) instead of a canvas,
 * so the same code runs in a worker, on the main thread and in node tests.
 */
import { VectorTile } from '@mapbox/vector-tile';
import Pbf from 'pbf';
import { toBlockUV, type DioramaExtent } from './extent';
import { coveringTiles, tilePointToLatLng } from './tiles';
import { protomapsTileUrl } from '../map/protomapsUrl';
import { readLabelPoints, type LabelPoint } from './labelPoints';

export type LandKind = 'water' | 'wood';

/** One feature in block coordinates; each ring is a flat [u0, v0, u1, v1, …]. */
export interface MaskPolygon {
  kind: LandKind;
  rings: number[][];
}

/** 030 D1: road and waterway lines drawn into the line texture; rail kinds since 033 D6. */
export type LineKind =
  | 'highway'
  | 'major_road'
  | 'minor_road'
  | 'path'
  | 'river'
  | 'stream'
  | 'rail'
  | 'metro'
  | 'funicular'
  | 'aerial';

/** One polyline in block coordinates, flat [u0, v0, u1, v1, …]. */
export interface MaskLine {
  kind: LineKind;
  points: number[];
}

export interface LandFeatures {
  polygons: MaskPolygon[];
  lines: MaskLine[];
  /** 033 D1: filled only with `withLabels` (blocks above 20 km). */
  places: LabelPoint[];
  peaks: LabelPoint[];
}

const WOOD_KINDS = new Set(['wood', 'forest', 'nature_reserve', 'park']);

export function classifyFeature(layerName: string, props: Record<string, unknown>): LandKind | null {
  if (layerName === 'water') return 'water';
  if (layerName === 'landuse' && WOOD_KINDS.has(String(props.kind))) return 'wood';
  return null;
}

const ROAD_KINDS = new Set<LineKind>(['highway', 'major_road', 'minor_road', 'path']);

/**
 * 033 D6: rail kind_detail → line kind. Only running track: QA found
 * disused lines (Jinguashi) and yard, depot, ventilation_shaft, approved,
 * terminal_site (London) under kind = rail; those are skipped.
 */
const RAIL_DETAIL: Record<string, LineKind> = {
  rail: 'rail',
  narrow_gauge: 'rail',
  preserved: 'rail',
  subway: 'metro',
  light_rail: 'metro',
  monorail: 'metro',
  tram: 'metro',
  funicular: 'funicular',
  cable_car: 'aerial',
  gondola: 'aerial',
  chair_lift: 'aerial',
};

/** Tunnels are skipped: drawn on the surface they would cross mountains. */
export function classifyLine(layerName: string, props: Record<string, unknown>): LineKind | null {
  if (layerName === 'roads') {
    if (props.is_tunnel === true) return null;
    if (props.kind === 'rail') return props.kind_detail === undefined ? 'rail' : (RAIL_DETAIL[String(props.kind_detail)] ?? null);
    const kind = String(props.kind) as LineKind;
    return ROAD_KINDS.has(kind) ? kind : null;
  }
  if (layerName === 'water') return props.kind === 'river' ? 'river' : 'stream';
  return null;
}

const MAX_TILE_ZOOM = 13;
const MIN_TILE_ZOOM = 9;
const MAX_TILES = 25;

/** z13 down to z9 until the block needs at most 25 tiles; null if even z9 needs more. */
export function landTileZoom(e: DioramaExtent): number | null {
  for (let z = MAX_TILE_ZOOM; z >= MIN_TILE_ZOOM; z--) {
    if (coveringTiles(e, z).length <= MAX_TILES) return z;
  }
  return null;
}

/** Tile-local point → D7 block (u, v). */
export function tileToUV(
  tileZ: number,
  tileX: number,
  tileY: number,
  px: number,
  py: number,
  tileExtent: number,
  e: DioramaExtent,
): [number, number] {
  return toBlockUV(tilePointToLatLng(tileZ, tileX, tileY, px, py, tileExtent), e);
}

/** size × size RGBA mask: R 255 = water, G 255 = wood, A 255. */
export function rasterizeMask(polys: MaskPolygon[], size = 512): Uint8ClampedArray {
  const out = new Uint8ClampedArray(size * size * 4);
  for (let i = 3; i < out.length; i += 4) out[i] = 255;
  const xs: number[] = [];
  for (const poly of polys) {
    const channel = poly.kind === 'water' ? 0 : 1;
    // Bucket each edge under the rows it can cross, so a row only visits its
    // own edges: a long coastline costs edges + crossings, not rows × edges.
    let rowStart = size, rowEnd = -1;
    const edges: number[] = []; // ax, ay, bx, by per edge
    const spans: number[] = []; // first, last row per edge
    for (const ring of poly.rings) {
      const n = ring.length / 2;
      for (let k = 0; k < n; k++) {
        const ax = ring[k * 2], ay = ring[k * 2 + 1];
        const bx = ring[((k + 1) % n) * 2], by = ring[((k + 1) % n) * 2 + 1];
        if (ay === by) continue; // horizontal: never crosses a sample row
        // one row of slack each way; the exact test below decides
        const r0 = Math.max(0, Math.floor(Math.min(ay, by) * size - 0.5));
        const r1 = Math.min(size - 1, Math.ceil(Math.max(ay, by) * size - 0.5));
        if (r0 > r1) continue;
        edges.push(ax, ay, bx, by);
        spans.push(r0, r1);
        if (r0 < rowStart) rowStart = r0;
        if (r1 > rowEnd) rowEnd = r1;
      }
    }
    if (rowEnd < rowStart) continue;
    const byRow: number[][] = Array.from({ length: rowEnd - rowStart + 1 }, () => []);
    for (let e = 0; e < spans.length / 2; e++) {
      for (let r = spans[e * 2]; r <= spans[e * 2 + 1]; r++) byRow[r - rowStart].push(e);
    }
    for (let row = rowStart; row <= rowEnd; row++) {
      const y = (row + 0.5) / size; // sample at the pixel centre
      xs.length = 0;
      for (const e of byRow[row - rowStart]) {
        const ax = edges[e * 4], ay = edges[e * 4 + 1], bx = edges[e * 4 + 2], by = edges[e * 4 + 3];
        if (ay <= y !== by <= y) xs.push(ax + ((y - ay) / (by - ay)) * (bx - ax));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        // pixels whose centre lies inside [xs[k], xs[k + 1])
        const c0 = Math.max(0, Math.ceil(xs[k] * size - 0.5));
        const c1 = Math.min(size - 1, Math.ceil(xs[k + 1] * size - 0.5) - 1);
        for (let c = c0; c <= c1; c++) out[(row * size + c) * 4 + channel] = 255;
      }
    }
  }
  return out;
}

export type FetchBuffer = (url: string) => Promise<ArrayBuffer>;

const LINESTRING = 2;
const POLYGON = 3;

/**
 * Water and wood polygons, road and waterway lines of every tile under the
 * block, in block (u, v), plus place names and peaks with `withLabels`.
 * Empty lists when the block is too large for any tile zoom; null when any
 * tile fails, so the caller draws terrain only instead of a forest cut off at
 * a tile edge.
 */
export async function fetchLandFeatures(
  e: DioramaExtent,
  key: string,
  fetcher: FetchBuffer,
  lang = 'en',
  withLabels = false,
): Promise<LandFeatures | null> {
  const z = landTileZoom(e);
  if (z === null) return { polygons: [], lines: [], places: [], peaks: [] };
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
  const polygons: MaskPolygon[] = [];
  const lines: MaskLine[] = [];
  const places: LabelPoint[] = [];
  const peaks: LabelPoint[] = [];
  tiles.forEach((t, ti) => {
    const vt = new VectorTile(new Pbf(buffers[ti]));
    if (withLabels) {
      const labels = readLabelPoints(vt, z, t, e, lang);
      places.push(...labels.places);
      peaks.push(...labels.peaks);
    }
    for (const layerName of ['water', 'landuse', 'roads']) {
      const layer = vt.layers[layerName];
      if (!layer) continue;
      for (let i = 0; i < layer.length; i++) {
        const f = layer.feature(i);
        const toUV = (ring: Array<{ x: number; y: number }>) => {
          const flat: number[] = [];
          for (const p of ring) flat.push(...tileToUV(z, t.x, t.y, p.x, p.y, f.extent, e));
          return flat;
        };
        if (f.type === POLYGON) {
          const kind = classifyFeature(layerName, f.properties);
          if (kind) polygons.push({ kind, rings: f.loadGeometry().map(toUV) });
        } else if (f.type === LINESTRING) {
          const kind = classifyLine(layerName, f.properties);
          if (kind) for (const part of f.loadGeometry()) lines.push({ kind, points: toUV(part) });
        }
      }
    }
  });
  return { polygons, lines, places, peaks };
}
