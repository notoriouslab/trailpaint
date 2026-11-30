import { describe, it, expect } from 'vitest';
import { placeTrees } from './trees';

const SIZE = 64;
function mask(fill: (x: number, y: number) => [number, number]): Uint8ClampedArray {
  const m = new Uint8ClampedArray(SIZE * SIZE * 4);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const [r, g] = fill(x, y);
      const i = (y * SIZE + x) * 4;
      m[i] = r;
      m[i + 1] = g;
      m[i + 3] = 255;
    }
  }
  return m;
}

describe('placeTrees (D9)', () => {
  const allWood = mask(() => [0, 255]);

  it('fills an all-wood mask close to, but not over, the cap', () => {
    for (const max of [2500, 1200]) {
      const trees = placeTrees(allWood, SIZE, 5000, max, 1);
      expect(trees.length).toBeLessThanOrEqual(max);
      expect(trees.length).toBeGreaterThan(max * 0.6);
    }
  });

  it('places nothing on an empty mask', () => {
    expect(placeTrees(mask(() => [0, 0]), SIZE, 5000, 2500, 1)).toEqual([]);
  });

  it('places nothing above 20 km (trees would be under a pixel)', () => {
    expect(placeTrees(allWood, SIZE, 21_000, 2500, 1)).toEqual([]);
    expect(placeTrees(allWood, SIZE, 19_000, 2500, 1).length).toBeGreaterThan(0);
  });

  it('is deterministic for the same seed and differs for another', () => {
    const a = placeTrees(allWood, SIZE, 5000, 500, 7);
    expect(placeTrees(allWood, SIZE, 5000, 500, 7)).toEqual(a);
    expect(placeTrees(allWood, SIZE, 5000, 500, 8)).not.toEqual(a);
  });

  it('keeps trees inside wood and out of water', () => {
    // west half wood, but the north-west quarter is also water
    const m = mask((x, y) => [x < SIZE / 2 && y < SIZE / 2 ? 255 : 0, x < SIZE / 2 ? 255 : 0]);
    const trees = placeTrees(m, SIZE, 5000, 2500, 3);
    expect(trees.length).toBeGreaterThan(0);
    for (const [u, v] of trees) {
      expect(u).toBeLessThan(0.5);
      expect(v).toBeGreaterThanOrEqual(0.5);
      expect(u).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});
