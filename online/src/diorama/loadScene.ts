/**
 * 029 D7/D9 — everything the diorama needs before the first frame:
 * block extent → DEM tiles (with progress) → heights, exaggeration, base;
 * in parallel, land features when a Protomaps key exists → mask and trees.
 * Network access is injected so this runs in tests.
 */
import type { Project } from '../core/models/types';
import { DemCache, type FetchTile } from '../core/terrain/demCache';
import { terrariumSource } from '../core/terrain/elevationSource';
import { smooth3 } from '../core/terrain/relief';
import { baseZ, dioramaContourInterval, dioramaExtent, exaggeration, gridSize, isNarrowViewport, pickDemZoom, toBlockUV, type DioramaExtent } from './extent';
import { buildMosaic, heightAtUV, sampleHeights, scenePoint } from './dem';
import { buildingTileZoom, fetchBuildings, RAW_STRIDE } from './buildings';
import { BUILDING_STRIDE } from './gl/buildingProgram';
import { fetchLandFeatures, rasterizeMask, type FetchBuffer } from './landMask';
import { rasterizeLines } from './lineMask';
import { clearAroundSpots, clearTreesAround, markerHeightFor } from './markers';
import { peakElevation, pickPeaks, pickPlaces, placeStyle, type LabelStyle } from './labels';
import { hiddenSpotIdsOf } from '../core/utils/hiddenSpots';
import { coveringTiles } from './tiles';
import { placeTrees } from './trees';

export const MASK_SIZE = 512;
// doubled after T10 (2500 read as scattered dots); 032 QA: 5000 buried a city park
// under one carpet of crowns, so 30 % fewer
const TREES_DESKTOP = 3500;
const TREES_PHONE = 1700;
const SMOOTH_PASSES = 2;
// 033 D2: place-name cap
const PLACES_DESKTOP = 8;
const PLACES_PHONE = 5;
// 030 D1: road and river texture, halved on phones
const LINE_SIZE_DESKTOP = 2048;
const LINE_SIZE_PHONE = 1024;
// 031 D2: most buildings kept, largest first
const BUILDINGS_DESKTOP = 20000;
const BUILDINGS_PHONE = 8000;

export interface Scene {
  extent: DioramaExtent;
  grid: number;
  heights: Float32Array;
  exag: number;
  baseZ: number;
  /** Highest exaggerated surface point (scene metres). */
  zTop: number;
  /** Lowest exaggerated ground point (scene metres): the bottom of the mist. */
  zBottom: number;
  contour: { minor: number; major: number };
  mask: Uint8ClampedArray | null;
  /** lineSize² × 3 (R road, G river, B rail), or null without land data. */
  lines: Uint8Array | null;
  lineSize: number;
  /** BUILDING_STRIDE floats per building (cx, cy, zBase, w, d, angle, h), scene metres. */
  buildings: Float32Array;
  /** Highest roof (scene metres), or −Infinity without buildings. */
  buildingTop: number;
  /** x, y, z per tree, scene metres. */
  treeOffsets: Float32Array;
  treeHeight: number;
  /** Spot pole height, scene metres (032). */
  markerHeight: number;
  /** Top of the highest pole (camera framing), or −Infinity without poles. */
  markerTop: number;
  /** 033 D4: place names and peaks, anchored above the drawn ground. */
  labels: SceneLabel[];
}

export interface SceneLabel {
  text: string;
  style: LabelStyle;
  /** Anchor (bottom centre of the label), scene metres. */
  p: [number, number, number];
}

export interface LoadOptions {
  viewportWidth: number;
  protomapsKey?: string;
  fetchDemPixels: FetchTile;
  fetchBuffer: FetchBuffer;
  /** Protomaps name language (033 D1), default 'en'. */
  lang?: string;
  onProgress?: (done: number, total: number) => void;
}

