import { describe, it, expect } from 'vitest';
import { SHADE_FLAT } from '../core/terrain/relief';
import { sunVector } from './lighting';
import { LIGHT_PREF_KEY, lightUniforms, nextLight, readLightPref, writeLightPref } from './lightPresets';

function memStorage() {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
}

const throwing = {
  getItem: (): string | null => {
    throw new Error('blocked');
  },
  setItem: () => {
    throw new Error('blocked');
  },
};

describe('light presets (031 D4)', () => {
  it('keeps daylight equal to the 029 constants', () => {
    const day = lightUniforms('day');
    expect(day.sun).toEqual(sunVector());
    expect(Math.abs(day.shadeFlat - SHADE_FLAT)).toBeLessThan(1e-9);
    expect(day.tint).toEqual([1, 1, 1]);
    expect(day.fogAmount).toBe(0);
  });

  it('puts the dusk sun low in the west and mists only the morning', () => {
    const dusk = lightUniforms('dusk');
    expect(dusk.sun[2]).toBeCloseTo(Math.sin((15 * Math.PI) / 180), 9);
    expect(dusk.sun[0]).toBeLessThan(0); // west
    expect(lightUniforms('morning').fogAmount).toBeGreaterThan(0);
    expect(lightUniforms('morning').sun[0]).toBeGreaterThan(0); // east
  });

  it('cycles day → morning → dusk → day', () => {
    expect(nextLight('day')).toBe('morning');
    expect(nextLight('morning')).toBe('dusk');
    expect(nextLight('dusk')).toBe('day');
  });

  it('remembers the choice and falls back to day', () => {
    const st = memStorage();
    expect(readLightPref(st)).toBe('day');
    writeLightPref('dusk', st);
    expect(readLightPref(st)).toBe('dusk');
    st.setItem(LIGHT_PREF_KEY, 'noon');
    expect(readLightPref(st)).toBe('day');
    expect(readLightPref(null)).toBe('day');
  });

  it('survives storage that throws', () => {
    expect(readLightPref(throwing)).toBe('day');
    expect(() => writeLightPref('dusk', throwing)).not.toThrow();
  });
});
