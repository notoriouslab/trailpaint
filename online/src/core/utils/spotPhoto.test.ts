import { describe, it, expect } from 'vitest';
import { firstSpotPhoto } from './spotPhoto';
import type { Project, Spot } from '../models/types';

const spot = (id: string, photo: string | null): Spot => ({
  id, latlng: [23.5, 121], num: 1, title: id, desc: '', photo, iconId: 'pin', cardOffset: { x: 0, y: 0 },
});
const project = (spots: Spot[], hiddenIds: string[] = []): Project => ({
  version: 5, name: 't', center: [0, 0], zoom: 8, spots,
  routes: hiddenIds.length
    ? [{ id: 'r', name: 'r', pts: [], color: 'orange', elevations: null, hidden: true, spotIds: hiddenIds }]
    : [],
});

describe('firstSpotPhoto (038 D8)', () => {
  it('skips spots without a photo', () => {
    expect(firstSpotPhoto(project([spot('a', null), spot('b', '/x/b.jpg')]))).toBe('/x/b.jpg');
  });
  it('skips spots hidden with their route', () => {
    expect(firstSpotPhoto(project([spot('a', '/x/a.jpg'), spot('b', '/x/b.jpg')], ['a']))).toBe('/x/b.jpg');
  });
});
