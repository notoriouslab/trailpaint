import { describe, it, expect } from 'vitest';
import Pbf from 'pbf';
import type { DioramaExtent } from './extent';
import { coveringTiles } from './tiles';
import {
  classifyFeature,
  fetchLandFeatures,
  landTileZoom,
  rasterizeMask,
  tileToUV,
  type MaskPolygon,
} from './landMask';

describe('classifyFeature (D9)', () => {
  it('treats every water polygon as water', () => {
    expect(classifyFeature('water', { kind: 'ocean' })).toBe('water');
    expect(classifyFeature('water', {})).toBe('water');
  });

  it('marks wood, forest, nature reserve and park landuse as wood', () => {
    for (const kind of ['wood', 'forest', 'nature_reserve', 'park']) {
      expect(classifyFeature('landuse', { kind })).toBe('wood');
    }
    expect(classifyFeature('landuse', { kind: 'residential' })).toBeNull();
    expect(classifyFeature('roads', { kind: 'park' })).toBeNull();
  });
});

describe('landTileZoom (D9)', () => {
  const at = (lat: number, lng: number, side: number): DioramaExtent => ({ center: [lat, lng], sideMeters: side });

  it('uses z13 for a 2 km block at 25°N', () => {
    expect(landTileZoom(at(25, 121.5, 2000))).toBe(13);
  });

  it('drops to z9 for 200 km at 25°N with at most 16 tiles at any longitude', () => {
    for (const lng of [-170, -60.3, 0.2, 33.33, 121.5, 151.9]) {
      const e = at(25, lng, 200_000);
      expect(landTileZoom(e)).toBe(9);
      expect(coveringTiles(e, 9).length).toBeLessThanOrEqual(16);
    }
  });

  it('gives up (terrain only) for 200 km at 60°N', () => {
    expect(landTileZoom(at(60, 10, 200_000))).toBeNull();
  });
});

describe('tileToUV (D7 block coordinates)', () => {
  it('maps the tile pixel under the block centre to about (0.5, 0.5)', () => {
    const e: DioramaExtent = { center: [25.03, 121.54], sideMeters: 2000 };
    const z = 13;
    const n = 2 ** z;
    const fx = ((121.54 + 180) / 360) * n;
    const latR = (25.03 * Math.PI) / 180;
    const fy = ((1 - Math.log(Math.tan(latR) + 1 / Math.cos(latR)) / Math.PI) / 2) * n;
    const tx = Math.floor(fx);
    const ty = Math.floor(fy);
    const [u, v] = tileToUV(z, tx, ty, (fx - tx) * 4096, (fy - ty) * 4096, 4096, e);
    expect(u).toBeCloseTo(0.5, 2);
    expect(v).toBeCloseTo(0.5, 2);
  });
});

describe('rasterizeMask', () => {
  const square = (kind: MaskPolygon['kind'], u0: number, v0: number, u1: number, v1: number): MaskPolygon => ({
    kind,
    rings: [[u0, v0, u1, v0, u1, v1, u0, v1]],
  });
  const px = (m: Uint8ClampedArray, size: number, x: number, y: number) => m.subarray((y * size + x) * 4, (y * size + x) * 4 + 4);

  it('fills water in R and wood in G inside the polygons only', () => {
    const m = rasterizeMask([square('water', 0, 0, 0.5, 0.5), square('wood', 0.5, 0.5, 1, 1)], 8);
    expect(Array.from(px(m, 8, 1, 1))).toEqual([255, 0, 0, 255]);
    expect(Array.from(px(m, 8, 6, 6))).toEqual([0, 255, 0, 255]);
    expect(Array.from(px(m, 8, 6, 1))).toEqual([0, 0, 0, 255]);
  });

  it('leaves holes empty (even-odd)', () => {
    const ring = (a: number, b: number) => [a, a, b, a, b, b, a, b];
    const m = rasterizeMask([{ kind: 'wood', rings: [ring(0, 1), ring(0.25, 0.75)] }], 8);
    expect(px(m, 8, 0, 0)[1]).toBe(255);
    expect(px(m, 8, 4, 4)[1]).toBe(0);
  });

  it('clips polygons that extend past the block', () => {
    const m = rasterizeMask([square('water', -1, -1, 2, 2)], 4);
    for (let i = 0; i < 16; i++) expect(m[i * 4]).toBe(255);
  });
});

