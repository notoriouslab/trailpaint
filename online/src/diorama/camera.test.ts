import { describe, it, expect } from 'vitest';
import {
  DEFAULT_PITCH,
  DEFAULT_YAW,
  clampPitch,
  clampZoom,
  orthoViewMatrix,
  project,
  type BlockFrame,
} from './camera';

// A high block: Jerusalem-like, 1.42 km wide, surface 700 to 800 m, base below
const block: BlockFrame = { sideMeters: 1420, zMin: 586, zMax: 800 };
const W = 800;
const H = 600;
const mid = (block.zMin + block.zMax) / 2;

describe('clamps (D11)', () => {
  it('limits pitch to 15–85° and zoom to 1–4×', () => {
    expect(clampPitch(5)).toBe(15);
    expect(clampPitch(89)).toBe(85);
    expect(clampPitch(40)).toBe(40);
    expect(clampZoom(0.5)).toBe(1);
    expect(clampZoom(9)).toBe(4);
  });

  it('uses the standard isometric default', () => {
    expect(DEFAULT_YAW).toBe(45);
    expect(DEFAULT_PITCH).toBeCloseTo(35.26, 2);
  });
});

describe('orthoViewMatrix / project', () => {
  const m = orthoViewMatrix(DEFAULT_YAW, DEFAULT_PITCH, 1, [0, 0], block, W / H);

  it('returns a column-major 4×4 matrix', () => {
    expect(m).toBeInstanceOf(Float32Array);
    expect(m.length).toBe(16);
    // orthographic: last row is (0, 0, 0, 1)
    expect([m[3], m[7], m[11], m[15]]).toEqual([0, 0, 0, 1]);
  });

  it('puts the block centre (at its own height) in the middle of the screen', () => {
    const [x, y] = project([0, 0, mid], m, W, H);
    expect(x).toBeCloseTo(W / 2, 3);
    expect(y).toBeCloseTo(H / 2, 3);
  });

  it('shows north up and east right when looking north (yaw 0)', () => {
    const north = orthoViewMatrix(0, 45, 1, [0, 0], block, W / H);
    const [, yN] = project([0, 500, mid], north, W, H);
    const [xE] = project([500, 0, mid], north, W, H);
    expect(yN).toBeLessThan(H / 2); // CSS y grows downward
    expect(xE).toBeGreaterThan(W / 2);
  });

  it('shows higher points above lower ones', () => {
    const [, yLow] = project([0, 0, block.zMin], m, W, H);
    const [, yHigh] = project([0, 0, block.zMax], m, W, H);
    expect(yHigh).toBeLessThan(yLow);
  });

  it('keeps all 8 block corners on screen at zoom 1 for any yaw, pitch and aspect', () => {
    const s = block.sideMeters / 2;
    for (const yaw of [0, 45, 90, 137]) {
      for (const pitch of [15, 45, 85]) {
        for (const [w, h] of [[400, 800], [1600, 800], [800, 800]]) {
          const mm = orthoViewMatrix(yaw, pitch, 1, [0, 0], block, w / h);
          for (const x of [-s, s]) for (const y of [-s, s]) for (const z of [block.zMin, block.zMax]) {
            const [px, py] = project([x, y, z], mm, w, h);
            expect(px).toBeGreaterThanOrEqual(0);
            expect(px).toBeLessThanOrEqual(w);
            expect(py).toBeGreaterThanOrEqual(0);
            expect(py).toBeLessThanOrEqual(h);
          }
        }
      }
    }
  });

  it('keeps every block corner inside the clip depth range', () => {
    const s = block.sideMeters / 2;
    for (const x of [-s, s]) for (const y of [-s, s]) for (const z of [block.zMin, block.zMax]) {
      const cz = m[2] * x + m[6] * y + m[10] * z + m[14];
      expect(Math.abs(cz)).toBeLessThan(1);
    }
  });

  it('zoom 2 doubles screen distances from the centre', () => {
    const m2 = orthoViewMatrix(DEFAULT_YAW, DEFAULT_PITCH, 2, [0, 0], block, W / H);
    const [x1] = project([300, 0, mid], m, W, H);
    const [x2] = project([300, 0, mid], m2, W, H);
    expect(x2 - W / 2).toBeCloseTo(2 * (x1 - W / 2), 4);
  });

  it('pan moves the target point to the screen centre', () => {
    const mp = orthoViewMatrix(DEFAULT_YAW, DEFAULT_PITCH, 2, [200, -100], block, W / H);
    const [x, y] = project([200, -100, mid], mp, W, H);
    expect(x).toBeCloseTo(W / 2, 3);
    expect(y).toBeCloseTo(H / 2, 3);
  });
});
