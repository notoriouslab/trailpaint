import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Project } from '../core/models/types';
import { TILE_SIZE } from '../core/terrain/elevationSource';
import { loadScene } from './loadScene';
import { markerHeightFor } from './markers';
import { encodeTile } from './testMvt';
import { dioramaExtent } from './extent';
import { tileX, tileY } from './tiles';

const ROOT = resolve(__dirname, '../../..');
const passion: Project = JSON.parse(readFileSync(resolve(ROOT, 'stories/passion-week/passion.trailpaint.json'), 'utf8'));

/** Terrarium-encoded flat tile at `metres`. */
function flatTile(metres: number): Uint8ClampedArray {
  const v = metres + 32768;
  const px = new Uint8ClampedArray(TILE_SIZE * TILE_SIZE * 4);
  for (let i = 0; i < px.length; i += 4) {
    px[i] = Math.floor(v / 256);
    px[i + 1] = Math.floor(v) % 256;
    px[i + 3] = 255;
  }
  return px;
}

describe('loadScene', () => {
  it('builds a scene from DEM tiles and reports progress to the total', async () => {
    const progress: Array<[number, number]> = [];
    const urls: string[] = [];
    const scene = await loadScene(passion, {
      viewportWidth: 1280,
      fetchDemPixels: async (url) => {
        urls.push(url);
        return flatTile(750);
      },
      fetchBuffer: async () => {
        throw new Error('no land without a key');
      },
      onProgress: (d, t) => progress.push([d, t]),
    });
    expect(scene).not.toBeNull();
    expect(scene!.grid).toBe(256);
    expect(scene!.heights[0]).toBeCloseTo(750);
    // flat: relief 0 → exaggeration at its cap (2); base 8 % of the side below
    expect(scene!.exag).toBe(2);
    expect(scene!.baseZ).toBeCloseTo(750 * 2 - 0.08 * scene!.extent.sideMeters);
    expect(scene!.mask).toBeNull();
    expect(scene!.lines).toBeNull();
    expect(scene!.buildings.length).toBe(0);
    expect(scene!.treeOffsets.length).toBe(0);
    expect(scene!.labels).toEqual([]);
    expect(scene!.contour.minor).toBe(20);
    const total = progress[0][1];
    expect(urls.length).toBe(total);
    expect(urls.every((u) => u.includes('/terrarium/13/'))).toBe(true);
    expect(progress[progress.length - 1]).toEqual([total, total]);
  });

  it('returns null when a DEM tile fails', async () => {
    let n = 0;
    const scene = await loadScene(passion, {
      viewportWidth: 1280,
      fetchDemPixels: async () => {
        if (n++ === 0) throw new Error('404');
        return flatTile(10);
      },
      fetchBuffer: async () => new ArrayBuffer(0),
    });
    expect(scene).toBeNull();
  });

  it('rasterises road lines when land tiles have them', async () => {
    // passion needs a single z13 tile; one road straight across it
    const tile = encodeTile({ roads: [{ kind: 'major_road', line: [[0, 0], [4096, 4096]] }] });
    const scene = await loadScene(passion, {
      viewportWidth: 1280,
      protomapsKey: 'key',
      fetchDemPixels: async () => flatTile(10),
      fetchBuffer: async () => tile,
    });
    expect(scene!.mask).toBeNull();
    expect(scene!.lineSize).toBe(2048);
    expect(scene!.lines!.length).toBe(2048 * 2048 * 3);
    expect(scene!.lines!.some((v) => v > 0)).toBe(true);
  });

  it('stands a building on the ground when a z15 tile has one', async () => {
    const empty = encodeTile({});
    // only the z15 tile under the block centre has the house, at that tile's middle
    const e = dioramaExtent(passion)!;
    const n = 2 ** 15;
    const fx = tileX(e.center[1], n), fy = tileY(e.center[0], n);
    const tx = Math.floor(fx), ty = Math.floor(fy);
    const px = Math.round((fx - tx) * 4096), py = Math.round((fy - ty) * 4096);
    const house = encodeTile({ buildings: [{ kind: 'building', box: [px - 50, py - 50, px + 50, py + 50], props: { height: 12 } }] });
    const scene = await loadScene(passion, {
      viewportWidth: 1280,
      protomapsKey: 'key',
      fetchDemPixels: async () => flatTile(100),
      fetchBuffer: async (url) => (url.includes(`/15/${tx}/${ty}.mvt`) ? house : empty),
    });
    const b = scene!.buildings;
    expect(b.length).toBe(7);
    expect(b[2]).toBeCloseTo(100 * scene!.exag); // flat ground: base on the ground
    expect(b[6]).toBeCloseTo(12 * scene!.exag);
    expect(scene!.buildingTop).toBeCloseTo(112 * scene!.exag);
    expect(scene!.zBottom).toBeCloseTo(100 * scene!.exag);
  });

  it('clears buildings around a spot\'s pole, not around a hidden spot (032 D6)', async () => {
    const empty = encodeTile({});
    const e = dioramaExtent(passion)!;
    const n = 2 ** 15;
    const fx = tileX(e.center[1], n), fy = tileY(e.center[0], n);
    const tx = Math.floor(fx), ty = Math.floor(fy);
    const px = Math.round((fx - tx) * 4096), py = Math.round((fy - ty) * 4096);
    const house = encodeTile({ buildings: [{ kind: 'building', box: [px - 50, py - 50, px + 50, py + 50], props: { height: 12 } }] });
    const withSpot = (iconId: string): Project => ({
      ...passion,
      spots: [...passion.spots, { ...passion.spots[0], id: 'model-spot', latlng: [e.center[0], e.center[1]], iconId }],
    });
    const load = (p: Project) =>
      loadScene(p, {
        viewportWidth: 1280,
        protomapsKey: 'key',
        fetchDemPixels: async () => flatTile(100),
        fetchBuffer: async (url) => (url.includes(`/15/${tx}/${ty}.mvt`) ? house : empty),
      });
    const camp = (await load(withSpot('camp')))!;
    expect(camp.buildings.length).toBe(0);
    expect(camp.buildingTop).toBe(-Infinity);
    expect(camp.markerHeight).toBe(markerHeightFor(e.sideMeters));
    expect(camp.markerTop).toBeCloseTo(100 * camp.exag + camp.markerHeight);
    // the same spot on a hidden route has no pole: the house stays
    const hiddenSpot = withSpot('pin');
    hiddenSpot.routes = [...hiddenSpot.routes, { ...hiddenSpot.routes[0], id: 'hidden-route', hidden: true, spotIds: ['model-spot'] }];
    const hidden = (await load(hiddenSpot))!;
    expect(hidden.buildings.length).toBe(7);
  });

  it('labels place names and peaks from the z15 tiles (033 D1–D4)', async () => {
    const empty = encodeTile({});
    const e = dioramaExtent(passion)!;
    const n = 2 ** 15;
    const fx = tileX(e.center[1], n), fy = tileY(e.center[0], n);
    const tx = Math.floor(fx), ty = Math.floor(fy);
    const px = Math.round((fx - tx) * 4096), py = Math.round((fy - ty) * 4096);
    const named = encodeTile({
      places: [{ kind: 'locality', point: [px, py], props: { name: 'Old City', kind_detail: 'city', 'name:zh-Hant': '舊城' } }],
      pois: [{ kind: 'peak', point: [px + 20, py], props: { name: 'Mount' } }],
    });
    const scene = (await loadScene(passion, {
      viewportWidth: 1280,
      protomapsKey: 'key',
      lang: 'zh-Hant',
      fetchDemPixels: async () => flatTile(100),
      fetchBuffer: async (url) => (url.includes(`/15/${tx}/${ty}.mvt`) ? named : empty),
    }))!;
    const peak = scene.labels.find((l) => l.style === 'peak')!;
    const place = scene.labels.find((l) => l.style !== 'peak')!;
    expect(peak.text).toBe('▲ Mount 100 m');
    expect(peak.p[2]).toBeCloseTo(100 * scene.exag + scene.markerHeight * 0.05);
    expect(place).toMatchObject({ text: '舊城', style: 'place-l' });
    expect(place.p[2]).toBeCloseTo(100 * scene.exag + scene.markerHeight * 0.3);
    expect(place.p[0]).toBeCloseTo(0, -1); // block centre, within ~5 m
  });

  it('uses the phone grid on narrow viewports', async () => {
    const scene = await loadScene(passion, {
      viewportWidth: 390,
      fetchDemPixels: async () => flatTile(10),
      fetchBuffer: async () => new ArrayBuffer(0),
    });
    expect(scene!.grid).toBe(192);
  });
});
