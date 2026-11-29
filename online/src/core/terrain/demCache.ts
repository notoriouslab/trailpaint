/**
 * 029 D1 — DEM tile cache.
 *
 * Fetches, decodes and despikes elevation tiles, keeps the most recent `max`
 * in an LRU, and assembles 258×258 grids (tile + 1 px from each neighbour) so
 * slopes at tile edges match the next tile and no seam appears.
 */
import { TILE_SIZE, despike } from './elevationSource';
import type { ElevationSource } from './elevationSource';

export const PADDED = TILE_SIZE + 2;

export type FetchTile = (url: string) => Promise<Uint8ClampedArray>;

export class DemCache {
  private readonly tiles = new Map<string, Promise<Float32Array | null>>();
  private readonly failed = new Set<string>();
  private readonly source: ElevationSource;
  private readonly fetchTile: FetchTile;
  private readonly max: number;
  failureCount = 0;

  constructor(source: ElevationSource, fetchTile: FetchTile, max = 64) {
    this.source = source;
    this.fetchTile = fetchTile;
    this.max = max;
  }

  /** Decoded, despiked tile; null if it failed (failures are not retried). */
  get(z: number, x: number, y: number): Promise<Float32Array | null> {
    const key = `${z}/${x}/${y}`;
    if (this.failed.has(key)) return Promise.resolve(null);
    const hit = this.tiles.get(key);
    if (hit) {
      // refresh recency
      this.tiles.delete(key);
      this.tiles.set(key, hit);
      return hit;
    }
    const p = this.fetchTile(this.source.tileUrl(z, x, y))
      .then((px) => despike(this.source.decode(px), TILE_SIZE))
      .catch(() => {
        this.failed.add(key);
        this.tiles.delete(key);
        this.failureCount++;
        return null;
      });
    this.tiles.set(key, p);
    if (this.tiles.size > this.max) {
      const oldest = this.tiles.keys().next().value as string;
      this.tiles.delete(oldest);
    }
    return p;
  }

  /**
   * 258×258 grid: row/col 0 and 257 come from the neighbouring tiles. x wraps
   * around the antimeridian; past the poles, or when a neighbour failed, the
   * tile's own edge is replicated. Null when the centre tile failed.
   */
  async paddedGrid(z: number, x: number, y: number): Promise<Float32Array | null> {
    const n = 2 ** z;
    const wrapX = (v: number) => ((v % n) + n) % n;
    const fetchAt = (dx: number, dy: number) => {
      const ty = y + dy;
      if (ty < 0 || ty >= n) return Promise.resolve(null);
      return this.get(z, wrapX(x + dx), ty);
    };
    const offsets = [-1, 0, 1];
    const grids = await Promise.all(
      offsets.flatMap((dy) => offsets.map((dx) => fetchAt(dx, dy))),
    );
    const centre = grids[4];
    if (!centre) return null;

    const S = TILE_SIZE;
    const out = new Float32Array(PADDED * PADDED);
    for (let r = 0; r < PADDED; r++) {
      const dy = r === 0 ? -1 : r === PADDED - 1 ? 1 : 0;
      for (let c = 0; c < PADDED; c++) {
        const dx = c === 0 ? -1 : c === PADDED - 1 ? 1 : 0;
        const g = grids[(dy + 1) * 3 + (dx + 1)];
        let tr: number;
        let tc: number;
        let src: Float32Array;
        if (g) {
          src = g;
          tr = dy === -1 ? S - 1 : dy === 1 ? 0 : r - 1;
          tc = dx === -1 ? S - 1 : dx === 1 ? 0 : c - 1;
        } else {
          src = centre;
          tr = Math.min(S - 1, Math.max(0, r - 1));
          tc = Math.min(S - 1, Math.max(0, c - 1));
        }
        out[r * PADDED + c] = src[tr * S + tc];
      }
    }
    return out;
  }
}