function seedOf(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Null when nothing is visible or any DEM tile fails (the caller offers retry). */
export async function loadScene(project: Project, opts: LoadOptions): Promise<Scene | null> {
  const extent = dioramaExtent(project);
  if (!extent) return null;
  const grid = gridSize(opts.viewportWidth);
  const side = extent.sideMeters;
  const z = pickDemZoom(side, grid, extent.center[0]);
  const tiles = coveringTiles(extent, z);

  // a fresh cache per load: DemCache never retries a failed tile
  const cache = new DemCache(terrariumSource, opts.fetchDemPixels, Math.max(64, tiles.length));
  let done = 0;
  opts.onProgress?.(0, tiles.length);
  const demP = Promise.all(
    tiles.map((t) =>
      cache.get(z, t.x, t.y).then((g) => {
        opts.onProgress?.(++done, tiles.length);
        return g;
      }),
    ),
  );
  const lang = opts.lang ?? 'en';
  // 033 D1: labels come with the buildings' tiles up to 20 km, else with the land tiles
  const labelsFromLand = buildingTileZoom(extent) === null;
  const landP = opts.protomapsKey
    ? fetchLandFeatures(extent, opts.protomapsKey, opts.fetchBuffer, lang, labelsFromLand).catch((err: unknown) => {
        // terrain still renders, just without woods, water and trees
        console.warn('diorama: land features unavailable', err);
        return null;
      })
    : Promise.resolve(null);
  const narrow = isNarrowViewport(opts.viewportWidth);
  const buildingsP = opts.protomapsKey
    ? fetchBuildings(extent, opts.protomapsKey, opts.fetchBuffer, narrow ? BUILDINGS_PHONE : BUILDINGS_DESKTOP, lang).catch(() => null)
    : Promise.resolve(null);
  const [grids, land, rawBuildings] = await Promise.all([demP, landP, buildingsP]);
  // terrain still renders, just without buildings
  if (opts.protomapsKey && rawBuildings === null) console.warn('diorama: buildings unavailable');
  if (grids.some((g) => g === null)) return null;

  const mosaic = buildMosaic(tiles, grids as Float32Array[], z);
  let heights = sampleHeights(mosaic, extent, grid);
  // 30 m SRTM upsampled onto the grid carries noise and city blocks that the
  // banded shading turns into a pebbled surface (T10 screenshots)
  for (let k = 0; k < SMOOTH_PASSES; k++) heights = smooth3(heights, grid);
  const exag = exaggeration(heights, side);
  let lo = Infinity, hi = -Infinity;
  for (const h of heights) {
    if (h < lo) lo = h;
    if (h > hi) hi = h;
  }

  const mask = land && land.polygons.length > 0 ? rasterizeMask(land.polygons, MASK_SIZE) : null;
  const lineSize = narrow ? LINE_SIZE_PHONE : LINE_SIZE_DESKTOP;
  const lines = land && land.lines.length > 0 ? rasterizeLines(land.lines, lineSize, side) : null;
  const uvTrees = mask
    ? placeTrees(mask, MASK_SIZE, side, narrow ? TREES_PHONE : TREES_DESKTOP, seedOf(project.name))
    : [];
  let treeOffsets: Float32Array = new Float32Array(uvTrees.length * 3);
  uvTrees.forEach(([u, v], k) => treeOffsets.set(scenePoint(heights, grid, side, exag, u, v), k * 3));

  // boxes sit on the ground at their centre and reach down one grid cell's
  // height difference, so a box on a slope does not float (031 D2)
  const raw = rawBuildings?.buildings ?? new Float32Array(0);
  const count = raw.length / RAW_STRIDE;
  let buildings: Float32Array = new Float32Array(count * BUILDING_STRIDE);
  for (let k = 0; k < count; k++) {
    const r = k * RAW_STRIDE;
    const u = raw[r + 6], v = raw[r + 7];
    const i = Math.min(grid - 2, Math.floor(u * (grid - 1)));
    const j = Math.min(grid - 2, Math.floor(v * (grid - 1)));
    const corners = [heights[j * grid + i], heights[j * grid + i + 1], heights[(j + 1) * grid + i], heights[(j + 1) * grid + i + 1]];
    const drop = Math.max(...corners) - Math.min(...corners);
    const ground = heightAtUV(heights, grid, u, v);
    const zBase = (ground - drop) * exag;
    const h = (raw[r + 5] + drop) * exag;
    buildings.set([raw[r], raw[r + 1], zBase, raw[r + 2], raw[r + 3], raw[r + 4], h], k * BUILDING_STRIDE);
  }

  // 032 D6: no building over a spot's pole
  const markerHeight = markerHeightFor(side);
  const hidden = hiddenSpotIdsOf(project.routes);
  const modelSpots = project.spots
    .filter((s) => !hidden.has(s.id))
    .map((s) => {
      const [u, v] = toBlockUV(s.latlng, extent);
      return scenePoint(heights, grid, side, exag, u, v);
    });
  const clearXY = modelSpots.map(([x, y]) => [x, y] as const);
  buildings = clearAroundSpots(buildings, clearXY, 0.6 * markerHeight);
  // trees too: a base lost under a wood's crowns does not read as a spot (032 QA)
  treeOffsets = clearTreesAround(treeOffsets, clearXY, 0.6 * markerHeight);
  let buildingTop = -Infinity;
  for (let o = 0; o < buildings.length; o += BUILDING_STRIDE) buildingTop = Math.max(buildingTop, buildings[o + 2] + buildings[o + 6]);
  let markerTop = -Infinity;
  for (const [, , z] of modelSpots) markerTop = Math.max(markerTop, z + markerHeight);

  // 033 D2–D4: text from the raw DEM, anchors on the drawn (smoothed) ground
  const points = labelsFromLand ? land : rawBuildings;
  // lift in scene metres, like the poles (markerHeight is not exaggerated)
  const ground = (uv: [number, number], lift: number): [number, number, number] => {
    const [x, y, zz] = scenePoint(heights, grid, side, exag, uv[0], uv[1]);
    return [x, y, zz + lift];
  };
  const labels: SceneLabel[] = [
    ...pickPeaks(points?.peaks ?? [], (p) => peakElevation(mosaic, p.latlng)).map(
      (k): SceneLabel => ({ text: k.text, style: 'peak', p: ground(k.point.uv, markerHeight * 0.05) }),
    ),
    ...pickPlaces(points?.places ?? [], side, narrow ? PLACES_PHONE : PLACES_DESKTOP).map(
      (pl): SceneLabel => ({ text: pl.name, style: placeStyle(pl), p: ground(pl.uv, markerHeight * 0.3) }),
    ),
  ];

  return {
    extent,
    grid,
    heights,
    exag,
    baseZ: baseZ(lo, side, exag),
    zTop: hi * exag,
    zBottom: lo * exag,
    contour: dioramaContourInterval(side),
    mask,
    lines,
    lineSize,
    buildings,
    buildingTop,
    treeOffsets,
    // 1.5 % of the side (T10 follow-up, was 1 %): visible at any block size up to 20 km
    treeHeight: Math.max(27, side * 0.015),
    markerHeight,
    markerTop,
    labels,
  };
}
