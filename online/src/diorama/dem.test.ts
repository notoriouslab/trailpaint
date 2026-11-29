import { describe, it, expect } from 'vitest';
import { TILE_SIZE } from '../core/terrain/elevationSource';
import { SUN, shadeAt } from '../core/terrain/relief';
import { fromBlockUV, toBlockUV, type DioramaExtent } from './extent';
import { coveringTiles } from './tiles';
import { buildMosaic, densifyRoute, heightAtUV, mosaicHeight, sampleHeights, scenePoint } from './dem';
import { buildTerrainMesh, meshAux, KIND_BOTTOM, KIND_SURFACE, KIND_WALL } from './mesh';
import { sunVector } from './lighting';

const S = TILE_SIZE;

describe('fromBlockUV', () => {
  it('round-trips with toBlockUV', () => {
    const e: DioramaExtent = { center: [31.77, 35.23], sideMeters: 1420 };
    for (const [u, v] of [[0, 0], [0.3, 0.8], [1, 1]] as const) {
      const [u2, v2] = toBlockUV(fromBlockUV(u, v, e), e);
      expect(u2).toBeCloseTo(u, 9);
      expect(v2).toBeCloseTo(v, 9);
    }
  });
});

describe('buildMosaic / mosaicHeight', () => {
  // value encodes which tile and which pixel: tile k → 1000·k + column
  const tiles = [{ x: 10, y: 20 }, { x: 11, y: 20 }, { x: 10, y: 21 }, { x: 11, y: 21 }];
  const grids = tiles.map((_, k) => Float32Array.from({ length: S * S }, (_, p) => 1000 * k + (p % S)));
  const m = buildMosaic(tiles, grids, 5);

  it('places tiles row by row, north-west first', () => {
    expect(m.width).toBe(2 * S);
    expect(m.height).toBe(2 * S);
    expect(m.data[0]).toBe(0); // NW tile, column 0
    expect(m.data[S]).toBe(1000); // NE tile, column 0
    expect(m.data[S * m.width]).toBe(2000); // SW tile
    expect(m.data[S * m.width + S + 7]).toBe(3007); // SE tile, column 7
  });

  it('reads the pixel centre exactly and interpolates across a tile seam', () => {
    const n = 2 ** 5;
    const lngAt = (px: number) => ((10 + px / S) / n) * 360 - 180;
    const latAt = (py: number) => {
      const t = Math.PI * (1 - (2 * (20 + py / S)) / n);
      return (Math.atan(Math.sinh(t)) * 180) / Math.PI;
    };
    // centre of NW pixel (5, 3)
    expect(mosaicHeight(m, latAt(3.5), lngAt(5.5))).toBeCloseTo(5, 3);
    // halfway between NW column 255 (255) and NE column 0 (1000)
    expect(mosaicHeight(m, latAt(3.5), lngAt(256))).toBeCloseTo((255 + 1000) / 2, 2);
  });
});

describe('sampleHeights', () => {
  it('samples the grid north-west first and clamps the sea floor to 0', () => {
    const e: DioramaExtent = { center: [25.03, 121.54], sideMeters: 3000 };
    const z = 13;
    const tiles = coveringTiles(e, z);
    // height rises eastward inside every tile and is negative (sea) in the west half
    const grids = tiles.map(() => Float32Array.from({ length: S * S }, (_, p) => (p % S) - 128));
    const h = sampleHeights(buildMosaic(tiles, grids, z), e, 16);
    expect(h.length).toBe(256);
    expect(Math.min(...h)).toBeGreaterThanOrEqual(0);
    expect(Array.from(h).some((x) => x > 0)).toBe(true);
  });
});

describe('heightAtUV / scenePoint', () => {
  const G = 3;
  const h = Float32Array.from([0, 10, 20, 0, 10, 20, 0, 10, 20]); // rises east
  it('interpolates the grid', () => {
    expect(heightAtUV(h, G, 0.25, 0.5)).toBeCloseTo(5);
    expect(heightAtUV(h, G, 1, 0)).toBe(20);
  });
  it('lifts and exaggerates', () => {
    expect(scenePoint(h, G, 100, 2, 1, 0, 2)).toEqual([50, 50, 44]);
  });
});

describe('densifyRoute (D10)', () => {
  it('keeps steps under half a cell and accumulates metres', () => {
    const pts = densifyRoute([[0, 0], [1, 0]], 11, 1000);
    // half a cell = 0.05 → 20 steps
    expect(pts.length).toBe(21);
    expect(pts[20].dist).toBeCloseTo(1000);
    for (let k = 1; k < pts.length; k++) expect(pts[k].u - pts[k - 1].u).toBeLessThanOrEqual(0.05 + 1e-12);
  });
  it('handles a single point and empty input', () => {
    expect(densifyRoute([[0.5, 0.5]], 11, 1000)).toEqual([{ u: 0.5, v: 0.5, dist: 0 }]);
    expect(densifyRoute([], 11, 1000)).toEqual([]);
  });
});

describe('meshAux', () => {
  it('labels surface (u, v), wall (t) and bottom in the mesh order', () => {
    const G = 4;
    const a = meshAux(G);
    expect(a.length).toBe((G * G + 8 * G + 4) * 3);
    const at = (k: number) => [a[k * 3], a[k * 3 + 1], a[k * 3 + 2]];
    expect(at(0)).toEqual([KIND_SURFACE, 0, 0]);
    expect(at(G * G - 1)).toEqual([KIND_SURFACE, 1, 1]);
    expect(at(G * G)).toEqual([KIND_WALL, 1, 0]); // first wall, top row
    expect(at(G * G + G)).toEqual([KIND_WALL, 0, 0]); // first wall, bottom row
    expect(at(G * G + 8 * G)).toEqual([KIND_BOTTOM, 0, 0]);
  });
});

describe('diorama lighting matches the 2D relief', () => {
  it('dot(mesh normal, sun) equals shadeAt for the same slope', () => {
    const G = 8;
    const side = 700;
    const cell = side / (G - 1);
    for (const [e, n] of [[1, 0], [-1, 1], [0.3, -0.8]]) {
      const h = Float32Array.from({ length: G * G }, (_, p) => 40 * (e * (p % G) - n * Math.floor(p / G)));
      const m = buildTerrainMesh(h, G, side, 1, -100);
      const k = 3 * G + 3;
      const L = sunVector();
      const dot = m.normals[k * 3] * L[0] + m.normals[k * 3 + 1] * L[1] + m.normals[k * 3 + 2] * L[2];
      expect(dot).toBeCloseTo(shadeAt(h, G, 3, 3, cell, SUN), 6);
    }
  });
});
