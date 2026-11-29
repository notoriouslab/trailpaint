/** Numbered spot pin look, shared by the 2D map icon and the 3D view's DOM pins (029 D10). */
import type { CSSProperties } from 'react';

export const SPOT_PIN_SIZE = 28;

export function spotPinStyle(active: boolean): CSSProperties {
  return {
    width: SPOT_PIN_SIZE,
    height: SPOT_PIN_SIZE,
    borderRadius: '50%',
    background: active ? '#b45309' : '#fef9e7',
    color: active ? '#fff' : '#7c3a0e',
    border: '2px solid #7c3a0e',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'Georgia,serif',
    fontSize: 13,
    fontWeight: 'bold',
    boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
  };
}

/** The same style as an inline CSS string, for Leaflet divIcon HTML. */
export function spotPinCss(active: boolean): string {
  return Object.entries(spotPinStyle(active))
    .map(([k, v]) => `${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}:${typeof v === 'number' ? `${v}px` : v}`)
    .join(';');
}
