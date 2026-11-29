/**
 * 029 D3 — hand-drawn relief: banded hillshade + contour lines.
 *
 * Pure functions; the terrain worker and the main-thread fallback both call
 * reliefPixels(). Output is transparent RGBA: only the shaded side gets ink,
 * so the layer composites over any basemap with plain alpha (and the export
 * canvas needs no blend emulation).
 *
 * Grid orientation: row index j grows southward, column index i eastward.
 */
import { TILE_SIZE } from './elevationSource';
import { PADDED } from './demCache';

export interface Sun {
  azimuth: number; // degrees clockwise from north
  altitude: number; // degrees above horizon
}

export const SUN: Sun = { azimuth: 315, altitude: 45 };
/** Lambert shade of flat ground under SUN (cos of 45° zenith). */
export const SHADE_FLAT = Math.cos(Math.PI / 4);

const EARTH_CIRCUMFERENCE = 40075016.686;
const DEG = Math.PI / 180;

/** Ground width of one pixel of a 256-px tile at zoom z and latitude lat. */
export function cellMeters(z: number, lat: number): number {
  return (EARTH_CIRCUMFERENCE * Math.cos(lat * DEG)) / (TILE_SIZE * 2 ** z);
}

/** Minor / major contour spacing in metres for map zoom z (D3 table). */
export function contourInterval(z: number): { minor: number; major: number } {
  if (z <= 9) return { minor: 500, major: 2500 };
  if (z === 10) return { minor: 200, major: 1000 };
  if (z === 11) return { minor: 100, major: 500 };
  if (z === 12) return { minor: 50, major: 250 };
  // z13 and up: 30 m SRTM cannot carry 10 m lines (they trace noise and,
  // in cities, building heights), so the spacing stops at 20 m.
  return { minor: 20, major: 100 };
}

export interface ReliefStyle {
  /** Vertical exaggeration for shading only (contours use true heights). */
  exag: number;
  contours: boolean;
  /** 3×3 blur passes before contouring; upsampled z13+ data is noisier. */
  smoothPasses: number;
}

/**
 * Per-zoom tuning (apply-time G4, 2026-11-29 screenshots): at small scales a
 * pixel spans kilometres, slopes flatten into the transparent band and
 * 500 m contours turn into scattered squiggles, so shading is exaggerated and
 * contours are dropped at z8 and below.
 */
export function reliefStyle(z: number): ReliefStyle {
  const exag = z >= 10 ? 1 : z === 9 ? 1.5 : z === 8 ? 2 : z === 7 ? 3 : 4;
  return { exag, contours: z >= 9, smoothPasses: z >= 13 ? 2 : 1 };
}

/** Central-difference gradient: dzdx positive eastward, dzdy positive northward. */
export function gradient(
  grid: Float32Array,
  size: number,
  i: number,
  j: number,
  cell: number,
): { dzdx: number; dzdy: number } {
  const at = (c: number, r: number) => grid[r * size + c];
  return {
    dzdx: (at(i + 1, j) - at(i - 1, j)) / (2 * cell),
    dzdy: (at(i, j - 1) - at(i, j + 1)) / (2 * cell),
  };
}

/** Lambert shade (0..1) at interior grid point (i, j). */
export function shadeAt(
  grid: Float32Array,
  size: number,
  i: number,
  j: number,
  cell: number,
  sun: Sun,
): number {
  const { dzdx, dzdy } = gradient(grid, size, i, j, cell);
  const slope = Math.atan(Math.hypot(dzdx, dzdy));
  // aspect = downslope direction, clockwise from north
  const aspect = Math.atan2(-dzdx, -dzdy);
  const zenith = (90 - sun.altitude) * DEG;
  const s =
    Math.cos(zenith) * Math.cos(slope) +
    Math.sin(zenith) * Math.sin(slope) * Math.cos(sun.azimuth * DEG - aspect);
  return Math.max(0, Math.min(1, s));
}

/** Hand-drawn ink on light paper: 2D relief on light basemaps and the 3D block's lines. */
export const RELIEF_INK = '#3b2f22';

