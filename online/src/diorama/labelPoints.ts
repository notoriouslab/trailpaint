/**
 * 033 D1 — place names and peaks read from the Protomaps tiles the diorama
 * already fetches (buildings for blocks up to 20 km, land features above).
 */
import type { VectorTile } from '@mapbox/vector-tile';
import { toBlockUV, type DioramaExtent } from './extent';
import { tilePointToLatLng, type TileXY } from './tiles';

export interface LabelPoint {
  /** name:<lang>, else name. */
  name: string;
  /** Block coordinates, both within 0..1. */
  uv: [number, number];
  /** places: locality, macrohood, neighbourhood…; pois: peak or volcano. */
  kind: string;
  /** kind_detail (places: city, town, village…), or ''. */
  detail: string;
  /** places: population_rank, else 0. */
  rank: number;
  latlng: [number, number];
}

export interface LabelPoints {
  places: LabelPoint[];
  peaks: LabelPoint[];
}

const POINT = 1;
const PEAK_KINDS = new Set(['peak', 'volcano']);

/** A named point feature of one tile layer (033: shared with the editor's nearby lookup). */
export interface NamedPoint {
  name: string;
  latlng: [number, number];
  props: Record<string, unknown>;
}

/** Points of `layerName` that have a name (name:<lang>, else name) and pass `keep`. */
export function readNamedPoints(
  vt: VectorTile,
  layerName: string,
  z: number,
  tile: TileXY,
  lang: string,
  keep: (props: Record<string, unknown>) => boolean = () => true,
): NamedPoint[] {
  const layer = vt.layers[layerName];
  const out: NamedPoint[] = [];
  if (!layer) return out;
  for (let i = 0; i < layer.length; i++) {
    const f = layer.feature(i);
    if (f.type !== POINT) continue;
    const props = f.properties as Record<string, unknown>;
    if (!keep(props)) continue;
    const name = String(props[`name:${lang}`] ?? props.name ?? '').trim();
    const p = f.loadGeometry()[0]?.[0];
    if (!name || !p) continue;
    out.push({ name, latlng: tilePointToLatLng(z, tile.x, tile.y, p.x, p.y, f.extent), props });
  }
  return out;
}

/**
 * Points of the tile's places layer and its peaks. Blocks across the
 * antimeridian get none: the tile longitude is not unwrapped, so every point
 * lands outside 0..1 (known limit). Repeats from tile buffers are left to
 * the pickers, which show each name once.
 */
export function readLabelPoints(vt: VectorTile, z: number, tile: TileXY, e: DioramaExtent, lang: string): LabelPoints {
  const toLabels = (points: NamedPoint[]): LabelPoint[] =>
    points.flatMap(({ name, latlng, props }) => {
      const uv = toBlockUV(latlng, e);
      if (uv[0] < 0 || uv[0] > 1 || uv[1] < 0 || uv[1] > 1) return [];
      const rank = Number(props.population_rank);
      return [{
        name,
        uv,
        kind: String(props.kind ?? ''),
        detail: String(props.kind_detail ?? ''),
        rank: Number.isFinite(rank) ? rank : 0,
        latlng,
      }];
    });
  return {
    places: toLabels(readNamedPoints(vt, 'places', z, tile, lang)),
    peaks: toLabels(readNamedPoints(vt, 'pois', z, tile, lang, (props) => PEAK_KINDS.has(String(props.kind)))),
  };
}
