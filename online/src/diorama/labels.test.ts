import { describe, it, expect } from 'vitest';
import type { Mosaic } from './dem';
import type { LabelPoint } from './labelPoints';
import { overlaps, peakElevation, pickPeaks, pickPlaces, placeStyle } from './labels';
import { tilePointToLatLng } from './tiles';

const pt = (name: string, kind: string, o: Partial<LabelPoint> = {}): LabelPoint => ({
  name,
  kind,
  detail: '',
  rank: 0,
  uv: [0.5, 0.5],
  latlng: [0, 0],
  ...o,
});

describe('pickPlaces (033 D2)', () => {
  const mix = [
    pt('Ward', 'neighbourhood'),
    pt('District', 'macrohood'),
    pt('Town', 'locality', { detail: 'town', rank: 5 }),
    pt('Village', 'locality', { detail: 'village', rank: 3 }),
    pt('City', 'locality', { detail: 'city', rank: 9 }),
  ];
  const names = (side: number, max = 8) => pickPlaces(mix, side, max).map((p) => p.name);

  it('shows neighbourhoods only on small blocks', () => {
    expect(names(2000)).toContain('Ward');
    expect(names(10000)).not.toContain('Ward');
    expect(names(10000)).toContain('District');
  });

  it('keeps only cities and towns above 20 km', () => {
    expect(names(30000)).toEqual(['City', 'Town']);
  });

  it('orders localities first, by population', () => {
    expect(names(2000)).toEqual(['City', 'Town', 'Village', 'District', 'Ward']);
  });

  it('breaks rank ties by distance from the centre, then name', () => {
    const tie = [
      pt('Far', 'neighbourhood', { uv: [0.9, 0.5] }),
      pt('B', 'neighbourhood', { uv: [0.6, 0.5] }),
      pt('A', 'neighbourhood', { uv: [0.6, 0.5] }),
    ];
    expect(pickPlaces(tie, 2000, 8).map((p) => p.name)).toEqual(['A', 'B', 'Far']);
  });

  it('shows each name once (033 QA: two 柴竹圍 nodes)', () => {
    const twice = [pt('Same', 'locality', { uv: [0.2, 0.5] }), pt('Same', 'locality', { uv: [0.8, 0.5] }), pt('Other', 'locality')];
    expect(pickPlaces(twice, 2000, 8).map((p) => p.name)).toEqual(['Other', 'Same']);
  });

  it('caps the count (desktop 8, phone 5)', () => {
    const many = Array.from({ length: 12 }, (_, k) => pt(`N${k}`, 'neighbourhood'));
    expect(pickPlaces(many, 2000, 8).length).toBe(8);
    expect(pickPlaces(many, 2000, 5).length).toBe(5);
  });

  it('sizes cities large, towns and macrohoods medium, the rest small', () => {
    expect(placeStyle(mix[4])).toBe('place-l');
    expect(placeStyle(mix[2])).toBe('place-m');
    expect(placeStyle(mix[1])).toBe('place-m');
    expect(placeStyle(mix[0])).toBe('place-s');
  });
});

describe('peakElevation (033 D3)', () => {
  // one z10 tile of 100 m, with a 140 m pixel just east of the tile centre
  const z = 10, x0 = 900, y0 = 400;
  const data = new Float32Array(256 * 256).fill(100);
  data[128 * 256 + 129] = 140.4;
  const m: Mosaic = { data, width: 256, height: 256, z, x0, y0 };
  // centre of pixel (128, 128)
  const [lat, lng] = tilePointToLatLng(z, x0, y0, 128.5, 128.5, 256);

  it('takes the highest pixel next to the point, rounded', () => {
    expect(peakElevation(m, [lat, lng])).toBe(140);
  });

  it('is 0 outside the mosaic', () => {
    expect(peakElevation(m, [lat + 40, lng])).toBe(0);
  });
});

describe('pickPeaks (033 D3)', () => {
  const heights: Record<string, number> = { A: 900, B: 1200, C: 1200, D: 300, E: 500, F: 700, Sea: 0 };
  const peaks = Object.keys(heights).map((k) => pt(k, 'peak'));
  const picked = pickPeaks(peaks, (p) => heights[p.name]);

  it('keeps the five highest, ties by name', () => {
    expect(picked.map((p) => p.point.name)).toEqual(['B', 'C', 'A', 'F', 'E']);
    expect(picked[0].text).toBe('▲ B 1200 m');
  });

  it('shows each name once (tile buffers repeat peaks)', () => {
    const twice = [pt('A', 'peak', { uv: [0.2, 0.5] }), pt('A', 'peak', { uv: [0.21, 0.5] }), pt('B', 'peak')];
    expect(pickPeaks(twice, () => 100).map((p) => p.point.name)).toEqual(['A', 'B']);
  });

  it('drops the number at 0 m or below', () => {
    expect(pickPeaks([pt('Sea', 'peak')], () => 0)[0].text).toBe('▲ Sea');
  });
});

describe('overlaps (033 D4)', () => {
  const a = { x: 0, y: 0, w: 10, h: 10 };
  it('is true for crossing and contained rectangles, false for touching edges', () => {
    expect(overlaps(a, { x: 5, y: 5, w: 10, h: 10 })).toBe(true);
    expect(overlaps(a, { x: 2, y: 2, w: 3, h: 3 })).toBe(true);
    expect(overlaps(a, { x: 10, y: 0, w: 5, h: 5 })).toBe(false);
    expect(overlaps(a, { x: 0, y: 20, w: 5, h: 5 })).toBe(false);
  });
});
