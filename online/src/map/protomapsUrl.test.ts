import { describe, it, expect } from 'vitest';
import { protomapsTileUrl } from './protomapsUrl';

describe('protomapsTileUrl (033)', () => {
  it('builds the v4 tile URL with an encoded key, or a Leaflet template', () => {
    expect(protomapsTileUrl(15, 1, 2, 'a b')).toBe('https://api.protomaps.com/tiles/v4/15/1/2.mvt?key=a%20b');
    expect(protomapsTileUrl('{z}', '{x}', '{y}', 'k')).toBe('https://api.protomaps.com/tiles/v4/{z}/{x}/{y}.mvt?key=k');
  });
});
