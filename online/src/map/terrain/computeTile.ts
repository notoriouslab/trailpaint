/**
 * 029 D2 — one relief tile, shared by the worker and the main-thread fallback.
 */
import type { DemCache, FetchTile } from '../../core/terrain/demCache';
import { TILE_SIZE } from '../../core/terrain/elevationSource';
import { isEmptyRelief, reliefPixels } from '../../core/terrain/relief';
import { demTileFor, resamplePadded, tileCenterLat } from './tileMath';

export type ReliefResult = { kind: 'pixels'; px: Uint8ClampedArray } | { kind: 'empty' } | { kind: 'error' };

export async function computeReliefTile(
  cache: DemCache,
  z: number,
  x: number,
  y: number,
  ink: string,
): Promise<ReliefResult> {
  const d = demTileFor(z, x, y);
  const grid = await cache.paddedGrid(d.dz, d.dx, d.dy);
  if (!grid) return { kind: 'error' };
  const g = resamplePadded(grid, d.sub.x0, d.sub.y0, d.sub.s);
  const px = reliefPixels(g, z, tileCenterLat(z, y), ink);
  return isEmptyRelief(px) ? { kind: 'empty' } : { kind: 'pixels', px };
}

type Ctx2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/**
 * fetch → raw RGBA. Colour-space conversion and premultiplication are turned
 * off: elevation is encoded in the RGB values, so any colour management would
 * corrupt the heights.
 */
export function makeFetchPixels(getContext: () => Ctx2D): FetchTile {
  return async (url: string) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`DEM ${res.status}`);
    const bmp = await createImageBitmap(await res.blob(), {
      colorSpaceConversion: 'none',
      premultiplyAlpha: 'none',
    });
    const ctx = getContext();
    ctx.clearRect(0, 0, TILE_SIZE, TILE_SIZE);
    ctx.drawImage(bmp, 0, 0);
    bmp.close();
    return ctx.getImageData(0, 0, TILE_SIZE, TILE_SIZE).data;
  };
}