/** Lower edges of bands 0, 1, 2 as `shade − SHADE_FLAT` (D3; the diorama shader uses the same). */
export const BAND_EDGES = [-0.05, -0.15, -0.3] as const;

/** D3 bands by darkness relative to flat ground; intervals are [low, high). */
export function shadeBand(shade: number): 0 | 1 | 2 | 3 {
  const d = shade - SHADE_FLAT;
  if (d >= BAND_EDGES[0]) return 0;
  if (d >= BAND_EDGES[1]) return 1;
  if (d >= BAND_EDGES[2]) return 2;
  return 3;
}

const BAND_ALPHA = [0, 0.1, 0.2, 0.32];
// fine and light: shading carries the landform, lines stay in the background
// (apply-time G4: variant C chosen over 0.18 / 0.45 with halo, 2026-11-29)
const MINOR_ALPHA = 0.12;
const MAJOR_ALPHA = 0.3;

/** 3×3 box blur, edges replicated. */
export function smooth3(grid: Float32Array, size: number): Float32Array {
  const out = new Float32Array(grid.length);
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      let sum = 0;
      for (let dr = -1; dr <= 1; dr++) {
        const rr = Math.min(size - 1, Math.max(0, r + dr));
        for (let dc = -1; dc <= 1; dc++) {
          const cc = Math.min(size - 1, Math.max(0, c + dc));
          sum += grid[rr * size + cc];
        }
      }
      out[r * size + c] = sum / 9;
    }
  }
  return out;
}

type Seg = [number, number, number, number];

/** Segments where `level` crosses the cell whose top-left corner is (c, r). */
function cellSegments(
  tl: number,
  tr: number,
  br: number,
  bl: number,
  c: number,
  r: number,
  level: number,
  out: Seg[],
): void {
  const pts: Array<[number, number]> = [];
  const cross = (a: number, b: number) => (level - a) / (b - a);
  if (tl < level !== tr < level) pts.push([c + cross(tl, tr), r]); // top
  if (tr < level !== br < level) pts.push([c + 1, r + cross(tr, br)]); // right
  if (bl < level !== br < level) pts.push([c + cross(bl, br), r + 1]); // bottom
  if (tl < level !== bl < level) pts.push([c, r + cross(tl, bl)]); // left
  if (pts.length === 2) {
    out.push([pts[0][0], pts[0][1], pts[1][0], pts[1][1]]);
  } else if (pts.length === 4) {
    // saddle: resolve with the cell centre
    const [top, right, bottom, left] = pts;
    const centreAbove = (tl + tr + br + bl) / 4 >= level;
    if (centreAbove === tl >= level) {
      out.push([top[0], top[1], right[0], right[1]], [bottom[0], bottom[1], left[0], left[1]]);
    } else {
      out.push([top[0], top[1], left[0], left[1]], [right[0], right[1], bottom[0], bottom[1]]);
    }
  }
}

/** Contour segments for one level, in grid coordinates (x = column, y = row). */
export function marchingSquares(grid: Float32Array, size: number, level: number): Seg[] {
  const out: Seg[] = [];
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const i = r * size + c;
      cellSegments(grid[i], grid[i + 1], grid[i + size + 1], grid[i + size], c, r, level, out);
    }
  }
  return out;
}

/** Minimum on-screen spacing (px) between neighbouring lines, else they are skipped. */
const MIN_MINOR_SPACING_PX = 6;
const MIN_MAJOR_SPACING_PX = 3;

/**
 * Every contour segment, tagged major or minor; only the levels each cell
 * spans. Where the slope packs lines closer than the minimum spacing they are
 * dropped (minor first, then major), the usual cartographic thinning; without
 * it steep terrain turns into a solid dark mass.
 */
