import { describe, expect, it } from 'vitest';
import { orderByZIndex } from './exportOrder';

describe('orderByZIndex', () => {
  it('sorts basemap, terrain, overlay by layer z-index', () => {
    const out = orderByZIndex([
      { item: 'overlay', zIndex: '3' },
      { item: 'basemap', zIndex: '' },
      { item: 'terrain', zIndex: '2' },
    ]);
    expect(out).toEqual(['basemap', 'terrain', 'overlay']);
  });

  it('keeps document order for equal z-index (stable)', () => {
    const out = orderByZIndex([
      { item: 'a', zIndex: '' },
      { item: 'b', zIndex: '' },
      { item: 'c', zIndex: '1' },
    ]);
    expect(out).toEqual(['a', 'b', 'c']);
  });

  it('treats non-numeric z-index as 1', () => {
    const out = orderByZIndex([
      { item: 'x', zIndex: '2' },
      { item: 'y', zIndex: 'abc' },
      { item: 'z', zIndex: '0' },
    ]);
    expect(out).toEqual(['z', 'y', 'x']);
  });

  it('returns an empty array for no tiles', () => {
    expect(orderByZIndex([])).toEqual([]);
  });
});
