import { describe, it, expect } from 'vitest';
import { TERRAIN_FS } from './terrainProgram';

describe('terrain fragment shader (030 T4)', () => {
  it('samples the line texture', () => {
    expect(TERRAIN_FS).toContain('uniform sampler2D uLines;');
  });

  it('reads rail ink from the B channel (033 D6)', () => {
    expect(TERRAIN_FS).toContain('const vec3 RAIL');
    expect(TERRAIN_FS).toContain('texture(uLines, uv).rgb');
    expect(TERRAIN_FS).toContain('lines.b');
  });

  it('takes the sun from a uniform (031 D4)', () => {
    expect(TERRAIN_FS).not.toContain('const vec3 SUN');
    expect(TERRAIN_FS).toContain('uniform vec3 uSun;');
  });

  it('takes every derivative and texture lookup before the first branch on kind', () => {
    const main = TERRAIN_FS.slice(TERRAIN_FS.indexOf('void main()'));
    const branch = main.indexOf('if (kind');
    expect(branch).toBeGreaterThan(0);
    for (const call of ['fwidth(', 'texture(']) {
      let i = main.indexOf(call);
      expect(i).toBeGreaterThan(0);
      for (; i >= 0; i = main.indexOf(call, i + 1)) expect(i).toBeLessThan(branch);
    }
  });
});
