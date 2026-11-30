import { describe, it, expect } from 'vitest';
import { markerMesh } from './markerMesh';

describe('markerMesh (032)', () => {
  const m = markerMesh();
  const total = m.pos.length / 3;

  it('is whole triangles inside the unit pole: z 0..1, x and y within ±0.5', () => {
    expect(total % 3).toBe(0);
    expect(total).toBeGreaterThan(0);
    expect(m.color.length).toBe(total * 4);
    let top = 0;
    for (let i = 0; i < total; i++) {
      const [x, y, z] = m.pos.subarray(i * 3, i * 3 + 3);
      expect(Math.abs(x)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(y)).toBeLessThanOrEqual(0.5);
      expect(z).toBeGreaterThanOrEqual(0);
      top = Math.max(top, z);
    }
    expect(top).toBeCloseTo(1, 9); // the tag rests at the pole's top
  });

  it('has unit normals that agree with the winding', () => {
    for (let t = 0; t < total; t += 3) {
      const p = (k: number) => Array.from(m.pos.subarray((t + k) * 3, (t + k) * 3 + 3));
      const [a, b, c] = [p(0), p(1), p(2)];
      const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cr = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      const n = Array.from(m.normal.subarray(t * 3, t * 3 + 3));
      expect(Math.abs(Math.hypot(...n) - 1)).toBeLessThan(1e-5);
      expect(cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2]).toBeGreaterThan(0);
    }
  });

  it('is translucent everywhere, so the ground shows through', () => {
    for (let i = 0; i < total; i++) {
      expect(m.color[i * 4 + 3]).toBeGreaterThan(0.2);
      expect(m.color[i * 4 + 3]).toBeLessThan(1);
    }
  });
});
