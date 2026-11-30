/**
 * 033 D2–D4 — which place names and peaks the diorama labels, the peaks'
 * elevation from the raw DEM, and the screen-rectangle test for hiding
 * labels that collide.
 */
import { mosaicPixel, type Mosaic } from './dem';
import type { LabelPoint } from './labelPoints';

/** CSS modifier of a diorama label: a peak, or a place name in three sizes. */
export type LabelStyle = 'peak' | 'place-l' | 'place-m' | 'place-s';

/** First point of each name, in order: tile buffers and OSM repeat names (033 QA: two 柴竹圍). */
function uniqueByName<T extends { name: string }>(list: T[]): T[] {
  const seen = new Set<string>();
  return list.filter((p) => {
    if (seen.has(p.name)) return false;
    seen.add(p.name);
    return true;
  });
}

const KIND_PRIORITY: Record<string, number> = { locality: 0, macrohood: 1, neighbourhood: 2 };

/** D2: kinds shown at each block size. */
function placeAllowed(p: LabelPoint, sideMeters: number): boolean {
  if (sideMeters <= 3000) return p.kind in KIND_PRIORITY;
  if (sideMeters <= 20000) return p.kind === 'locality' || p.kind === 'macrohood';
  return p.kind === 'locality' && (p.detail === 'city' || p.detail === 'town');
}

/** D2: kind, then population, then nearer the block centre, then name; each name once. */
export function pickPlaces(points: LabelPoint[], sideMeters: number, max: number): LabelPoint[] {
  const centre = (p: LabelPoint) => Math.hypot(p.uv[0] - 0.5, p.uv[1] - 0.5);
  const sorted = points
    .filter((p) => placeAllowed(p, sideMeters))
    .sort(
      (a, b) =>
        KIND_PRIORITY[a.kind] - KIND_PRIORITY[b.kind] ||
        b.rank - a.rank ||
        centre(a) - centre(b) ||
        a.name.localeCompare(b.name),
    );
  return uniqueByName(sorted).slice(0, max);
}

/** D4: city large; town and macrohood medium; the rest small. */
export function placeStyle(p: LabelPoint): LabelStyle {
  if (p.detail === 'city') return 'place-l';
  if (p.detail === 'town' || p.kind === 'macrohood') return 'place-m';
  return 'place-s';
}

/**
 * D3: the highest raw DEM pixel in the 3 × 3 around the point, rounded to a
 * metre. The smoothed grid shaves summits, and the OSM node may sit a pixel
 * or two off the top.
 */
export function peakElevation(m: Mosaic, latlng: [number, number]): number {
  const [px, py] = mosaicPixel(m, latlng[0], latlng[1]);
  const cx = Math.floor(px), cy = Math.floor(py);
  let best = -Infinity;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const x = cx + dx, y = cy + dy;
      if (x < 0 || y < 0 || x >= m.width || y >= m.height) continue;
      best = Math.max(best, m.data[y * m.width + x]);
    }
  }
  return best === -Infinity ? 0 : Math.round(best);
}

export interface PickedPeak {
  point: LabelPoint;
  elevation: number;
  text: string;
}

/** D3: the highest `max` peaks, each name once; no number when the elevation is 0 or below. */
export function pickPeaks(points: LabelPoint[], heightAt: (p: LabelPoint) => number, max = 5): PickedPeak[] {
  return uniqueByName(points)
    .map((point) => ({ point, elevation: heightAt(point) }))
    .sort((a, b) => b.elevation - a.elevation || a.point.name.localeCompare(b.point.name))
    .slice(0, max)
    .map((p) => ({ ...p, text: p.elevation > 0 ? `▲ ${p.point.name} ${p.elevation} m` : `▲ ${p.point.name}` }));
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** True when the rectangles share area; touching edges do not count. */
export function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}
