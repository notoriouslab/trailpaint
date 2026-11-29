/**
 * 029 D11 — orthographic camera around the terrain block.
 *
 * yaw: compass direction the camera looks toward (0 = looking north, so north
 * is up on screen; 45 = looking north-east from the south-west).
 * pitch: angle above the horizon (15..85°).
 * Matrices are column-major, as WebGL's uniformMatrix4fv expects.
 */

export const DEFAULT_YAW = 45;
/** Standard isometric elevation: atan(1 / √2). */
export const DEFAULT_PITCH = (Math.atan(1 / Math.SQRT2) * 180) / Math.PI;

/** What the camera must frame: block width and scene height range (h × exag, base included). */
export interface BlockFrame {
  sideMeters: number;
  zMin: number;
  zMax: number;
}

const DEG = Math.PI / 180;
/** Tilt range: near side-on to near top-down (T10 follow-up, was 25..70°). */
const MIN_PITCH = 15;
const MAX_PITCH = 85;

export function clampPitch(deg: number): number {
  return Math.min(MAX_PITCH, Math.max(MIN_PITCH, deg));
}

export function clampZoom(z: number): number {
  return Math.min(4, Math.max(1, z));
}

/**
 * View-projection matrix. The look-at target is (pan, middle of zMin..zMax);
 * at zoom 1 the whole block fits on screen at any yaw, pitch and aspect.
 */
export function orthoViewMatrix(
  yawDeg: number,
  pitchDeg: number,
  zoom: number,
  pan: [number, number],
  frame: BlockFrame,
  aspect: number,
): Float32Array {
  const yaw = yawDeg * DEG;
  const pitch = pitchDeg * DEG;
  // forward = viewing direction (from eye toward target)
  const f = [Math.sin(yaw) * Math.cos(pitch), Math.cos(yaw) * Math.cos(pitch), -Math.sin(pitch)];
  // right = forward × up(z), normalised: horizontal
  const r = [Math.cos(yaw), -Math.sin(yaw), 0];
  // camera up = right × forward
  const u = [
    r[1] * f[2] - r[2] * f[1],
    r[2] * f[0] - r[0] * f[2],
    r[0] * f[1] - r[1] * f[0],
  ];
  const target = [pan[0], pan[1], (frame.zMin + frame.zMax) / 2];

  // Bounding sphere of the block around its centre: fits every view direction
  const halfDiag = (frame.sideMeters * Math.SQRT2) / 2;
  const halfH = (frame.zMax - frame.zMin) / 2;
  const radius = Math.hypot(halfDiag, halfH);
  // pan can move the target up to half a side away from the centre
  const depth = radius + frame.sideMeters * Math.SQRT2;

  const halfView = radius / zoom;
  const sx = 1 / (aspect >= 1 ? halfView * aspect : halfView);
  const sy = 1 / (aspect >= 1 ? halfView : halfView / aspect);
  const sz = 1 / depth;

  // camera coords relative to target: (p − t)·r, (p − t)·u, −(p − t)·f
  // NDC: x = sx·cx, y = sy·cy, z = sz·(p − t)·f  (positive = farther away)
  const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const m = new Float32Array(16);
  const rows = [
    [r, sx],
    [u, sy],
    [f, sz],
  ] as const;
  rows.forEach(([axis, s], row) => {
    m[0 + row] = axis[0] * s;
    m[4 + row] = axis[1] * s;
    m[8 + row] = axis[2] * s;
    m[12 + row] = -dot(axis, target) * s;
  });
  m[15] = 1;
  return m;
}

/** World point → CSS pixel (y grows downward). */
export function project(
  point: [number, number, number],
  m: Float32Array,
  width: number,
  height: number,
): [number, number] {
  const [x, y, z] = point;
  const nx = m[0] * x + m[4] * y + m[8] * z + m[12];
  const ny = m[1] * x + m[5] * y + m[9] * z + m[13];
  return [((nx + 1) / 2) * width, ((1 - ny) / 2) * height];
}
