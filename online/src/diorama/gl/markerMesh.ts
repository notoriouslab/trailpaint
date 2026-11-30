/**
 * 032 — the pole a spot's tag rides on: a thin pole on a translucent paper
 * disc ringed in the pin's ink. Unit size: foot at z = 0, pole top at z = 1,
 * x and y within ±0.5. Flat-shaded, every triangle wound outward.
 */
import { hexToRgb } from './glUtils';

type V3 = [number, number, number];
type V4 = [number, number, number, number];

export interface MarkerMesh {
  pos: Float32Array;
  normal: Float32Array;
  /** rgba; drawn blended. */
  color: Float32Array;
}

const INK = hexToRgb('#7c3a0e');
const PAPER = hexToRgb('#fef9e7');
/** Translucent so the ground still shows through (032 QA: the opaque base looked heavy). */
export const POLE_ALPHA = 0.8;
export const RING_ALPHA = 0.7;
export const DISC_ALPHA = 0.25;
const RING_R = 0.25;
const RING_W = 0.025;
const SEG = 16;

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export function markerMesh(): MarkerMesh {
  const pos: number[] = [];
  const normal: number[] = [];
  const color: number[] = [];
  /** One triangle, wound so its normal points along `out`. */
  const tri = (a: V3, b: V3, c: V3, col: V4, out: V3) => {
    let n = cross(sub(b, a), sub(c, a));
    let verts = [a, b, c];
    if (dot(n, out) < 0) {
      verts = [a, c, b];
      n = [-n[0], -n[1], -n[2]];
    }
    const len = Math.hypot(...n);
    for (const v of verts) {
      pos.push(...v);
      normal.push(n[0] / len, n[1] / len, n[2] / len);
      color.push(...col);
    }
  };
  const at = (r: number, i: number, z: number): V3 => {
    const t = (i / SEG) * 2 * Math.PI;
    return [r * Math.cos(t), r * Math.sin(t), z];
  };
  const up: V3 = [0, 0, 1];

  // paper disc, just above the ground
  const disc: V4 = [...PAPER, DISC_ALPHA];
  for (let i = 0; i < SEG; i++) tri([0, 0, 0.004], at(RING_R - RING_W, i, 0.004), at(RING_R - RING_W, i + 1, 0.004), disc, up);
  // thin ink ring around it
  const ring: V4 = [...INK, RING_ALPHA];
  for (let i = 0; i < SEG; i++) {
    const a = at(RING_R - RING_W, i, 0.006), b = at(RING_R, i, 0.006), c = at(RING_R, i + 1, 0.006), d = at(RING_R - RING_W, i + 1, 0.006);
    tri(a, b, c, ring, up);
    tri(a, c, d, ring, up);
  }
  // square pole, 0.025 wide
  const h = 0.0125;
  const pole: V4 = [...INK, POLE_ALPHA];
  const sides: Array<[V3, V3, V3]> = [
    [[-h, -h, 0], [h, -h, 0], [0, -1, 0]],
    [[h, -h, 0], [h, h, 0], [1, 0, 0]],
    [[h, h, 0], [-h, h, 0], [0, 1, 0]],
    [[-h, h, 0], [-h, -h, 0], [-1, 0, 0]],
  ];
  for (const [p, q, out] of sides) {
    const p1: V3 = [p[0], p[1], 1], q1: V3 = [q[0], q[1], 1];
    tri(p, q, q1, pole, out);
    tri(p, q1, p1, pole, out);
  }
  tri([-h, -h, 1], [h, -h, 1], [h, h, 1], pole, up);
  tri([-h, -h, 1], [h, h, 1], [-h, h, 1], pole, up);

  return { pos: new Float32Array(pos), normal: new Float32Array(normal), color: new Float32Array(color) };
}