function allContours(grid: Float32Array, size: number, minor: number, major: number) {
  const segs: Seg[] = [];
  const isMajor: boolean[] = [];
  const tmp: Seg[] = [];
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const i = r * size + c;
      const tl = grid[i], tr = grid[i + 1], br = grid[i + size + 1], bl = grid[i + size];
      const lo = Math.min(tl, tr, br, bl);
      const hi = Math.max(tl, tr, br, bl);
      // metres of rise per pixel across this cell
      const risePx = Math.hypot(tr + br - tl - bl, bl + br - tl - tr) / 2;
      const minorOk = risePx === 0 || minor / risePx >= MIN_MINOR_SPACING_PX;
      const majorOk = risePx === 0 || major / risePx >= MIN_MAJOR_SPACING_PX;
      if (!majorOk) continue;
      for (let level = Math.ceil(lo / minor) * minor; level <= hi; level += minor) {
        if (level <= 0) continue; // sea level and below: no contours (D3)
        const maj = level % major === 0;
        if (!maj && !minorOk) continue;
        tmp.length = 0;
        cellSegments(tl, tr, br, bl, c, r, level, tmp);
        for (const s of tmp) {
          segs.push(s);
          isMajor.push(maj);
        }
      }
    }
  }
  return { segs, isMajor };
}

function parseHex(hex: string): [number, number, number] {
  const v = parseInt(hex.slice(1), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

/**
 * 256×256 RGBA relief tile from a 258×258 padded elevation grid.
 * Pixel (c, r) sits on padded index (c + 1, r + 1).
 */
export function reliefPixels(
  grid258: Float32Array,
  z: number,
  lat: number,
  ink: string,
): Uint8ClampedArray {
  const S = TILE_SIZE;
  const cell = cellMeters(z, lat);
  const alpha = new Float32Array(S * S);
  // Terrarium carries bathymetry; the sea floor is not drawn (D3). Land below
  // sea level (Dead Sea, Jordan valley) is flattened too: known limitation.
  const land = new Float32Array(grid258.length);
  for (let k = 0; k < land.length; k++) land[k] = grid258[k] > 0 ? grid258[k] : 0;

  const style = reliefStyle(z);
  // exaggerating heights by k equals shrinking the cell by k
  const shadeCell = cell / style.exag;
  for (let r = 0; r < S; r++) {
    for (let c = 0; c < S; c++) {
      alpha[r * S + c] = BAND_ALPHA[shadeBand(shadeAt(land, PADDED, c + 1, r + 1, shadeCell, SUN))];
    }
  }

  const { minor, major } = contourInterval(z);
  let smoothed: Float32Array = land;
  for (let k = 0; k < style.smoothPasses; k++) smoothed = smooth3(smoothed, PADDED);
  const { segs, isMajor } = style.contours
    ? allContours(smoothed, PADDED, minor, major)
    : { segs: [] as Seg[], isMajor: [] as boolean[] };
  const line = new Float32Array(S * S);
  const plot = (x: number, y: number, a: number) => {
    const c = Math.floor(x);
    const r = Math.floor(y);
    if (c < 0 || r < 0 || c >= S || r >= S) return;
    const k = r * S + c;
    if (a > line[k]) line[k] = a;
  };
  for (let s = 0; s < segs.length; s++) {
    // padded coords → pixel space (pixel c's centre is at c + 0.5)
    const [x1, y1, x2, y2] = segs[s];
    const ax = x1 - 0.5, ay = y1 - 0.5, bx = x2 - 0.5, by = y2 - 0.5;
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const maj = isMajor[s];
    for (let t = 0; t <= steps; t++) {
      const x = ax + ((bx - ax) * t) / steps;
      const y = ay + ((by - ay) * t) / steps;
      plot(x, y, maj ? MAJOR_ALPHA : MINOR_ALPHA);
    }
  }

  const [ir, ig, ib] = parseHex(ink);
  const out = new Uint8ClampedArray(S * S * 4);
  for (let k = 0; k < S * S; k++) {
    const a = 1 - (1 - alpha[k]) * (1 - line[k]);
    if (a <= 0) continue;
    const p = k * 4;
    out[p] = ir;
    out[p + 1] = ig;
    out[p + 2] = ib;
    out[p + 3] = Math.round(a * 255);
  }
  return out;
}

/** True when no pixel has ink (the layer then skips the canvas). */
export function isEmptyRelief(px: Uint8ClampedArray): boolean {
  for (let i = 3; i < px.length; i += 4) if (px[i] !== 0) return false;
  return true;
}
