import { describe, it, expect } from 'vitest';
import { encodeTile } from '../../diorama/testMvt';
import { tilePointToLatLng } from '../../diorama/tiles';
import { ICONS } from '../icons';
import { iconForPoiKind, MAPPED_POI_KINDS, nearbyPois } from './nearbyPois';

// a spot at the centre of z15 tile (TX, TY)
const TX = 27443, TY = 14025, n = 2 ** 15;
const [lat, lng] = tilePointToLatLng(15, TX, TY, 2048, 2048, 4096);
const tileMeters = (40_075_016.686 * Math.cos((lat * Math.PI) / 180)) / n;
/** Tile x for a point `m` metres east of the centre. */
const east = (m: number) => Math.round(2048 + (m * 4096) / tileMeters);

const tile = encodeTile({
  pois: [
    { kind: 'cafe', point: [east(50), 2048], props: { name: 'Cafe' } },
    { kind: 'park', point: [east(20), 2048], props: { name: 'Park', 'name:zh-Hant': '公園' } },
    { kind: 'museum', point: [east(100), 2048], props: { name: 'Far' } },
    { kind: 'bench', point: [east(10), 2048] },
  ],
});

describe('iconForPoiKind (033 D8)', () => {
  it('maps every listed kind to an existing editor icon, others to pin', () => {
    const ids = new Set(ICONS.map((i) => i.id));
    expect(MAPPED_POI_KINDS.length).toBeGreaterThan(40);
    for (const k of MAPPED_POI_KINDS) expect(ids.has(iconForPoiKind(k))).toBe(true);
    expect(iconForPoiKind('peak')).toBe('trigo');
    expect(iconForPoiKind('restaurant')).toBe('food');
    expect(iconForPoiKind('townhall')).toBe('pin');
  });
});

describe('nearbyPois (033 D7)', () => {
  // each test uses its own language, so the module's tile cache does not leak between them
  it('returns named places within 60 m, nearest first, with their icons', async () => {
    const out = await nearbyPois([lat, lng], 'key', 'zh-Hant', async () => tile);
    expect(out.map((p) => p.name)).toEqual(['公園', 'Cafe']);
    expect(out.map((p) => p.iconId)).toEqual(['tree', 'food']);
    expect(out[0].distance).toBeGreaterThan(15);
    expect(out[0].distance).toBeLessThan(25);
  });

  it('gives an empty list when the tile fails', async () => {
    expect(await nearbyPois([lat, lng], 'key', 'ja', async () => { throw new Error('401'); })).toEqual([]);
  });

  it('tries a failed tile again on the next query', async () => {
    let calls = 0;
    const flaky = async () => {
      calls++;
      if (calls === 1) throw new Error('503');
      return tile;
    };
    expect(await nearbyPois([lat, lng], 'key', 'fr', flaky)).toEqual([]);
    expect((await nearbyPois([lat, lng], 'key', 'fr', flaky)).length).toBeGreaterThan(0);
    expect(calls).toBe(2);
  });

  it('fetches a tile once, even for queries made while it loads', async () => {
    let calls = 0;
    const fetcher = async (url: string) => {
      calls++;
      expect(url).toContain(`/15/${TX}/${TY}.mvt`);
      return tile;
    };
    const [, again] = await Promise.all([
      nearbyPois([lat, lng], 'key', 'en', fetcher),
      nearbyPois([lat, lng + 0.0002], 'key', 'en', fetcher),
    ]);
    expect(calls).toBe(1);
    expect(again.length).toBeGreaterThan(0);
  });
});
