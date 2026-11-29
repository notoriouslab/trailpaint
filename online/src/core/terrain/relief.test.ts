import { describe, it, expect } from 'vitest';
import {
  reliefStyle,
  SUN,
  SHADE_FLAT,
  cellMeters,
  contourInterval,
  gradient,
  marchingSquares,
  reliefPixels,
  shadeAt,
  shadeBand,
  smooth3,
} from './relief';
import { PADDED } from './demCache';

/** size×size grid from h(col,row); row 0 is north. */
function make(size: number, h: (c: number, r: number) => number): Float32Array {
  const g = new Float32Array(size * size);
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) g[r * size + c] = h(c, r);
  return g;
}

const CELL = 30;
/** 45° slope rising toward (east, north) unit direction. */
const rising = (e: number, n: number) => {
  const len = Math.hypot(e, n);
  return (c: number, r: number) => (CELL * (e * c - n * r)) / len;
};
const shadeOf = (h: (c: number, r: number) => number) => shadeAt(make(5, h), 5, 2, 2, CELL, SUN);

describe('contourInterval', () => {
  it('follows the D3 table', () => {
    expect(contourInterval(9)).toEqual({ minor: 500, major: 2500 });
    expect(contourInterval(10)).toEqual({ minor: 200, major: 1000 });
    expect(contourInterval(11)).toEqual({ minor: 100, major: 500 });
    expect(contourInterval(12)).toEqual({ minor: 50, major: 250 });
    expect(contourInterval(13)).toEqual({ minor: 20, major: 100 });
    // 30 m SRTM cannot carry 10 m lines: z14+ stays at 20/100 (apply-time G4)
    expect(contourInterval(14)).toEqual({ minor: 20, major: 100 });
    expect(contourInterval(18)).toEqual({ minor: 20, major: 100 });
    expect(contourInterval(5)).toEqual({ minor: 500, major: 2500 });
  });
});

describe('reliefStyle', () => {
  it('exaggerates shading only at small scales and drops contours at z8 and below', () => {
    expect(reliefStyle(12)).toMatchObject({ exag: 1, contours: true, smoothPasses: 1 });
    expect(reliefStyle(10)).toMatchObject({ exag: 1, contours: true });
    expect(reliefStyle(9)).toMatchObject({ exag: 1.5, contours: true });
    expect(reliefStyle(8)).toMatchObject({ exag: 2, contours: false });
    expect(reliefStyle(7)).toMatchObject({ exag: 3, contours: false });
    expect(reliefStyle(5)).toMatchObject({ exag: 4, contours: false });
    expect(reliefStyle(13).smoothPasses).toBe(2);
    expect(reliefStyle(16).smoothPasses).toBe(2);
  });
});

describe('cellMeters', () => {
  it('is ~38.2 m at z12 on the equator and half that at 60°', () => {
    expect(cellMeters(12, 0)).toBeCloseTo(38.22, 1);
    expect(cellMeters(12, 60)).toBeCloseTo(19.11, 1);
  });
});

describe('gradient', () => {
  it('is positive east for an east-rising grid and negative north for a south-rising grid', () => {
    const east = gradient(make(3, (c) => c * 10), 3, 1, 1, CELL);
    expect(east.dzdx).toBeGreaterThan(0);
    expect(east.dzdy).toBeCloseTo(0);
    const south = gradient(make(3, (_c, r) => r * 10), 3, 1, 1, CELL);
    expect(south.dzdy).toBeLessThan(0);
    expect(south.dzdx).toBeCloseTo(0);
  });
});

describe('shadeAt / shadeBand', () => {
  it('flat ground has cos(45°) and band 0', () => {
    const s = shadeOf(() => 100);
    expect(s).toBeCloseTo(SHADE_FLAT, 4);
    expect(shadeBand(s)).toBe(0);
  });

  it('north-west facing slope is lit, south-east facing is darkest', () => {
    // faces NW = rises toward SE
    expect(shadeOf(rising(1, -1))).toBeCloseTo(1, 3);
    expect(shadeBand(shadeOf(rising(1, -1)))).toBe(0);
    // faces SE = rises toward NW
    expect(shadeOf(rising(-1, 1))).toBeCloseTo(0, 3);
    expect(shadeBand(shadeOf(rising(-1, 1)))).toBe(3);
  });

  it('west and east facing slopes differ (catches a mirrored aspect)', () => {
    const west = shadeOf(rising(1, 0)); // rises east → faces west
    const east = shadeOf(rising(-1, 0)); // rises west → faces east
    expect(west).toBeCloseTo(0.854, 2);
    expect(east).toBeCloseTo(0.146, 2);
    expect(shadeBand(west)).toBe(0);
    expect(shadeBand(east)).toBe(3);
  });

  it('bands by darkness relative to flat ground', () => {
    expect(shadeBand(SHADE_FLAT - 0.04)).toBe(0);
    expect(shadeBand(SHADE_FLAT - 0.06)).toBe(1);
    expect(shadeBand(SHADE_FLAT - 0.16)).toBe(2);
    expect(shadeBand(SHADE_FLAT - 0.31)).toBe(3);
  });
});

describe('marchingSquares', () => {
  it('draws one vertical segment between a low left and high right column', () => {
    const segs = marchingSquares(Float32Array.from([0, 10, 0, 10]), 2, 5);
    expect(segs).toHaveLength(1);
    const [x1, y1, x2, y2] = segs[0];
    expect(x1).toBeCloseTo(0.5);
    expect(x2).toBeCloseTo(0.5);
    expect(Math.abs(y1 - y2)).toBeCloseTo(1);
  });

  it('draws nothing when the level is outside the cell', () => {
    expect(marchingSquares(Float32Array.from([0, 10, 0, 10]), 2, 50)).toHaveLength(0);
  });
});

