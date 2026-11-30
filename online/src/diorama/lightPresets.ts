/**
 * 031 D4 — time-of-day light for the diorama: sun direction, the flat-ground
 * shade the bands are measured from, a colour tint and low-lying mist.
 * Daylight equals the 029 constants, so the default look is unchanged.
 */
import { hexToRgb } from './gl/glUtils';
import { sunVector } from './lighting';

export type LightId = 'day' | 'morning' | 'dusk';
export const LIGHT_ORDER: readonly LightId[] = ['day', 'morning', 'dusk'];

interface Preset {
  azimuth: number;
  altitude: number;
  tint: [number, number, number];
  fogAmount: number;
  fogColor: [number, number, number];
}

const MIST = hexToRgb('#eef0ee');

export const LIGHT_PRESETS: Record<LightId, Preset> = {
  day: { azimuth: 315, altitude: 45, tint: [1, 1, 1], fogAmount: 0, fogColor: MIST },
  morning: { azimuth: 100, altitude: 20, tint: [0.96, 0.98, 1.02], fogAmount: 0.55, fogColor: MIST },
  dusk: { azimuth: 255, altitude: 15, tint: [1.06, 0.9, 0.76], fogAmount: 0, fogColor: MIST },
};

export interface LightUniforms {
  sun: [number, number, number];
  /** dot(up, sun): the shade of flat ground, where band 0 starts. */
  shadeFlat: number;
  tint: [number, number, number];
  fogColor: [number, number, number];
  fogAmount: number;
}

export function lightUniforms(id: LightId): LightUniforms {
  const p = LIGHT_PRESETS[id];
  return {
    sun: sunVector({ azimuth: p.azimuth, altitude: p.altitude }),
    shadeFlat: Math.sin((p.altitude * Math.PI) / 180),
    tint: p.tint,
    fogColor: p.fogColor,
    fogAmount: p.fogAmount,
  };
}

/** 034 D3: the paper behind the block (centre, edge), shared by the view and the captured image. */
export const LIGHT_BACKDROP: Record<LightId, [string, string]> = {
  day: ['#f7f0e0', '#e9dfc8'],
  morning: ['#f3f5f1', '#dfe4dc'],
  dusk: ['#f8e6cc', '#e6c49e'],
};

export function backdropCss(id: LightId): string {
  const [inner, outer] = LIGHT_BACKDROP[id];
  return `radial-gradient(ellipse at 50% 40%, ${inner} 0%, ${outer} 100%)`;
}

export function nextLight(id: LightId): LightId {
  return LIGHT_ORDER[(LIGHT_ORDER.indexOf(id) + 1) % LIGHT_ORDER.length];
}

export const LIGHT_PREF_KEY = 'tp.dioramaLight';

export type PrefStorage = Pick<Storage, 'getItem' | 'setItem'>;

/** Reading `localStorage` itself can throw (blocked site data). */
export function defaultStorage(): PrefStorage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function readLightPref(storage: PrefStorage | null = defaultStorage()): LightId {
  try {
    const v = storage?.getItem(LIGHT_PREF_KEY);
    return LIGHT_ORDER.includes(v as LightId) ? (v as LightId) : 'day';
  } catch {
    return 'day';
  }
}

export function writeLightPref(id: LightId, storage: PrefStorage | null = defaultStorage()): void {
  try {
    storage?.setItem(LIGHT_PREF_KEY, id);
  } catch {
    // private mode or blocked storage: the choice just is not remembered
  }
}
