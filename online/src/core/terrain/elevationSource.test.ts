import { describe, it, expect } from 'vitest';
import { decodeTerrarium, despike, despikeRect, terrariumSource } from './elevationSource';

function rgba(...px: [number, number, number][]): Uint8ClampedArray {
  const out = new Uint8ClampedArray(px.length * 4);
  px.forEach(([r, g, b], i) => {
    out[i * 4] = r;
    out[i * 4 + 1] = g;
    out[i * 4 + 2] = b;
    out[i * 4 + 3] = 255;
  });
  return out;
}

/** Build a size×size grid from rows (north to south). */
function grid(rows: number[][]): Float32Array {
  return Float32Array.from(rows.flat());
}

describe('decodeTerrarium', () => {
  it('decodes sea level, a hill and the measured SRTM spike', () => {
    const out = decodeTerrarium(rgba([128, 0, 0], [130, 59, 0], [127, 194, 0]));
    expect(Array.from(out)).toEqual([0, 571, -62]);
  });

  it('keeps the fractional part from the blue channel', () => {
    expect(decodeTerrarium(rgba([128, 0, 128]))[0]).toBeCloseTo(0.5);
  });
});

describe('terrariumSource', () => {
  it('builds the AWS tile URL and caps at z15', () => {
    expect(terrariumSource.tileUrl(12, 3430, 1755)).toBe(
      'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/3430/1755.png',
    );
    expect(terrariumSource.maxZoom).toBe(15);
    expect(terrariumSource.attribution).toContain('registry.opendata.aws/terrain-tiles');
  });
});

describe('despike', () => {
  it('replaces an isolated spike with the 3×3 median', () => {
    const g = grid([
      [500, 500, 500],
      [500, -62, 500],
      [500, 500, 500],
    ]);
    expect(despike(g, 3)[4]).toBe(500);
  });

  it('fixes both pixels of the measured Taipei spike pair (tile 12/3430/1755)', () => {
    // 3 columns × 4 rows around pixels (235,32) and (235,33); edges replicate.
    const rows = [
      [55, 54, 53],
      [77, -62, 55],
      [76, -36, 58],
      [61, 54, 52],
    ];
    const g = Float32Array.from(rows.flat());
    const out = despikeRect(g, 3, 4);
    expect(out[4]).toBe(55);
    expect(out[7]).toBe(55);
    const others = [0, 1, 2, 3, 5, 6, 8, 9, 10, 11];
    for (const i of others) expect(out[i]).toBe(g[i]);
  });

  it('leaves a 1000 m cliff untouched on both sides', () => {
    const g = grid([
      [0, 0, 1000, 1000],
      [0, 0, 1000, 1000],
      [0, 0, 1000, 1000],
      [0, 0, 1000, 1000],
    ]);
    expect(Array.from(despike(g, 4))).toEqual(Array.from(g));
  });

  it('leaves a 60 m ridge untouched', () => {
    const g = grid([
      [240, 240, 240],
      [240, 300, 240],
      [240, 240, 240],
    ]);
    expect(despike(g, 3)[4]).toBe(300);
  });

  it('does not modify its input', () => {
    const g = grid([
      [500, 500, 500],
      [500, -62, 500],
      [500, 500, 500],
    ]);
    despike(g, 3);
    expect(g[4]).toBe(-62);
  });
});