describe('smooth3', () => {
  it('averages a single bump with its neighbours', () => {
    const g = make(3, (c, r) => (c === 1 && r === 1 ? 9 : 0));
    expect(smooth3(g, 3)[4]).toBeCloseTo(1);
  });
});

describe('reliefPixels', () => {
  const alphaAt = (px: Uint8ClampedArray, c: number, r: number) => px[(r * 256 + c) * 4 + 3];
  const LAT = 24;
  const cell = cellMeters(12, LAT);

  it('leaves the flat half transparent and shades the south-east facing half', () => {
    // west half flat at 0; east half rises toward NW at 45° (faces SE)
    const g = make(PADDED, (c, r) => (c < 129 ? 0 : cell * (-(c - 129) - r) / Math.SQRT2 + 10000));
    const px = reliefPixels(g, 12, LAT, '#3b2f22');
    let flatMax = 0;
    for (let r = 0; r < 256; r++) for (let c = 0; c < 100; c++) flatMax = Math.max(flatMax, alphaAt(px, c, r));
    expect(flatMax).toBe(0);
    expect(alphaAt(px, 200, 128)).toBeGreaterThan(0);
  });

  it('a gentle slope that crosses no contour (0.15 m per cell) at z12 is fully transparent', () => {
    // 101 m → 139.6 m: no shade band, and no 50 m contour level inside
    const g = make(PADDED, (c) => 101 + c * 0.15);
    const px = reliefPixels(g, 12, LAT, '#3b2f22');
    for (let i = 3; i < px.length; i += 4) expect(px[i]).toBe(0);
  });

  it('still draws a 30 m south-east facing step on otherwise flat ground', () => {
    // high (30 m) in the north-west quarter, step edge faces SE
    const g = make(PADDED, (c, r) => (c < 129 && r < 129 ? 30 : 0));
    const px = reliefPixels(g, 12, LAT, '#3b2f22');
    expect(alphaAt(px, 128, 60)).toBeGreaterThan(0); // east edge of the high block
  });

  it('skips minor contours where they would sit closer than 6 px (steep slope)', () => {
    // 35° west-facing slope (lit, band 0): 50 m lines ~2 px apart at z12
    const steep = Math.tan((35 * Math.PI) / 180) * cell;
    const g = make(PADDED, (c) => 1000 + c * steep);
    const px = reliefPixels(g, 12, LAT, '#3b2f22');
    let inked = 0;
    for (let c = 0; c < 256; c++) if (alphaAt(px, c, 128) > 0) inked++;
    // only the 250 m majors survive (spacing ~10 px), so well under half the row
    expect(inked).toBeLessThan(80);
  });

  it('shades a slope at z6 that would be flat without exaggeration', () => {
    // 2 % grade facing south-east: invisible at 1x, visible with z6's 4x
    const c6 = cellMeters(6, LAT);
    const g = make(PADDED, (c, r) => 20000 - (c + r) * c6 * 0.02 / Math.SQRT2); // stays above sea level
    const px = reliefPixels(g, 6, LAT, '#3b2f22');
    expect(alphaAt(px, 128, 128)).toBeGreaterThan(0);
    // the same 2 % grade at z10 (no exaggeration) stays transparent
    const c10 = cellMeters(10, LAT);
    const g10 = make(PADDED, (c, r) => 3000 - (c + r) * c10 * 0.02 / Math.SQRT2);
    // (shade only: the 720 m span crosses 200 m contour levels at z10)
    expect(shadeBand(shadeAt(g10, PADDED, 129, 129, c10, SUN))).toBe(0);
  });

  it('draws no contours at z8 even where the terrain crosses levels', () => {
    const c8 = cellMeters(8, LAT);
    // lit west-facing ramp crossing several 500 m levels
    const g = make(PADDED, (c) => 100 + c * c8 * 0.01);
    const px = reliefPixels(g, 8, LAT, '#3b2f22');
    for (let i = 3; i < px.length; i += 4) expect(px[i]).toBe(0);
  });

  it('treats elevations below sea level as flat sea level (no seafloor relief)', () => {
    // sea floor dropping steeply to -2000 m, facing south-east
    const g = make(PADDED, (c, r) => -10 - (c + r) * 20);
    const px = reliefPixels(g, 12, LAT, '#3b2f22');
    for (let i = 3; i < px.length; i += 4) expect(px[i]).toBe(0);
  });

  it('paints visible pixels in the given ink colour', () => {
    const g = make(PADDED, (c, r) => cell * (-c - r) / Math.SQRT2 + 10000);
    const px = reliefPixels(g, 12, LAT, '#f3ead8');
    const i = (128 * 256 + 128) * 4;
    expect(px[i + 3]).toBeGreaterThan(0);
    expect([px[i], px[i + 1], px[i + 2]]).toEqual([243, 234, 216]);
  });

  it('draws contour lines where the terrain crosses a level', () => {
    // gentle west-facing ramp (lit, band 0) crossing the 250 m major line at col ~100
    const g = make(PADDED, (c) => 150 + c * 1);
    const px = reliefPixels(g, 12, LAT, '#3b2f22');
    let lineAlpha = 0;
    for (let c = 95; c <= 105; c++) lineAlpha = Math.max(lineAlpha, alphaAt(px, c, 128));
    expect(lineAlpha).toBeGreaterThan(0);
    expect(alphaAt(px, 75, 128)).toBe(0); // 226 m: between lines
  });
});
