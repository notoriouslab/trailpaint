/**
 * The Protomaps v4 vector tile URL, shared by the 2D basemap, the diorama
 * and the editor's nearby-place lookup (033). No imports, so any bundle can
 * use it. Pass '{z}', '{x}', '{y}' for a Leaflet URL template.
 */
export function protomapsTileUrl(z: number | string, x: number | string, y: number | string, key: string): string {
  return `https://api.protomaps.com/tiles/v4/${z}/${x}/${y}.mvt?key=${encodeURIComponent(key)}`;
}
