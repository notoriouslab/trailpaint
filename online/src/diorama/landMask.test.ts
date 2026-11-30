import { describe, it, expect } from 'vitest';
import { encodeTile } from './testMvt';
import type { DioramaExtent } from './extent';
import { coveringTiles } from './tiles';
import {
  classifyFeature,
  classifyLine,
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

describe('classifyLine (030 D1)', () => {
  it('keeps the four road kinds and drops other and tunnels', () => {
    expect(classifyLine('roads', { kind: 'path' })).toBe('path');
    expect(classifyLine('roads', { kind: 'other' })).toBeNull();
    expect(classifyLine('roads', { kind: 'major_road', is_tunnel: true })).toBeNull();
    expect(classifyLine('roads', { kind: 'major_road', is_bridge: true })).toBe('major_road');
  });

  it('sorts rail by kind_detail, skips tunnels and non-track kinds (033 D6)', () => {
    expect(classifyLine('roads', { kind: 'rail', kind_detail: 'rail' })).toBe('rail');
    expect(classifyLine('roads', { kind: 'rail', kind_detail: 'narrow_gauge' })).toBe('rail');
    expect(classifyLine('roads', { kind: 'rail' })).toBe('rail');
    expect(classifyLine('roads', { kind: 'rail', kind_detail: 'subway' })).toBe('metro');
    expect(classifyLine('roads', { kind: 'rail', kind_detail: 'light_rail' })).toBe('metro');
    expect(classifyLine('roads', { kind: 'rail', kind_detail: 'funicular' })).toBe('funicular');
    expect(classifyLine('roads', { kind: 'rail', kind_detail: 'cable_car' })).toBe('aerial');
    expect(classifyLine('roads', { kind: 'rail', kind_detail: 'subway', is_tunnel: true })).toBeNull();
    expect(classifyLine('roads', { kind: 'rail', kind_detail: 'disused' })).toBeNull();
    expect(classifyLine('roads', { kind: 'rail', kind_detail: 'abandoned' })).toBeNull();
    expect(classifyLine('roads', { kind: 'rail', kind_detail: 'yard' })).toBeNull();
    expect(classifyLine('roads', { kind: 'rail', kind_detail: 'ventilation_shaft' })).toBeNull();
    expect(classifyLine('roads', { kind: 'rail', kind_detail: 'preserved' })).toBe('rail');
  });

  it('maps rivers to river and other waterways to stream', () => {
    expect(classifyLine('water', { kind: 'river' })).toBe('river');
    expect(classifyLine('water', { kind: 'canal' })).toBe('stream');
    expect(classifyLine('landuse', { kind: 'park' })).toBeNull();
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
    const land = await fetchLandFeatures(e, 'k e y', fetcher);
    expect(land).not.toBeNull();
    const polys = land!.polygons;
    // west: water + forest; east: water + park + wood
    expect(polys.length).toBe(2 + 3);
    expect(polys.filter((p) => p.kind === 'water').length).toBe(2);
    // the west tile's full-tile forest covers the west half of the block, not the east
    const m = rasterizeMask(polys, 16);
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

  it('collects road and waterway lines alongside the polygons', async () => {
    const fetcher = async () =>
      encodeTile({
        roads: [
          { kind: 'major_road', line: [[0, 2048], [4096, 2048]] },
          { kind: 'major_road', line: [[0, 100], [4096, 100]], props: { is_tunnel: true } },
          { kind: 'other', line: [[0, 200], [4096, 200]] },
        ],
        water: [{ kind: 'river', line: [[2048, 0], [2048, 4096]] }],
      });
    const land = await fetchLandFeatures(e, 'key', fetcher);
    // two tiles, each one road and one river
    expect(land!.lines.map((l) => l.kind).sort()).toEqual(['major_road', 'major_road', 'river', 'river']);
    expect(land!.polygons.length).toBe(0);
    expect(land!.lines[0].points.length).toBe(4);
  });

  it('returns an empty list when the block is too large for any tile zoom', async () => {
    const big: DioramaExtent = { center: [60, 10], sideMeters: 200_000 };
    let called = false;
    expect(await fetchLandFeatures(big, 'key', async () => { called = true; return new ArrayBuffer(0); })).toEqual({ polygons: [], lines: [], places: [], peaks: [] });
    expect(called).toBe(false);
  });
});
