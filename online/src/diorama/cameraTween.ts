/**
 * 030 D4/D5 — camera tweens: follow the selected spot, and the one-off
 * rotation when the 3D view opens. Pure, so the motion can be tested.
 */
import { clampZoom } from './camera';
import { DEFAULT_CAMERA, clampPanForZoom, type CameraState } from './cameraControl';

export const FOLLOW_MS = 800; // same as the 2D flyTo
export const INTRO_MS = 4000;
export const INTRO_YAW_DELTA = 60;
const FOLLOW_ZOOM = 2;

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

export function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Camera at progress t (already eased). Pitch, zoom and pan interpolate; yaw
 * turns by yawDelta when given (the intro), otherwise it is the target's.
 */
export function tweenCamera(from: CameraState, to: CameraState, t: number, yawDelta?: number): CameraState {
  const k = Math.min(1, Math.max(0, t));
  const yaw = yawDelta === undefined ? to.yaw : from.yaw + yawDelta * k;
  return {
    yaw: ((yaw % 360) + 360) % 360,
    pitch: lerp(from.pitch, to.pitch, k),
    zoom: lerp(from.zoom, to.zoom, k),
    pan: [lerp(from.pan[0], to.pan[0], k), lerp(from.pan[1], to.pan[1], k)],
  };
}

const DEG = Math.PI / 180;

/**
 * Centre a scene point (metres) on screen at zoom 2 or closer, kept inside the
 * block. The camera looks at height midZ, so a point higher than that would
 * sit above the centre: its screen offset is (Δxy · ahead) sin(pitch) +
 * (z − midZ) cos(pitch), and moving the target along `ahead` by
 * (z − midZ) / tan(pitch) cancels it at the current yaw and pitch.
 */
export function followTarget(cam: CameraState, point: [number, number, number], side: number, midZ: number): CameraState {
  const zoom = clampZoom(Math.max(cam.zoom, FOLLOW_ZOOM));
  const yaw = cam.yaw * DEG;
  const lift = (point[2] - midZ) / Math.tan(cam.pitch * DEG);
  const target: [number, number] = [point[0] + Math.sin(yaw) * lift, point[1] + Math.cos(yaw) * lift];
  return { ...cam, zoom, pan: clampPanForZoom(target, side, zoom) };
}

/** Where the intro starts: the default view turned back by INTRO_YAW_DELTA. */
export function introStart(): CameraState {
  return { ...DEFAULT_CAMERA, yaw: (((DEFAULT_CAMERA.yaw - INTRO_YAW_DELTA) % 360) + 360) % 360 };
}
