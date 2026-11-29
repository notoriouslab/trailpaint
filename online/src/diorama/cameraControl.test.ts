import { describe, it, expect } from 'vitest';
import { DEFAULT_CAMERA, panBy, rotate, zoomBy } from './cameraControl';
import { orthoViewMatrix, project } from './camera';

const SIDE = 1000;

describe('rotate (D11)', () => {
  it('turns without limit and wraps to 0..360', () => {
    const s = rotate(DEFAULT_CAMERA, 200, 0); // −120°
    expect(s.yaw).toBeCloseTo(285);
    expect(rotate(s, -1800, 0).yaw).toBeCloseTo((285 + 1080) % 360);
  });
  it('clamps pitch to 15–85°', () => {
    expect(rotate(DEFAULT_CAMERA, 0, 1000).pitch).toBe(85);
    expect(rotate(DEFAULT_CAMERA, 0, -1000).pitch).toBe(15);
  });
});

describe('zoomBy', () => {
  it('clamps to 1–4× and recentres at 1×', () => {
    const z2 = { ...zoomBy(DEFAULT_CAMERA, 2, SIDE), pan: [200, 0] as [number, number] };
    expect(zoomBy(z2, 100, SIDE).zoom).toBe(4);
    expect(zoomBy(z2, 0.1, SIDE)).toMatchObject({ zoom: 1, pan: [0, 0] });
  });
});

describe('panBy', () => {
  it('does nothing at zoom 1', () => {
    expect(panBy(DEFAULT_CAMERA, 50, 50, 1, SIDE)).toEqual(DEFAULT_CAMERA);
  });

  it('moves the ground with the pointer', () => {
    const W = 800, H = 600;
    const s = zoomBy(DEFAULT_CAMERA, 2, SIDE);
    const frame = { sideMeters: SIDE, zMin: 0, zMax: 0 };
    const m0 = orthoViewMatrix(s.yaw, s.pitch, s.zoom, s.pan, frame, W / H);
    const ground: [number, number, number] = [50, 30, 0];
    const before = project(ground, m0, W, H);
    const right = project([s.pan[0] + Math.cos((s.yaw * Math.PI) / 180), s.pan[1] - Math.sin((s.yaw * Math.PI) / 180), 0], m0, W, H);
    const centre = project([s.pan[0], s.pan[1], 0], m0, W, H);
    const ppm = Math.hypot(right[0] - centre[0], right[1] - centre[1]);
    const moved = panBy(s, 40, 25, ppm, SIDE);
    const m1 = orthoViewMatrix(moved.yaw, moved.pitch, moved.zoom, moved.pan, frame, W / H);
    const after = project(ground, m1, W, H);
    expect(after[0] - before[0]).toBeCloseTo(40, 3);
    expect(after[1] - before[1]).toBeCloseTo(25, 3);
  });

  it('keeps the view on the block', () => {
    const s = zoomBy(DEFAULT_CAMERA, 2, SIDE);
    const far = panBy(s, -1e6, 0, 1, SIDE);
    const lim = (SIDE / 2) * (1 - 1 / 2);
    expect(Math.abs(far.pan[0])).toBeLessThanOrEqual(lim + 1e-9);
    expect(Math.abs(far.pan[1])).toBeLessThanOrEqual(lim + 1e-9);
  });
});
