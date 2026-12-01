import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Project, Spot } from '../core/models/types';
import type { Route } from '../core/models/routes';
import {
  MAX_SIDE_METERS,
  baseZ,
  demTileCount,
  dioramaContourInterval,
  dioramaExtent,
  exaggeration,
  gridSize,
  isDioramaEligible,
  pickDemZoom,
  toBlockUV,
  wantsDioramaCover,
} from './extent';

const ROOT = resolve(__dirname, '../../..');
const load = (rel: string): Project => JSON.parse(readFileSync(resolve(ROOT, rel), 'utf8'));

const spot = (id: string, lat: number, lng: number): Spot => ({
  id,
  latlng: [lat, lng],
  num: 1,
  title: id,
  desc: '',
  photo: null,
  iconId: 'pin',
  cardOffset: { x: 0, y: 0 },
});
const route = (pts: [number, number][], extra: Partial<Route> = {}): Route => ({
  id: 'r',
  name: 'r',
  pts,
  color: 'orange',
  elevations: null,
  ...extra,
});
const project = (spots: Spot[], routes: Route[] = []): Project => ({
  version: 5,
  name: 't',
  center: [0, 0],
  zoom: 10,
  spots,
  routes,
});

describe('dioramaExtent (D7)', () => {
  it('passion week is about 1.42 km', () => {
    const e = dioramaExtent(load('stories/passion-week/passion.trailpaint.json'))!;
    expect(e.sideMeters).toBeGreaterThan(1420 * 0.95);
    expect(e.sideMeters).toBeLessThan(1420 * 1.05);
  });

  it('taipei daan is about 6.25 km', () => {
    const e = dioramaExtent(load('taiwan/taipei-daan/daan.trailpaint.json'))!;
    expect(e.sideMeters).toBeGreaterThan(6250 * 0.95);
    expect(e.sideMeters).toBeLessThan(6250 * 1.05);
  });

  it('a single spot gets the 800 m minimum, centred on it', () => {
    const e = dioramaExtent(project([spot('a', 25, 121.5)]))!;
    expect(e.sideMeters).toBe(800);
    expect(e.center).toEqual([25, 121.5]);
  });

  it('is computed past 200 km; eligibility is the caller’s check', () => {
    const p = load('stories/paul/first-journey.trailpaint.json');
    expect(dioramaExtent(p)!.sideMeters).toBeGreaterThan(MAX_SIDE_METERS);
    expect(isDioramaEligible(p, true)).toBe(false);
  });

  it('ignores spots on hidden routes and hidden route points', () => {
    const a = spot('a', 25, 121.5);
    const far = spot('far', 26, 122.5);
    const p = project(
      [a, far],
      [route([[25, 121.5], [26, 122.5]], { hidden: true, spotIds: ['far'] })],
    );
    expect(dioramaExtent(p)!.sideMeters).toBe(800);
  });

  it('counts visible route points', () => {
    const p = project([], [route([[25, 121.5], [25.01, 121.5]])]);
    // 0.01° lat = 1105.4 m → × 1.4
    expect(dioramaExtent(p)!.sideMeters).toBeCloseTo(1105.4 * 1.4, 0);
  });

  it('is null with nothing visible', () => {
    expect(dioramaExtent(project([]))).toBeNull();
    expect(isDioramaEligible(project([]), true)).toBe(false);
  });

  it('handles a route longer than the spread-argument limit', () => {
    const pts: [number, number][] = Array.from({ length: 200_000 }, (_, i) => [25 + i * 1e-7, 121.5]);
    expect(dioramaExtent(project([], [route(pts)]))).not.toBeNull();
  });
});

describe('isDioramaEligible (D6)', () => {
  it('needs WebGL2 and a block no wider than 200 km', () => {
    const p = load('stories/passion-week/passion.trailpaint.json');
    expect(isDioramaEligible(p, true)).toBe(true);
    expect(isDioramaEligible(p, false)).toBe(false);
  });
});

