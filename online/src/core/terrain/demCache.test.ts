import { describe, it, expect, vi } from 'vitest';
import { DemCache, PADDED } from './demCache';
import type { ElevationSource } from './elevationSource';

const SIZE = 256;

/** Fake source: URL is "z/x/y"; decode reads elevation straight from R + 256*G. */
const source: ElevationSource = {
  id: 'fake',
  maxZoom: 15,
  tileUrl: (z, x, y) => `${z}/${x}/${y}`,
  decode: (px) => {
    const out = new Float32Array(SIZE * SIZE);
    for (let i = 0; i < out.length; i++) out[i] = px[i * 4] + px[i * 4 + 1] * 256;
    return out;
  },
  attribution: 'fake',
};

/** Tile whose every pixel encodes fn(col,row) (0..65535). */
function tile(fn: (c: number, r: number) => number): Uint8ClampedArray {
  const px = new Uint8ClampedArray(SIZE * SIZE * 4);
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const v = fn(c, r);
      const i = (r * SIZE + c) * 4;
      px[i] = v % 256;
      px[i + 1] = Math.floor(v / 256);
      px[i + 3] = 255;
    }
  }
  return px;
}

/** Each tile's value = 1000*x + 10*y + col/256-ish marker: col so edges are distinguishable. */
const byTile = (z: number, x: number, y: number) =>
  tile((c) => 1000 + x * 300 + y * 7 + (c === 255 ? 100 : c === 0 ? 50 : 0));

describe('DemCache.get', () => {
  it('fetches once for concurrent requests of the same tile', async () => {
    const fetchTile = vi.fn(async () => byTile(5, 1, 1));
    const cache = new DemCache(source, fetchTile);
    const [a, b] = await Promise.all([cache.get(5, 1, 1), cache.get(5, 1, 1)]);
    expect(fetchTile).toHaveBeenCalledTimes(1);
    expect(a).toBe(b);
  });

  it('evicts the least recently used tile past the limit', async () => {
    const fetchTile = vi.fn(async () => byTile(5, 0, 0));
    const cache = new DemCache(source, fetchTile, 64);
    for (let i = 0; i < 65; i++) await cache.get(10, i, 0);
    expect(fetchTile).toHaveBeenCalledTimes(65);
    await cache.get(10, 64, 0); // newest: cached
    expect(fetchTile).toHaveBeenCalledTimes(65);
    await cache.get(10, 0, 0); // oldest: evicted, refetched
    expect(fetchTile).toHaveBeenCalledTimes(66);
  });

  it('returns null on failure, counts it and does not retry', async () => {
    const fetchTile = vi.fn(async () => {
      throw new Error('404');
    });
    const cache = new DemCache(source, fetchTile);
    expect(await cache.get(5, 1, 1)).toBeNull();
    expect(cache.failureCount).toBe(1);
    expect(await cache.get(5, 1, 1)).toBeNull();
    expect(fetchTile).toHaveBeenCalledTimes(1);
    expect(cache.failureCount).toBe(1);
  });

  it('returns despiked grids', async () => {
    const cache = new DemCache(source, async () =>
      tile((c, r) => (c === 10 && r === 10 ? 0 : 500)),
    );
    const g = await cache.get(5, 1, 1);
    expect(g![10 * SIZE + 10]).toBe(500);
  });
});

describe('DemCache.paddedGrid', () => {
  const at = (g: Float32Array, row: number, col: number) => g[row * PADDED + col];

  it('is 258×258 with the tile in the middle', async () => {
    const cache = new DemCache(source, async (url) => {
      const [z, x, y] = url.split('/').map(Number);
      return byTile(z, x, y);
    });
    const g = (await cache.paddedGrid(5, 2, 2))!;
    expect(g.length).toBe(PADDED * PADDED);
    // interior col 1 = tile col 0 (marker +50)
    expect(at(g, 5, 1)).toBe(1000 + 2 * 300 + 2 * 7 + 50);
  });

  it('takes column 0 from the left neighbour column 255', async () => {
    const cache = new DemCache(source, async (url) => {
      const [z, x, y] = url.split('/').map(Number);
      return byTile(z, x, y);
    });
    const g = (await cache.paddedGrid(5, 2, 2))!;
    expect(at(g, 5, 0)).toBe(1000 + 1 * 300 + 2 * 7 + 100);
    // right pad = right neighbour col 0
    expect(at(g, 5, 257)).toBe(1000 + 3 * 300 + 2 * 7 + 50);
    // top pad = tile above (y-1)
    expect(at(g, 0, 5)).toBe(1000 + 2 * 300 + 1 * 7);
    // corner = diagonal neighbour
    expect(at(g, 0, 0)).toBe(1000 + 1 * 300 + 1 * 7 + 100);
  });

  it('replicates its own edge when the left neighbour fails', async () => {
    const cache = new DemCache(source, async (url) => {
      const [z, x, y] = url.split('/').map(Number);
      if (x === 1) throw new Error('404');
      return byTile(z, x, y);
    });
    const g = (await cache.paddedGrid(5, 2, 2))!;
    expect(at(g, 5, 0)).toBe(at(g, 5, 1));
  });

  it('wraps x around the antimeridian and replicates past the poles', async () => {
    const cache = new DemCache(source, async (url) => {
      const [z, x, y] = url.split('/').map(Number);
      return byTile(z, x, y);
    });
    const g = (await cache.paddedGrid(2, 0, 0))!; // 4 tiles across at z2
    expect(at(g, 5, 0)).toBe(1000 + 3 * 300 + 0 * 7 + 100);
    expect(at(g, 0, 5)).toBe(at(g, 1, 5));
  });

  it('uses the despiked neighbour value for the pad', async () => {
    const cache = new DemCache(source, async (url) => {
      const [, x] = url.split('/').map(Number);
      // left neighbour has a spike at its col 255, row 5
      return tile((c, r) => (x === 1 && c === 255 && r === 5 ? 0 : 500));
    });
    const g = (await cache.paddedGrid(5, 2, 2))!;
    expect(at(g, 6, 0)).toBe(500);
  });

  it('returns null when the centre tile fails', async () => {
    const cache = new DemCache(source, async () => {
      throw new Error('404');
    });
    expect(await cache.paddedGrid(5, 2, 2)).toBeNull();
  });
});
