import { describe, it, expect } from 'vitest';
import { fitText, tagWidth } from './capture';

describe('tagWidth (034 D3)', () => {
  it('gives the number at least its 17 px ring, plus border and icon padding', () => {
    expect(tagWidth(8, 12)).toBe(3 + 17 + 12 + 6);
    expect(tagWidth(20, 12)).toBe(3 + 20 + 12 + 6);
  });
  it('drops the icon and its padding when there is no icon (035 D7)', () => {
    expect(tagWidth(8, 0)).toBe(3 + 17);
  });
});

describe('fitText (034 D3)', () => {
  const measure = (s: string) => [...s].length * 10;
  it('leaves text that fits', () => {
    expect(fitText(measure, '大安', 50)).toBe('大安');
  });
  it('cuts text that does not, ending in an ellipsis within the width', () => {
    const out = fitText(measure, '中正紀念堂自由廣場', 50);
    expect(out.endsWith('…')).toBe(true);
    expect(measure(out)).toBeLessThanOrEqual(50);
    expect(out).toBe('中正紀念…');
  });
  it('gives nothing for empty text', () => {
    expect(fitText(measure, '', 50)).toBe('');
  });
});