describe('wantsDioramaCover (038 D1)', () => {
  const p = (): Project => ({ ...load('stories/passion-week/passion.trailpaint.json'), startView: '3d' });
  it('is true when the story opens in 3D on a map and the 3D view can run', () => {
    expect(wantsDioramaCover(p(), true, true)).toBe(true);
  });
  it('is false without startView 3d', () => {
    const q = p();
    delete q.startView;
    expect(wantsDioramaCover(q, true, true)).toBe(false);
  });
  it('is false on an image base', () => {
    expect(wantsDioramaCover(p(), false, true)).toBe(false);
  });
  it('is false without WebGL2', () => {
    expect(wantsDioramaCover(p(), true, false)).toBe(false);
  });
  it('is false when the block is too large', () => {
    const far = { ...project([spot('a', 23, 120), spot('b', 25, 122)]), startView: '3d' as const };
    expect(wantsDioramaCover(far, true, true)).toBe(false);
  });
});

describe('toBlockUV (D7)', () => {
  it('maps the centre to (0.5, 0.5), east to larger u and north to smaller v', () => {
    const e = { center: [25, 121.5] as [number, number], sideMeters: 1000 };
    expect(toBlockUV([25, 121.5], e)).toEqual([0.5, 0.5]);
    const [ue] = toBlockUV([25, 121.501], e);
    const [, vn] = toBlockUV([25.001, 121.5], e);
    expect(ue).toBeGreaterThan(0.5);
    expect(vn).toBeLessThan(0.5);
    // 0.001° lat = 110.54 m = 0.11054 of the side
    expect(vn).toBeCloseTo(0.5 - 0.11054, 5);
  });
});

describe('gridSize', () => {
  it('is 192 below 600 px wide, else 256', () => {
    expect(gridSize(390)).toBe(192);
    expect(gridSize(599)).toBe(192);
    expect(gridSize(600)).toBe(256);
  });
});

describe('pickDemZoom (D7)', () => {
  it('stays at z13 for a small block (30 m data, finer is pointless)', () => {
    expect(pickDemZoom(1420, 256, 31.8)).toBe(13);
  });

  it('picks the coarsest zoom whose pixel is no wider than a grid cell', () => {
    // 50 km / 256 = 195 m per cell; at 25°N z9 pixel ≈ 277 m, z10 ≈ 138 m
    expect(pickDemZoom(50_000, 256, 25)).toBe(10);
  });

  it('never goes below z6 and never needs more than 25 tiles at 200 km', () => {
    for (const lat of [0, 25, 45, 60]) {
      const z = pickDemZoom(200_000, 256, lat);
      expect(z).toBeGreaterThanOrEqual(6);
      expect(demTileCount(200_000, z, lat)).toBeLessThanOrEqual(25);
    }
  });

  it('counts tiles as the worst-case alignment', () => {
    // side smaller than one tile can still straddle 2×2
    expect(demTileCount(100, 13, 25)).toBe(4);
  });
});

describe('exaggeration (D7)', () => {
  // two-level fixtures: p95 − p5 equals the step exactly
  const twoLevel = (lo: number, hi: number) => Float32Array.from({ length: 100 }, (_, i) => (i < 50 ? lo : hi));

  it('matches the D7 examples (flat basin capped at 2, T10)', () => {
    expect(exaggeration(twoLevel(100, 700), 5000)).toBeCloseTo(1.0, 5);
    expect(exaggeration(twoLevel(10, 40), 5000)).toBe(2);
    expect(exaggeration(twoLevel(0, 400), 5000)).toBeCloseTo(1.5, 5);
    expect(exaggeration(twoLevel(0, 2000), 10_000)).toBe(1);
  });

  it('does not reorder its input', () => {
    const h = Float32Array.from([5, 1, 9, 3]);
    exaggeration(h, 1000);
    expect(Array.from(h)).toEqual([5, 1, 9, 3]);
  });
});

describe('baseZ (D7)', () => {
  it('drops 8 % of the side below the exaggerated lowest point', () => {
    expect(baseZ(100, 5000, 2)).toBe(-200);
  });
});

describe('dioramaContourInterval (D8)', () => {
  it('follows the side-length table', () => {
    expect(dioramaContourInterval(1420).minor).toBe(20);
    expect(dioramaContourInterval(6250).minor).toBe(50);
    expect(dioramaContourInterval(19_000).minor).toBe(100);
    expect(dioramaContourInterval(50_000)).toEqual({ minor: 200, major: 1000 });
    expect(dioramaContourInterval(150_000)).toEqual({ minor: 500, major: 2500 });
  });
});
