import { describe, it, expect } from 'vitest';
import type { DioramaExtent } from './extent';
import { buildingTileZoom, DEFAULT_HEIGHT, fetchBuildings, orientedBox, RAW_STRIDE } from './buildings';
import { encodeTile } from './testMvt';

const DEG = Math.PI / 180;

function rect(w: number, d: number, angleDeg: number, cx = 0, cy = 0): number[] {
  const a = angleDeg * DEG, c = Math.cos(a), s = Math.sin(a);
  const out: number[] = [];
  for (const [u, v] of [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]]) {
    out.push(cx + u * c - v * s, cy + u * s + v * c);
  }
  return out;
}

describe('orientedBox (031 D1)', () => {
  it('fits an axis-aligned rectangle exactly', () => {
    const b = orientedBox(rect(10, 4, 0, 3, -2))!;
    expect(b.w * b.d).toBeCloseTo(40, 6);
    expect(b.cx).toBeCloseTo(3, 6);
    expect(b.cy).toBeCloseTo(-2, 6);
  });

  it('finds the rotation of a rotated rectangle', () => {
    const b = orientedBox(rect(10, 4, 30))!;
    expect(Math.abs(b.w * b.d - 40)).toBeLessThan(0.01);
    expect([b.w, b.d].sort((x, y) => x - y).map((v) => +v.toFixed(6))).toEqual([4, 10]);
    const deg = (((b.angle / DEG) % 180) + 180) % 180;
    expect(Math.abs(deg - (b.w > b.d ? 30 : 120))).toBeLessThan(1e-6);
  });

  it('boxes an L-shaped footprint and ignores the repeated closing point', () => {
    const l = [0, 0, 6, 0, 6, 2, 2, 2, 2, 6, 0, 6, 0, 0];
    expect(orientedBox(l)!.w * orientedBox(l)!.d).toBeCloseTo(36, 6);
  });

  it('rejects degenerate rings', () => {
    expect(orientedBox([0, 0, 1, 1])).toBeNull();
    expect(orientedBox([0, 0, 1, 1, 2, 2])).toBeNull();
  });
});

describe('buildingTileZoom (031 D2)', () => {
  it('uses z15 for a small block, z14 for a mid one, z13 for a city walk, none past 20 km', () => {
    expect(buildingTileZoom({ center: [31.8, 35.23], sideMeters: 1400 })).toBe(15);
    expect(buildingTileZoom({ center: [25.03, 121.54], sideMeters: 6300 })).toBe(14);
    expect(buildingTileZoom({ center: [25.03, 121.54], sideMeters: 12000 })).toBe(13);
    expect(buildingTileZoom({ center: [25.03, 121.54], sideMeters: 21000 })).toBeNull();
  });
});

describe('fetchBuildings (031 D2)', () => {
  // a block centred on the middle of z15 tile (TX, TY); only that tile has buildings
  const TX = 19590, TY = 13250, n = 2 ** 15;
  const lng = ((TX + 0.5) / n) * 360 - 180;
  const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * (TY + 0.5)) / n))) * 180) / Math.PI;
  const e: DioramaExtent = { center: [lat, lng], sideMeters: 1400 };
  const tile = encodeTile({
    buildings: [
      { kind: 'building', box: [1800, 1800, 2300, 2100], props: { height: 30 } },
      { kind: 'building', box: [2000, 2400, 2100, 2500] },
      { kind: 'building_part', box: [1800, 1800, 1900, 1900], props: { height: 80 } },
    ],
  });
  const empty = encodeTile({ buildings: [] });
  const once = () => async (url: string) => (url.includes(`/15/${TX}/${TY}.mvt`) ? tile : empty);

  it('keeps whole buildings only, with OSM height or two storeys', async () => {
    const out = (await fetchBuildings(e, 'key', once(), 100))!.buildings;
    const heights: number[] = [];
    for (let k = 0; k < out.length; k += RAW_STRIDE) heights.push(out[k + 5]);
    expect(heights.sort((x, y) => x - y)).toEqual([DEFAULT_HEIGHT, 30]);
  });

  it('keeps the largest footprints when over the limit', async () => {
    const all = (await fetchBuildings(e, 'key', once(), 100))!.buildings;
    const one = (await fetchBuildings(e, 'key', once(), 1))!.buildings;
    expect(one.length).toBe(RAW_STRIDE);
    const area = (a: Float32Array, k: number) => a[k + 2] * a[k + 3];
    let maxArea = 0;
    for (let k = 0; k < all.length; k += RAW_STRIDE) maxArea = Math.max(maxArea, area(all, k));
    expect(area(one, 0)).toBeCloseTo(maxArea, 3);
  });

  it('returns null when a tile fails and nothing for a large block', async () => {
    expect(await fetchBuildings(e, 'key', async () => { throw new Error('503'); }, 100)).toBeNull();
    const big = await fetchBuildings({ center: [25, 121], sideMeters: 21000 }, 'key', async () => tile, 100);
    expect(big).toEqual({ buildings: new Float32Array(0), places: [], peaks: [] });
  });

  it('reads place names and peaks from the same tiles (033 D1)', async () => {
    const withLabels = encodeTile({
      buildings: [],
      places: [{ kind: 'neighbourhood', point: [2048, 2048], props: { name: 'Daan', 'name:zh-Hant': '大安' } }],
      pois: [
        { kind: 'peak', point: [2100, 2000], props: { name: 'Hill' } },
        { kind: 'cafe', point: [2000, 2000], props: { name: 'Cafe' } },
      ],
    });
    const out = (await fetchBuildings(e, 'key', async (url) => (url.includes(`/15/${TX}/${TY}.mvt`) ? withLabels : empty), 100, 'zh-Hant'))!;
    expect(out.places.map((p) => p.name)).toEqual(['大安']);
    expect(out.peaks.map((p) => p.name)).toEqual(['Hill']);
    expect(out.places[0].uv[0]).toBeCloseTo(0.5, 2);
  });
});
