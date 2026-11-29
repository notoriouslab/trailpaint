import { describe, it, expect } from 'vitest';
import type { Route } from '../models/routes';
import { hiddenSpotIdsOf } from './hiddenSpots';

const route = (extra: Partial<Route>): Route => ({ id: 'r', name: 'r', pts: [], color: 'orange', elevations: null, ...extra });

describe('hiddenSpotIdsOf', () => {
  it('collects spot ids of hidden routes only', () => {
    const ids = hiddenSpotIdsOf([
      route({ hidden: true, spotIds: ['a', 'b'] }),
      route({ hidden: false, spotIds: ['c'] }),
      route({ spotIds: ['d'] }),
      route({ hidden: true }),
    ]);
    expect([...ids].sort()).toEqual(['a', 'b']);
  });
});
