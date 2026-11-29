import { describe, it, expect } from 'vitest';
import { TERRAIN_PREF_KEY, getTerrainEnabled, setTerrainEnabled } from './terrainPref';

function memStorage(init: Record<string, string> = {}) {
  const data = new Map(Object.entries(init));
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
    data,
  };
}

const throwing = {
  getItem: () => {
    throw new Error('blocked');
  },
  setItem: () => {
    throw new Error('blocked');
  },
  removeItem: () => {
    throw new Error('blocked');
  },
};

describe('terrain preference', () => {
  it('defaults to on when nothing is stored', () => {
    expect(getTerrainEnabled(memStorage())).toBe(true);
  });

  it('is off only for the stored value "off"', () => {
    expect(getTerrainEnabled(memStorage({ [TERRAIN_PREF_KEY]: 'off' }))).toBe(false);
    expect(getTerrainEnabled(memStorage({ [TERRAIN_PREF_KEY]: 'whatever' }))).toBe(true);
  });

  it('stays on when storage throws (private mode, blocked site data)', () => {
    expect(getTerrainEnabled(throwing)).toBe(true);
    expect(() => setTerrainEnabled(false, throwing)).not.toThrow();
  });

  it('writes "off" when turned off and removes the key when turned on', () => {
    const s = memStorage();
    setTerrainEnabled(false, s);
    expect(s.data.get(TERRAIN_PREF_KEY)).toBe('off');
    setTerrainEnabled(true, s);
    expect(s.data.has(TERRAIN_PREF_KEY)).toBe(false);
  });
});
