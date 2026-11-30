import { describe, it, expect } from 'vitest';
import { LABEL_PREF_KEY, readLabelPref, writeLabelPref } from './labelPref';

const memory = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m };
};

describe('label preference (033 D5)', () => {
  it('is on until switched off, and reads back what was written', () => {
    const s = memory();
    expect(readLabelPref(s)).toBe(true);
    writeLabelPref(false, s);
    expect(s.m.get(LABEL_PREF_KEY)).toBe('off');
    expect(readLabelPref(s)).toBe(false);
    writeLabelPref(true, s);
    expect(readLabelPref(s)).toBe(true);
  });

  it('counts blocked storage as on and does not throw on write', () => {
    const broken = {
      getItem: () => { throw new Error('blocked'); },
      setItem: () => { throw new Error('blocked'); },
    };
    expect(readLabelPref(broken)).toBe(true);
    expect(() => writeLabelPref(false, broken)).not.toThrow();
    expect(readLabelPref(null)).toBe(true);
  });
});
