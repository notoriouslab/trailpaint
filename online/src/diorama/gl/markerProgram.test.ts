import { describe, it, expect } from 'vitest';
import { MARKER_FS, packInstances } from './markerProgram';

describe('MarkerProgram (032)', () => {
  it('keeps alpha from the mesh and fades towards paper', () => {
    expect(MARKER_FS).toMatch(/vColor\.a/);
    expect(MARKER_FS).toMatch(/PAPER, vFade/);
    expect(MARKER_FS).not.toMatch(/fwidth|dFdx|dFdy|texture\(/);
  });

  it('packs x, y, z, size, fade per instance', () => {
    const data = packInstances([{ p: [1, 2, 3], size: 75, fade: 0 }, { p: [4, 5, 6], size: 75, fade: 0.4 }]);
    expect(Array.from(data)).toEqual([1, 2, 3, 75, 0, 4, 5, 6, 75, Math.fround(0.4)]);
    expect(packInstances([]).length).toBe(0);
  });
});
