import { describe, it, expect } from 'vitest';
import { BUILDING_FS, boxGeometry } from './buildingProgram';

describe('building box (031 T2)', () => {
  const g = boxGeometry();

  it('has four walls and a roof: 30 vertices, z from 0 to 1', () => {
    expect(g.count).toBe(30);
    for (let i = 0; i < g.count; i++) {
      expect(g.local[i * 3 + 2]).toBeGreaterThanOrEqual(0);
      expect(g.local[i * 3 + 2]).toBeLessThanOrEqual(1);
    }
  });

  it('has unit normals pointing out of the box', () => {
    for (let t = 0; t < g.count / 3; t++) {
      const n = [0, 1, 2].map((k) => g.normal[t * 9 + k]);
      expect(Math.hypot(n[0], n[1], n[2])).toBeCloseTo(1, 6);
      const p = [0, 1, 2].map((k) => Array.from(g.local.slice((t * 3 + k) * 3, (t * 3 + k) * 3 + 3)));
      const e1 = p[1].map((x, i) => x - p[0][i]);
      const e2 = p[2].map((x, i) => x - p[0][i]);
      const cross = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      // CCW seen from outside: the winding normal agrees with the face normal
      expect(cross[0] * n[0] + cross[1] * n[1] + cross[2] * n[2]).toBeGreaterThan(0);
    }
  });

  it('takes every derivative before any branch', () => {
    const main = BUILDING_FS.slice(BUILDING_FS.indexOf('void main()'));
    const firstIf = main.search(/\bif \(/);
    let i = main.indexOf('fwidth(');
    expect(i).toBeGreaterThan(0);
    for (; i >= 0; i = main.indexOf('fwidth(', i + 1)) {
      if (firstIf >= 0) expect(i).toBeLessThan(firstIf);
    }
  });
});
