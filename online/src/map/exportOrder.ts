/**
 * 029 D5: export draws tiles in the order the browser stacks them.
 *
 * Tiles are collected in DOM order, but Leaflet stacks layers by the
 * z-index on each `.leaflet-layer` container (basemap 0, terrain 2,
 * era overlay 3). Leaflet's default for a layer without one is 1.
 */
const DEFAULT_Z = 1;

function toZ(zIndex: string): number {
  const n = Number.parseInt(zIndex, 10);
  return Number.isFinite(n) ? n : DEFAULT_Z;
}

/** Stable sort by z-index; empty or non-numeric counts as 1. */
export function orderByZIndex<T>(items: Array<{ item: T; zIndex: string }>): T[] {
  return items
    .map((e, i) => ({ item: e.item, z: toZ(e.zIndex), i }))
    .sort((a, b) => a.z - b.z || a.i - b.i)
    .map((e) => e.item);
}
