/**
 * 029 D7/D9 — web-mercator tiles under the diorama block (DEM and land
 * features both use this). Covering tiles only, no padding neighbours.
 */
import { tileYToLat } from '../map/terrain/tileMath';
import { fromBlockUV, type DioramaExtent } from './extent';

const DEG = Math.PI / 180;

export interface TileXY {
  x: number;
  y: number;
}

/** Fractional web-mercator tile column / row at n = 2^z tiles per side. */
export function tileX(lng: number, n: number): number {
  return ((lng + 180) / 360) * n;
}

export function tileY(lat: number, n: number): number {
  const r = lat * DEG;
  return ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n;
}

/** Tiles at zoom z that the block's square touches, row by row (north first). */
export function coveringTiles(e: DioramaExtent, z: number): TileXY[] {
  const n = 2 ** z;
  const [north, west] = fromBlockUV(0, 0, e);
  const [south, east] = fromBlockUV(1, 1, e);
  const x0 = Math.floor(tileX(west, n));
  const x1 = Math.floor(tileX(east, n));
  const y0 = Math.max(0, Math.floor(tileY(north, n)));
  const y1 = Math.min(n - 1, Math.floor(tileY(south, n)));
  const out: TileXY[] = [];
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) out.push({ x: ((x % n) + n) % n, y });
  }
  return out;
}

/** Tile-local position (px, py in 0..extent) → [lat, lng]. */
export function tilePointToLatLng(
  z: number,
  tx: number,
  ty: number,
  px: number,
  py: number,
  extent: number,
): [number, number] {
  const lng = ((tx + px / extent) / 2 ** z) * 360 - 180;
  return [tileYToLat(z, ty + py / extent), lng];
}
