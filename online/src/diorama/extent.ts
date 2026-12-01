/**
 * 029 D6/D7 — which piece of ground the diorama shows.
 *
 * Imported by the Player toggle (main chunk), so this file stays free of
 * mesh, camera and WebGL code.
 */
import type { Project } from '../core/models/types';
import { hiddenSpotIdsOf } from '../core/utils/hiddenSpots';
import { cellMeters } from '../core/terrain/relief';
import { TILE_SIZE } from '../core/terrain/elevationSource';

export interface DioramaExtent {
  center: [number, number]; // [lat, lng]
  sideMeters: number;
}

export const MAX_SIDE_METERS = 200_000;
const MIN_SIDE_METERS = 800;
const MARGIN = 1.4; // 20 % on every side
const M_PER_DEG_LAT = 110_540;
const M_PER_DEG_LNG = 111_320;
const DEG = Math.PI / 180;

/**
 * Square block around the bounding box of visible spots (not on a hidden
 * route) and visible route points. Spots faded out by year still count, so
 * the block does not jump while the time slider moves. Null if nothing is
 * visible.
 */
export function dioramaExtent(project: Project): DioramaExtent | null {
  const hiddenSpots = hiddenSpotIdsOf(project.routes);

  let minLat = Infinity, maxLat = -Infinity, minLng = Infinity, maxLng = -Infinity;
  const add = (lat: number, lng: number) => {
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
    if (lng < minLng) minLng = lng;
    if (lng > maxLng) maxLng = lng;
  };
  for (const s of project.spots) if (!hiddenSpots.has(s.id)) add(s.latlng[0], s.latlng[1]);
  // loop, not Math.min(...pts): imported GPX tracks can exceed the argument limit
  for (const r of project.routes) if (!r.hidden) for (const p of r.pts) add(p[0], p[1]);
  if (minLat === Infinity) return null;

  const lat0 = (minLat + maxLat) / 2;
  const lng0 = (minLng + maxLng) / 2;
  const h = (maxLat - minLat) * M_PER_DEG_LAT;
  const w = (maxLng - minLng) * M_PER_DEG_LNG * Math.cos(lat0 * DEG);
  return { center: [lat0, lng0], sideMeters: Math.max(Math.max(w, h) * MARGIN, MIN_SIDE_METERS) };
}

/** D6: show the 3D button only with WebGL2, something visible, and ≤ 200 km. */
export function isDioramaEligible(project: Project, hasWebGL2: boolean): boolean {
  if (!hasWebGL2) return false;
  const e = dioramaExtent(project);
  return e !== null && e.sideMeters <= MAX_SIDE_METERS;
}

/**
 * 038 D1: share the 3D view as the link preview only when the story opens in
 * 3D (037 startView), the editor is on a map base, and the 3D view can run.
 */
export function wantsDioramaCover(project: Project, isMapMode: boolean, webgl2: boolean): boolean {
  return project.startView === '3d' && isMapMode && isDioramaEligible(project, webgl2);
}

/**
 * D7 block coordinates: local equirectangular around the centre, u east and
 * v south, both 0..1 across the block. DEM sampling, land mask, route and
 * pins all go through this one mapping.
 */
export function toBlockUV(latlng: [number, number], e: DioramaExtent): [number, number] {
  const [lat0, lng0] = e.center;
  const x = (latlng[1] - lng0) * M_PER_DEG_LNG * Math.cos(lat0 * DEG);
  const y = (latlng[0] - lat0) * M_PER_DEG_LAT;
  return [x / e.sideMeters + 0.5, 0.5 - y / e.sideMeters];
}

/** Phone-width viewport: lighter mesh and fewer trees. */
export function isNarrowViewport(viewportWidth: number): boolean {
  return viewportWidth < 600;
}

/** Mesh resolution: 192 on narrow (phone) viewports, else 256. */
export function gridSize(viewportWidth: number): 192 | 256 {
  return isNarrowViewport(viewportWidth) ? 192 : 256;
}

const MIN_DEM_ZOOM = 6;
const MAX_DEM_ZOOM = 13;
const MAX_DEM_TILES = 25;

/**
 * Tiles a square of `side` metres can touch at zoom z, assuming the worst
 * alignment ((⌈side / tile⌉ + 1)² ). The real covering set for a given centre
 * is never larger, so a zoom accepted here never exceeds the tile cap.
 */
export function demTileCount(sideMeters: number, z: number, lat: number): number {
  const tileMeters = cellMeters(z, lat) * TILE_SIZE;
  const n = Math.ceil(sideMeters / tileMeters) + 1;
  return n * n;
}

/**
 * Coarsest DEM zoom whose pixel is no wider than one grid cell (6..13), then
 * stepped down while more than 25 tiles would be needed.
 */
export function pickDemZoom(sideMeters: number, grid: number, lat: number): number {
  const target = sideMeters / grid;
  let z = MIN_DEM_ZOOM;
  while (z < MAX_DEM_ZOOM && cellMeters(z, lat) > target) z++;
  while (z > MIN_DEM_ZOOM && demTileCount(sideMeters, z, lat) > MAX_DEM_TILES) z--;
  return z;
}

const MAX_EXAG = 2;

/**
 * Vertical exaggeration from the 5th–95th percentile height range:
 * clamp(0.12 × side / relief, 1, 2). A flat basin gets 2×, mountains 1×.
 * Capped at 2 (designed 4): at 4× the noise and building heights in a flat
 * city basin read as gravel (T10, Taipei Daan).
 */
export function exaggeration(heights: Float32Array, sideMeters: number): number {
  const sorted = Float32Array.from(heights).sort(); // copy: sort() mutates
  const at = (p: number) => sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
  const relief = at(0.95) - at(0.05);
  return Math.min(MAX_EXAG, Math.max(1, (0.12 * sideMeters) / Math.max(relief, 1)));
}

/** Bottom of the block's side walls (scene metres). */
export function baseZ(minElev: number, sideMeters: number, exag: number): number {
  return minElev * exag - 0.08 * sideMeters;
}

/** D8 contour spacing by block size (true heights, not exaggerated). */
export function dioramaContourInterval(sideMeters: number): { minor: number; major: number } {
  if (sideMeters <= 3000) return { minor: 20, major: 100 };
  if (sideMeters <= 8000) return { minor: 50, major: 250 };
  if (sideMeters <= 20_000) return { minor: 100, major: 500 };
  if (sideMeters <= 60_000) return { minor: 200, major: 1000 };
  return { minor: 500, major: 2500 };
}

/** Inverse of toBlockUV. */
export function fromBlockUV(u: number, v: number, e: DioramaExtent): [number, number] {
  const [lat0, lng0] = e.center;
  const x = (u - 0.5) * e.sideMeters;
  const y = (0.5 - v) * e.sideMeters;
  return [lat0 + y / M_PER_DEG_LAT, lng0 + x / (M_PER_DEG_LNG * Math.cos(lat0 * DEG))];
}
