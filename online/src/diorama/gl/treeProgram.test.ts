import { describe, it, expect } from 'vitest';
import { treeGeometry } from './treeProgram';

describe('treeGeometry', () => {
  const g = treeGeometry();
  const tris = g.count / 3;

  it('is a 1 m tree: everything between the ground and z 1', () => {
    for (let i = 0; i < g.count; i++) {
      expect(g.local[i * 3 + 2]).toBeGreaterThanOrEqual(-1e-6);
      expect(g.local[i * 3 + 2]).toBeLessThanOrEqual(1 + 1e-6);
    }
  });

  it('has unit normals', () => {
    for (let i = 0; i < g.count; i++) {
      const n = Math.hypot(g.normal[i * 3], g.normal[i * 3 + 1], g.normal[i * 3 + 2]);
      expect(n).toBeCloseTo(1, 5);
    }
  });

  it('winds every crown triangle CCW seen from outside', () => {
    let crown = 0;
    for (let t = 0; t < tris; t++) {
      if (g.part[t * 3] !== 0) continue;
      crown++;
      const p = [0, 1, 2].map((k) => Array.from(g.local.slice((t * 3 + k) * 3, (t * 3 + k) * 3 + 3)));
      const e1 = p[1].map((x, i) => x - p[0][i]);
      const e2 = p[2].map((x, i) => x - p[0][i]);
      const cross = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      // outward = away from the crown centre (0, 0, 0.6)
      const c = [0, 1, 2].map((i) => (p[0][i] + p[1][i] + p[2][i]) / 3 - (i === 2 ? 0.6 : 0));
      expect(cross[0] * c[0] + cross[1] * c[1] + cross[2] * c[2]).toBeGreaterThan(0);
    }
    // 8 segments × 4 rings, poles collapsed: 8 × (2 × 4 − 2)
    expect(crown).toBe(48);
  });
});
