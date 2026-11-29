/**
 * 029 D11 — pointer and wheel input → camera state (pure, so it can be tested).
 */
import { DEFAULT_PITCH, DEFAULT_YAW, clampPitch, clampZoom } from './camera';

export interface CameraState {
  yaw: number;
  pitch: number;
  zoom: number;
  /** Ground-plane look-at offset in metres (x east, y north). */
  pan: [number, number];
}

export const DEFAULT_CAMERA: CameraState = { yaw: DEFAULT_YAW, pitch: DEFAULT_PITCH, zoom: 1, pan: [0, 0] };

// a full turn in about 600 px of drag (was 900 px)
const YAW_PER_PX = 0.6;
const PITCH_PER_PX = 0.3;
const DEG = Math.PI / 180;

/** Horizontal drag turns the block with the pointer; vertical drag tilts (15..85°). */
export function rotate(s: CameraState, dxPx: number, dyPx: number): CameraState {
  const yaw = (((s.yaw - dxPx * YAW_PER_PX) % 360) + 360) % 360;
  return { ...s, yaw, pitch: clampPitch(s.pitch + dyPx * PITCH_PER_PX) };
}

/**
 * The pan target stays where the block still fills the view: at zoom z the
 * visible half-width is side / 2z, so the target may move side/2·(1 − 1/z).
 * At zoom 1 that is 0: the block is centred.
 */
export function clampPanForZoom(pan: [number, number], side: number, zoom: number): [number, number] {
  const lim = (side / 2) * (1 - 1 / zoom);
  return [Math.min(lim, Math.max(-lim, pan[0])), Math.min(lim, Math.max(-lim, pan[1]))];
}

export function zoomBy(s: CameraState, factor: number, side: number): CameraState {
  const zoom = clampZoom(s.zoom * factor);
  return { ...s, zoom, pan: clampPanForZoom(s.pan, side, zoom) };
}

/**
 * Drag the ground with the pointer (zoom > 1 only). pxPerMeter is the screen
 * scale at the target; vertical screen motion is foreshortened by sin(pitch).
 */
export function panBy(s: CameraState, dxPx: number, dyPx: number, pxPerMeter: number, side: number): CameraState {
  if (s.zoom <= 1 || pxPerMeter <= 0) return s;
  const yaw = s.yaw * DEG;
  const right: [number, number] = [Math.cos(yaw), -Math.sin(yaw)];
  const ahead: [number, number] = [Math.sin(yaw), Math.cos(yaw)];
  const mx = dxPx / pxPerMeter;
  const my = dyPx / (pxPerMeter * Math.sin(s.pitch * DEG));
  const pan: [number, number] = [
    s.pan[0] - right[0] * mx + ahead[0] * my,
    s.pan[1] - right[1] * mx + ahead[1] * my,
  ];
  return { ...s, pan: clampPanForZoom(pan, side, s.zoom) };
}
