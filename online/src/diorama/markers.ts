/**
 * 032 — every spot stands on a pole in the diorama (number and icon ride in
 * the DOM tag at its top), and buildings and trees around the spots are
 * cleared so the pole and its base are not boxed in.
 */
import { BUILDING_STRIDE } from './gl/buildingProgram';

/**
 * Pole height in scene metres (not exaggerated): 6 % of the side, at least
 * 75 m. QA: 4 % hid models under the pin, 8 % looked oversized (apply).
 */
export function markerHeightFor(sideMeters: number): number {
  return Math.max(75, 0.06 * sideMeters);
}

/** Drops every tree (x, y, z per tree) within r of a spot, horizontally. */
export function clearTreesAround(trees: Float32Array, spots: ReadonlyArray<readonly [number, number]>, r: number): Float32Array {
  if (spots.length === 0) return trees;
  const keep: number[] = [];
  for (let o = 0; o < trees.length; o += 3) {
    if (!spots.some(([x, y]) => Math.hypot(trees[o] - x, trees[o + 1] - y) < r)) keep.push(trees[o], trees[o + 1], trees[o + 2]);
  }
  return keep.length === trees.length ? trees : new Float32Array(keep);
}

/**
 * Drops every building whose footprint (an oriented box) comes within r of a
 * spot, horizontally. Buildings: BUILDING_STRIDE floats (cx, cy, zBase, w, d,
 * angle, h), scene metres; spots: scene x, y.
 */
export function clearAroundSpots(buildings: Float32Array, spots: ReadonlyArray<readonly [number, number]>, r: number): Float32Array {
  if (spots.length === 0) return buildings;
  const keep: number[] = [];
  const n = buildings.length / BUILDING_STRIDE;
  for (let k = 0; k < n; k++) {
    const o = k * BUILDING_STRIDE;
    const cx = buildings[o], cy = buildings[o + 1], hw = buildings[o + 3] / 2, hd = buildings[o + 4] / 2;
    const c = Math.cos(buildings[o + 5]), s = Math.sin(buildings[o + 5]);
    const near = spots.some(([x, y]) => {
      const dx = x - cx, dy = y - cy;
      // into the box's own axes (inverse rotation)
      const lx = dx * c + dy * s, ly = -dx * s + dy * c;
      return Math.hypot(Math.max(Math.abs(lx) - hw, 0), Math.max(Math.abs(ly) - hd, 0)) < r;
    });
    if (!near) keep.push(k);
  }
  if (keep.length === n) return buildings;
  const out = new Float32Array(keep.length * BUILDING_STRIDE);
  keep.forEach((k, i) => out.set(buildings.subarray(k * BUILDING_STRIDE, (k + 1) * BUILDING_STRIDE), i * BUILDING_STRIDE));
  return out;
}
