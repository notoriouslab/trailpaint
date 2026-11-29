import { describe, it, expect } from 'vitest';
import { orthoViewMatrix, project } from './camera';
import { DEFAULT_CAMERA, type CameraState } from './cameraControl';
import { easeInOutCubic, easeOutCubic, followTarget, introStart, INTRO_YAW_DELTA, tweenCamera } from './cameraTween';

describe('easing', () => {
  it('starts at 0 and ends at 1', () => {
    for (const f of [easeInOutCubic, easeOutCubic]) {
      expect(f(0)).toBe(0);
      expect(f(1)).toBe(1);
    }
  });

  it('is symmetric in-out and front-loaded out', () => {
    expect(easeInOutCubic(0.5)).toBe(0.5);
    expect(easeOutCubic(0.5)).toBe(0.875);
  });
});

describe('tweenCamera', () => {
  const a: CameraState = { yaw: 10, pitch: 30, zoom: 1, pan: [0, 0] };
  const b: CameraState = { yaw: 10, pitch: 50, zoom: 3, pan: [100, -40] };

  it('equals the start at 0 and the end at 1, and clamps past 1', () => {
    expect(tweenCamera(a, b, 0)).toEqual(a);
    expect(tweenCamera(a, b, 1)).toEqual(b);
    expect(tweenCamera(a, b, 1.5)).toEqual(b);
  });

  it('turns the intro by the given yaw delta through north', () => {
    const start = introStart();
    expect(start.yaw).toBe(345);
    expect(tweenCamera(start, DEFAULT_CAMERA, 1, INTRO_YAW_DELTA).yaw).toBe(45);
    expect(tweenCamera(start, DEFAULT_CAMERA, 0.5, INTRO_YAW_DELTA).yaw).toBe(15);
  });
});

describe('followTarget', () => {
  it('zooms to at least 2 and keeps a closer zoom', () => {
    expect(followTarget(DEFAULT_CAMERA, [0, 0, 0], 1000, 0).zoom).toBe(2);
    expect(followTarget({ ...DEFAULT_CAMERA, zoom: 3 }, [0, 0, 0], 1000, 0).zoom).toBe(3);
  });

  it('keeps the view inside the block', () => {
    // at zoom 2 the target may move side / 2 × (1 − 1/2) = 250 m
    expect(followTarget(DEFAULT_CAMERA, [490, 0, 0], 1000, 0).pan[0]).toBe(250);
    expect(followTarget(DEFAULT_CAMERA, [100, -50, 0], 1000, 0).pan).toEqual([100, -50]);
  });

  it('puts a point above or below the look-at height on the screen centre', () => {
    const frame = { sideMeters: 10000, zMin: -800, zMax: 1200 };
    const mid = (frame.zMin + frame.zMax) / 2;
    for (const cam of [DEFAULT_CAMERA, { ...DEFAULT_CAMERA, yaw: 200, pitch: 60 }]) {
      for (const p of [[300, -200, 1100], [-500, 400, -700]] as Array<[number, number, number]>) {
        const t = followTarget(cam, p, frame.sideMeters, mid);
        const m = orthoViewMatrix(t.yaw, t.pitch, t.zoom, t.pan, frame, 1.5);
        const [x, y] = project(p, m, 900, 600);
        expect(x).toBeCloseTo(450, 3);
        expect(y).toBeCloseTo(300, 3);
      }
    }
  });
});
