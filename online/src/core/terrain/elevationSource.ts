/**
 * 029 D1 — elevation data source.
 *
 * A source turns a web-mercator tile address into a URL and decodes the fetched
 * RGBA pixels into metres. Terrarium (AWS Open Data terrain tiles) is the only
 * one today; a self-hosted Taiwan 20 m set can implement the same interface.
 */

export const TILE_SIZE = 256;

export interface ElevationSource {
  id: string;
  maxZoom: number;
  tileUrl(z: number, x: number, y: number): string;
  /** RGBA (TILE_SIZE² × 4) → metres (TILE_SIZE²). */
  decode(rgba: Uint8ClampedArray): Float32Array;
  attribution: string;
}

/** Terrarium encoding: R·256 + G + B/256 − 32768. */
export function decodeTerrarium(rgba: Uint8ClampedArray): Float32Array {
  const n = rgba.length >> 2;
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const p = i << 2;
    out[i] = rgba[p] * 256 + rgba[p + 1] + rgba[p + 2] / 256 - 32768;
  }
  return out;
}

export const terrariumSource: ElevationSource = {
  id: 'terrarium',
  maxZoom: 15,
  tileUrl: (z, x, y) => `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`,
  decode: decodeTerrarium,
  attribution:
    'Terrain: <a href="https://registry.opendata.aws/terrain-tiles/">Terrain Tiles</a> (SRTM, USGS 3DEP, GMTED)',
};

/**
 * Replace a pixel with the median of its own 3×3 window (edges replicate) when
 * it differs from that median by more than `threshold` metres. Reads the
 * original grid only, so a pair of adjacent spikes is fixed in one pass.
 * 80 m: the measured SRTM pair in tile 12/3430/1755 sits 117 m and 91 m from
 * its median (029 D1).
 */
export function despikeRect(
  grid: Float32Array,
  width: number,
  height: number,
  threshold = 80,
): Float32Array {
  const out = new Float32Array(grid);
  const win = new Float32Array(9);
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      let k = 0;
      for (let dr = -1; dr <= 1; dr++) {
        const rr = Math.min(height - 1, Math.max(0, r + dr));
        for (let dc = -1; dc <= 1; dc++) {
          const cc = Math.min(width - 1, Math.max(0, c + dc));
          win[k++] = grid[rr * width + cc];
        }
      }
      win.sort();
      const median = win[4];
      const v = grid[r * width + c];
      if (Math.abs(v - median) > threshold) out[r * width + c] = median;
    }
  }
  return out;
}

export function despike(grid: Float32Array, size: number, threshold = 80): Float32Array {
  return despikeRect(grid, size, size, threshold);
}
