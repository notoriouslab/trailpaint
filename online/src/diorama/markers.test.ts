import { describe, it, expect } from 'vitest';
import { BUILDING_STRIDE } from './gl/buildingProgram';
import { clearAroundSpots, clearTreesAround, markerHeightFor } from './markers';

describe('markerHeightFor (032 apply)', () => {
  it('is 6 % of the side, at least 75 m', () => {
    expect(markerHeightFor(1400)).toBeCloseTo(84, 9);
    expect(markerHeightFor(500)).toBe(75);
    expect(markerHeightFor(180000)).toBeCloseTo(10800, 6);
  });
});

describe('clearTreesAround (032 apply)', () => {
  it('drops trees inside r of a spot and keeps the rest', () => {
    const trees = new Float32Array([0, 9, 1, 0, 11, 2, 50, 50, 3]);
    expect(Array.from(clearTreesAround(trees, [[0, 0]], 10))).toEqual([0, 11, 2, 50, 50, 3]);
    expect(clearTreesAround(trees, [], 10)).toBe(trees);
  });
});

describe('clearAroundSpots (032 D6)', () => {
  // one building per entry: cx, cy, w, d, angle
  const make = (...bs: number[][]) => {
    const a = new Float32Array(bs.length * BUILDING_STRIDE);
    bs.forEach(([cx, cy, w, d, ang], k) => a.set([cx, cy, 0, w, d, ang, 10], k * BUILDING_STRIDE));
    return a;
  };

  it('drops a large building whose centre is far but whose walls cover the spot', () => {
    const out = clearAroundSpots(make([0, 0, 200, 200, 0]), [[90, 0]], 10);
    expect(out.length).toBe(0);
  });

  it('measures from the wall: r − 1 is cleared, r + 1 is kept', () => {
    // wall at x = 5; spot at x = 5 + 9 and 5 + 11 with r = 10
    expect(clearAroundSpots(make([0, 0, 10, 10, 0]), [[14, 0]], 10).length).toBe(0);
    expect(clearAroundSpots(make([0, 0, 10, 10, 0]), [[16, 0]], 10).length).toBe(BUILDING_STRIDE);
  });

  it('follows the box rotation', () => {
    // 100 × 2 box turned 45°: its long axis runs along x = y
    const box = make([0, 0, 100, 2, Math.PI / 4]);
    expect(clearAroundSpots(box, [[30, 30]], 1).length).toBe(0); // on the long axis, inside
    expect(clearAroundSpots(box, [[30, -30]], 1).length).toBe(BUILDING_STRIDE); // across it, ~42 m away
  });

  it('keeps the others and returns the input untouched with no spots', () => {
    const two = make([0, 0, 10, 10, 0], [500, 500, 10, 10, 0]);
    const out = clearAroundSpots(two, [[0, 0]], 5);
    expect(Array.from(out.subarray(0, 2))).toEqual([500, 500]);
    expect(clearAroundSpots(two, [], 5)).toBe(two);
  });
});