/* ── minimal MVT encoder for fetchLandFeatures ── */

const zigzag = (n: number) => (n << 1) ^ (n >> 31);

/** One square polygon per call, tile coordinates 0..extent. */
function encodeTile(layers: Record<string, Array<{ kind: string; box: [number, number, number, number] }>>): ArrayBuffer {
  const pbf = new Pbf();
  for (const [name, feats] of Object.entries(layers)) {
    pbf.writeMessage(3, (_: unknown, p: Pbf) => {
      p.writeVarintField(15, 2);
      p.writeStringField(1, name);
      const kinds = [...new Set(feats.map((f) => f.kind))];
      for (const f of feats) {
        p.writeMessage(2, (_f: unknown, q: Pbf) => {
          q.writePackedVarint(2, [0, kinds.indexOf(f.kind)]);
          q.writeVarintField(3, 3); // polygon
          const [x0, y0, x1, y1] = f.box;
          q.writePackedVarint(4, [
            9, zigzag(x0), zigzag(y0),
            (3 << 3) | 2, zigzag(x1 - x0), 0, 0, zigzag(y1 - y0), zigzag(x0 - x1), 0,
            15,
          ]);
        }, null);
      }
      p.writeStringField(3, 'kind');
      for (const k of kinds) p.writeMessage(4, (_v: unknown, q: Pbf) => q.writeStringField(1, k), null);
      p.writeVarintField(5, 4096);
    }, null);
  }
  const bytes = pbf.finish();
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

describe('fetchLandFeatures', () => {
  // a block that straddles exactly two z13 tiles east–west
  const z = 13;
  const n = 2 ** z;
  const tx = 6860;
  const lngEdge = ((tx + 1) / n) * 360 - 180;
  // centre of tile row 3510 (about 25.02°N), so the block stays within one row
  const rowMid = Math.PI * (1 - (2 * 3510.5) / n);
  const latMid = (Math.atan(Math.sinh(rowMid)) * 180) / Math.PI;
  const e: DioramaExtent = { center: [latMid, lngEdge], sideMeters: 1500 };

  it('merges the polygons of all covering tiles and builds the Protomaps URL', async () => {
    const tiles = coveringTiles(e, z);
    expect(tiles.length).toBe(2);
    const urls: string[] = [];
    const fetcher = async (url: string) => {
      urls.push(url);
      const west = url.includes(`/${z}/${tx}/`);
      return encodeTile({
        water: [{ kind: 'lake', box: [0, 0, 100, 100] }],
        landuse: west
          ? [{ kind: 'forest', box: [0, 0, 4096, 4096] }, { kind: 'residential', box: [0, 0, 50, 50] }]
          : [{ kind: 'park', box: [0, 0, 10, 10] }, { kind: 'wood', box: [10, 10, 20, 20] }],
      });
    };
    const polys = await fetchLandFeatures(e, 'k e y', fetcher);
    expect(polys).not.toBeNull();
    // west: water + forest; east: water + park + wood
    expect(polys!.length).toBe(2 + 3);
    expect(polys!.filter((p) => p.kind === 'water').length).toBe(2);
    // the west tile's full-tile forest covers the west half of the block, not the east
    const m = rasterizeMask(polys!, 16);
    const wood = (u: number, v: number) => m[(Math.floor(v * 16) * 16 + Math.floor(u * 16)) * 4 + 1];
    expect(wood(0.25, 0.5)).toBe(255);
    expect(wood(0.75, 0.5)).toBe(0);
    expect(urls.every((u) => u.startsWith('https://api.protomaps.com/tiles/v4/13/') && u.endsWith('.mvt?key=k%20e%20y'))).toBe(true);
  });

  it('returns null when any tile fails (terrain only, no half-drawn forest)', async () => {
    let calls = 0;
    const fetcher = async () => {
      if (calls++ === 1) throw new Error('503');
      return encodeTile({ water: [{ kind: 'lake', box: [0, 0, 10, 10] }] });
    };
    expect(await fetchLandFeatures(e, 'key', fetcher)).toBeNull();
  });

  it('returns an empty list when the block is too large for any tile zoom', async () => {
    const big: DioramaExtent = { center: [60, 10], sideMeters: 200_000 };
    let called = false;
    expect(await fetchLandFeatures(big, 'key', async () => { called = true; return new ArrayBuffer(0); })).toEqual([]);
    expect(called).toBe(false);
  });
});
