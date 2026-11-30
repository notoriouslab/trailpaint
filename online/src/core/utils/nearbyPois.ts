/**
 * 033 D7/D8 — named OSM places near a spot, from the Protomaps z15 tile the
 * 2D basemap uses, with the editor icon each kind suggests. Loaded with
 * import() so the main bundle carries no vector-tile parser.
 */
import { VectorTile } from '@mapbox/vector-tile';
import Pbf from 'pbf';
import { tileX, tileY } from '../../diorama/tiles';
import { readNamedPoints } from '../../diorama/labelPoints';
import type { FetchBuffer } from '../../diorama/landMask';
import { protomapsTileUrl } from '../../map/protomapsUrl';
import { haversine } from './geo';

export interface NearbyPoi {
  name: string;
  iconId: string;
  /** Metres from the spot. */
  distance: number;
}

const ICON_BY_KIND: Record<string, string> = {};
const table: Array<[string, string[]]> = [
  ['trigo', ['peak', 'volcano']],
  ['sun', ['viewpoint']],
  ['tree', ['park', 'garden', 'forest', 'nature_reserve']],
  ['beach', ['beach']],
  ['water', ['marina', 'drinking_water', 'waterfall']],
  ['amusement', ['zoo', 'theme_park', 'animal']],
  ['toilet', ['toilets']],
  ['bus', ['bus_stop', 'station', 'ferry_terminal']],
  ['parking', ['parking']],
  ['bike', ['bicycle_rental']],
  ['food', ['restaurant', 'fast_food', 'cafe']],
  ['beer', ['bar', 'pub']],
  ['mall', ['supermarket', 'convenience', 'department_store', 'mall', 'books', 'clothes', 'electronics', 'beauty']],
  ['cinema', ['cinema', 'theatre']],
  ['firstaid', ['hospital', 'clinic', 'doctors', 'pharmacy']],
  ['camp', ['camp_site', 'hotel', 'hostel', 'alpine_hut']],
  ['hotspring', ['hot_spring']],
  ['rest', ['bench', 'shelter']],
  ['camera', ['attraction', 'artwork']],
];
for (const [icon, kinds] of table) for (const k of kinds) ICON_BY_KIND[k] = icon;

/** D8: the editor icon for a Protomaps pois kind; pin (name only) when unlisted. */
export function iconForPoiKind(kind: string): string {
  return ICON_BY_KIND[kind] ?? 'pin';
}

/** Every kind D8 maps, for tests. */
export const MAPPED_POI_KINDS = Object.keys(ICON_BY_KIND);

const Z = 15;
const RADIUS_METERS = 60;
const MAX_RESULTS = 3;
/** Tiles kept parsed; the oldest goes first (an editing session visits a few). */
const MAX_CACHED_TILES = 8;

interface TilePoi {
  name: string;
  kind: string;
  latlng: [number, number];
}

/** Parsed points per "lang/x/y", as promises so a tile still loading is not fetched twice. */
const cache = new Map<string, Promise<TilePoi[]>>();

const defaultFetch: FetchBuffer = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`pois ${res.status}`);
  return res.arrayBuffer();
};

function tilePois(x: number, y: number, key: string, lang: string, fetcher: FetchBuffer): Promise<TilePoi[]> {
  const id = `${lang}/${x}/${y}`;
  const hit = cache.get(id);
  if (hit) return hit;
  const load = fetcher(protomapsTileUrl(Z, x, y, key)).then((buf) =>
    readNamedPoints(new VectorTile(new Pbf(buf)), 'pois', Z, { x, y }, lang).map(({ name, latlng, props }) => ({
      name,
      latlng,
      kind: String(props.kind ?? ''),
    })),
  );
  cache.set(id, load);
  // a failed tile is not remembered: the next query tries again
  load.catch(() => cache.delete(id));
  if (cache.size > MAX_CACHED_TILES) cache.delete(cache.keys().next().value!);
  return load;
}

/**
 * D7: up to three named places within 60 m of `latlng`, nearest first.
 * Only the spot's own tile is read, so a place across a tile edge can be
 * missed (known limit). Any failure gives an empty list.
 */
export async function nearbyPois(
  latlng: [number, number],
  key: string,
  lang: string,
  fetcher: FetchBuffer = defaultFetch,
): Promise<NearbyPoi[]> {
  try {
    const n = 2 ** Z;
    const pois = await tilePois(Math.floor(tileX(latlng[1], n)), Math.floor(tileY(latlng[0], n)), key, lang, fetcher);
    return pois
      .map((p) => ({ name: p.name, iconId: iconForPoiKind(p.kind), distance: haversine(latlng, p.latlng) * 1000 }))
      .filter((p) => p.distance <= RADIUS_METERS)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, MAX_RESULTS);
  } catch {
    return [];
  }
}
