import { describe, it, expect } from 'vitest';
import { VectorTile } from '@mapbox/vector-tile';
import Pbf from 'pbf';
import { encodeTile, type TestFeature } from './testMvt';
import type { DioramaExtent } from './extent';
import { readLabelPoints } from './labelPoints';
import { tilePointToLatLng } from './tiles';

// a block centred on the middle of z15 tile (TX, TY)
const TX = 19590, TY = 13250, Z = 15, n = 2 ** Z;
const [lat, lng] = tilePointToLatLng(Z, TX, TY, 2048, 2048, 4096);
const e: DioramaExtent = { center: [lat, lng], sideMeters: 1400 };

const read = (layers: Record<string, TestFeature[]>, lang = 'zh-Hant', ext = e, tile = { x: TX, y: TY }) =>
  readLabelPoints(new VectorTile(new Pbf(encodeTile(layers))), Z, tile, ext, lang);

describe('readLabelPoints (033 D1)', () => {
  it('prefers name:<lang>, falls back to name, skips nameless points', () => {
    const out = read({
      places: [
        { kind: 'neighbourhood', point: [2048, 2048], props: { name: 'Daan', 'name:zh-Hant': '大安', population_rank: 3 } },
        { kind: 'neighbourhood', point: [2100, 2048], props: { name: 'Xinyi' } },
        { kind: 'neighbourhood', point: [2000, 2048] },
      ],
    });
    expect(out.places.map((p) => p.name)).toEqual(['大安', 'Xinyi']);
    expect(out.places[0].rank).toBe(3);
    expect(out.places[1].rank).toBe(0);
    expect(out.places[0].uv[0]).toBeCloseTo(0.5, 2);
    expect(out.places[0].uv[1]).toBeCloseTo(0.5, 2);
  });

  it('drops points outside the block', () => {
    // z15 tiles are ~1.1 km wide here and the block 1.4 km: the far side of the
    // next tile east (~1.6 km from the centre) is outside
    const east = { x: TX + 1, y: TY };
    expect(read({ places: [{ kind: 'locality', point: [4000, 2048], props: { name: 'Far' } }] }, 'en', e, east).places).toEqual([]);
    expect(read({ places: [{ kind: 'locality', point: [100, 2048], props: { name: 'Near' } }] }, 'en', e, east).places.length).toBe(1);
  });

  it('keeps only peaks and volcanoes from the pois layer', () => {
    const out = read({
      pois: [
        { kind: 'peak', point: [2048, 2048], props: { name: 'A' } },
        { kind: 'volcano', point: [2100, 2048], props: { name: 'B' } },
        { kind: 'viewpoint', point: [2000, 2048], props: { name: 'C' } },
      ],
    });
    expect(out.peaks.map((p) => p.name)).toEqual(['A', 'B']);
    expect(out.places).toEqual([]);
  });

  it('gets nothing for a block across the antimeridian (known limit)', () => {
    // block 4 km wide at the antimeridian; a point ~0.5 km east of it sits in
    // tile column 0 at lng ≈ −179.997, which toBlockUV puts far outside 0..1
    const anti: DioramaExtent = { center: [0, 179.995], sideMeters: 4000 };
    const wrapped = read({ places: [{ kind: 'locality', point: [2048, 2048], props: { name: 'X' } }] }, 'en', anti, { x: 0, y: n / 2 });
    expect(wrapped.places).toEqual([]);
  });
});
