/**
 * 029 D8 — the diorama's light: the same sun and bands as the 2D relief (D3),
 * as a world-space vector (x east, y north, z up) so turning the camera does
 * not move the shading.
 */
import { SUN, type Sun } from '../core/terrain/relief';

export function sunVector(sun: Sun = SUN): [number, number, number] {
  const az = (sun.azimuth * Math.PI) / 180;
  const alt = (sun.altitude * Math.PI) / 180;
  return [Math.sin(az) * Math.cos(alt), Math.cos(az) * Math.cos(alt), Math.sin(alt)];
}

/** Brightness multiplier per band 0..3 on the opaque diorama surface. */
export const BAND_BRIGHTNESS = [1.0, 0.9, 0.8, 0.68] as const;
