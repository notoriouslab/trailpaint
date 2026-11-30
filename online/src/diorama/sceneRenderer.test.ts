import { describe, it, expect } from 'vitest';
import type { Project, Spot } from '../core/models/types';
import type { Scene, SceneLabel } from './loadScene';
import { orthoViewMatrix } from './camera';
import { DEFAULT_CAMERA } from './cameraControl';
import { blockFrame, markersOf, placeOverlay, scenePins, TAG_SIZE, type ScenePin } from './sceneRenderer';

// a flat 1 km block around (25, 121)
const GRID = 9;
const scene = {
  extent: { center: [25, 121], sideMeters: 1000 },
  grid: GRID,
  heights: new Float32Array(GRID * GRID),
  exag: 1,
  baseZ: -50,
  zTop: 0,
  zBottom: 0,
  treeHeight: 10,
  buildingTop: -Infinity,
  markerHeight: 40,
  markerTop: 40,
  labels: [],
} as unknown as Scene;

const spot = (id: string, latlng: [number, number], era?: Spot['era']): Spot => ({
  id,
  latlng,
  num: 1,
  title: id,
  desc: '',
  photo: null,
  iconId: 'pin',
  cardOffset: { x: 0, y: 0 },
  era,
});

const project = {
  spots: [
    spot('a', [25, 121]),
    spot('b', [25.001, 121.001], { start: 1900, end: 1950 }),
    spot('c', [24.999, 120.999]),
  ],
  routes: [{ id: 'r', pts: [], hidden: true, spotIds: ['c'] }],
} as unknown as Project;

describe('scenePins (034 D2)', () => {
  it('drops spots on hidden routes and, in cumulative mode, spots outside their era', () => {
    expect(scenePins(scene, project, 2000, 'cumulative').map((p) => p.spot.id)).toEqual(['a']);
    expect(scenePins(scene, project, 1920, 'cumulative').map((p) => p.spot.id)).toEqual(['a', 'b']);
  });

  it('keeps every spot at full opacity when there is no year (editor)', () => {
    const pins = scenePins(scene, project, NaN, 'fade');
    expect(pins.map((p) => p.spot.id)).toEqual(['a', 'b']);
    expect(pins.every((p) => p.opacity === 1)).toBe(true);
  });

  it('puts the tag anchor a pole height above the ground point', () => {
    const [a] = scenePins(scene, project, NaN, 'fade');
    expect(a.p[0]).toBeCloseTo(0, 6);
    expect(a.anchor[2] - a.p[2]).toBe(40);
  });
});

describe('markersOf (034 D2)', () => {
  it('gives one pole per pin, faded by its opacity', () => {
    const pins = scenePins(scene, project, NaN, 'fade');
    const half = [{ ...pins[0], opacity: 0.6 }];
    expect(markersOf(half, scene)).toEqual([{ p: pins[0].p, size: 40, fade: expect.closeTo(0.4, 6) }]);
  });
});

describe('placeOverlay (034 D2, 033 D4 rules)', () => {
  const target = { cssW: 400, cssH: 300, dpr: 1 };
  const m = orthoViewMatrix(DEFAULT_CAMERA.yaw, DEFAULT_CAMERA.pitch, 1, [0, 0], blockFrame(scene), 400 / 300);
  const pins = scenePins(scene, project, NaN, 'fade').slice(0, 1) as ScenePin[];
  const label = (p: [number, number, number]): SceneLabel => ({ text: 'x', style: 'place-m', p });

  it('places the tag with its number over the pole top', () => {
    const { tags } = placeOverlay(m, target, pins, () => 40, [], () => ({ w: 0, h: 0 }));
    expect(tags).toHaveLength(1);
    // block centre projects to the view centre
    expect(tags[0].x + TAG_SIZE / 2).toBeCloseTo(200, 0);
  });

  it('hides a label that overlaps a tag, an earlier label, or the view edge', () => {
    const onTag = label(pins[0].anchor);
    const free = label([300, -300, 0]);
    const onFree = label([300, -300, 0]);
    const off = label([5000, 0, 0]);
    const { labels } = placeOverlay(m, target, pins, () => 40, [onTag, free, onFree, off], () => ({ w: 30, h: 12 }));
    expect(labels.map((l) => l.hide)).toEqual([true, false, true, true]);
  });
});
