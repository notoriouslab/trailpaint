import { describe, it, expect } from 'vitest';
import type { Project, Spot } from '../core/models/types';
import type { Scene, SceneLabel } from './loadScene';
import { orthoViewMatrix, project as projectPoint } from './camera';
import { DEFAULT_CAMERA } from './cameraControl';
import {
  blockFrame,
  CLUSTER_PX,
  markersOf,
  MAX_TAG_LIFT,
  placeOverlay,
  scenePins,
  TAG_GAP,
  TAG_SIZE,
  type ScenePin,
} from './sceneRenderer';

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
  const size = () => ({ full: 40, compact: 20 });

  it('places the tag with its number over the pole top', () => {
    const { tags } = placeOverlay(m, target, pins, size, [], () => ({ w: 0, h: 0 }), null);
    expect(tags).toHaveLength(1);
    // block centre projects to the view centre
    expect(tags[0].x + TAG_SIZE / 2).toBeCloseTo(200, 0);
  });

  it('hides a label that overlaps a tag, an earlier label, or the view edge', () => {
    const onTag = label(pins[0].anchor);
    const free = label([300, -300, 0]);
    const onFree = label([300, -300, 0]);
    const off = label([5000, 0, 0]);
    const { labels } = placeOverlay(m, target, pins, size, [onTag, free, onFree, off], () => ({ w: 30, h: 12 }), null);
    expect(labels.map((l) => l.hide)).toEqual([true, false, true, true]);
  });
});

describe('placeOverlay tag layout (035)', () => {
  const target = { cssW: 400, cssH: 300, dpr: 1 };
  const m = orthoViewMatrix(DEFAULT_CAMERA.yaw, DEFAULT_CAMERA.pitch, 1, [0, 0], blockFrame(scene), 400 / 300);
  const [base] = scenePins(scene, project, NaN, 'fade');
  /** `n` pins on the same pole top, or moved by `d` scene metres. */
  const at = (k: number, d: [number, number] = [0, 0]): ScenePin => ({
    ...base,
    index: k,
    spot: { ...base.spot, id: String(k) },
    anchor: [base.anchor[0] + d[0], base.anchor[1] + d[1], base.anchor[2]],
  });
  const same = (n: number) => Array.from({ length: n }, (_, k) => at(k));
  const size = () => ({ full: 40, compact: 20 });
  const tagsOf = (pins: ScenePin[], active: number | null, t = target, mm = m) =>
    placeOverlay(mm, t, pins, size, [], () => ({ w: 0, h: 0 }), active).tags;
  const STEP = TAG_SIZE + TAG_GAP;

  it('keeps the selected spot whole at its pole and shrinks the other', () => {
    const [a, b] = tagsOf(same(2), 1);
    expect(b).toMatchObject({ compact: false, lift: 0 });
    expect(a).toMatchObject({ compact: true, lift: STEP });
  });

  it('leaves tags that do not meet alone', () => {
    const tags = tagsOf([at(0), at(1, [300, -300])], null);
    expect(tags.map((t) => [t.compact, t.lift])).toEqual([[false, 0], [false, 0]]);
  });

  /** A pin whose pole top lands `dx` CSS px right of and `dy` px above the base pin's (scene offset solved from the matrix). */
  const shift = (k: number, dx: number, dy: number, mm: Float32Array, tt: { cssW: number; cssH: number }): ScenePin => {
    const p0 = projectPoint(base.anchor, mm, tt.cssW, tt.cssH);
    const ex = projectPoint([base.anchor[0] + 1, base.anchor[1], base.anchor[2]], mm, tt.cssW, tt.cssH);
    const ey = projectPoint([base.anchor[0], base.anchor[1] + 1, base.anchor[2]], mm, tt.cssW, tt.cssH);
    const [ax, ay, bx, by] = [ex[0] - p0[0], ex[1] - p0[1], ey[0] - p0[0], ey[1] - p0[1]];
    const det = ax * by - ay * bx;
    // solve a·(ax, ay) + b·(bx, by) = (dx, −dy)
    const sa = (dx * by - -dy * bx) / det;
    const sb = (ax * -dy - ay * dx) / det;
    return at(k, [sa, sb]);
  };
  const above = (k: number, dy: number, mm: Float32Array, tt: { cssW: number; cssH: number }) => shift(k, 0, dy, mm, tt);
  const SPACE = CLUSTER_PX + 1; // pole tops just too far apart to group

  it('stacks tags whose poles are close but not grouped, each 22 px above the last', () => {
    const pins = Array.from({ length: 5 }, (_, k) => above(k, SPACE * k, m, target));
    const tags = tagsOf(pins, null);
    // each lands one step above the one before: y = first − 22k, so lift = (22 − SPACE)k
    expect(tags.map((t) => Math.round(t.y - tags[0].y))).toEqual([0, -STEP, -2 * STEP, -3 * STEP, -4 * STEP]);
    expect(tags.map((t) => Math.round(t.lift))).toEqual([0, 1, 2, 3, 4].map((k) => (STEP - SPACE) * k));
    expect(tags.every((t) => t.compact)).toBe(true);
  });

  it('leaves a tag at its pole when the stack would pass MAX_TAG_LIFT', () => {
    // a tall view, so the stack is stopped by the limit and not by the top edge
    const tall = { cssW: 400, cssH: 1400, dpr: 1 };
    const mm = orthoViewMatrix(DEFAULT_CAMERA.yaw, DEFAULT_CAMERA.pitch, 1, [0, 0], blockFrame(scene), 400 / 1400);
    const per = STEP - SPACE;
    const n = Math.floor(MAX_TAG_LIFT / per) + 2; // the last one would need more than the limit
    const pins = Array.from({ length: n }, (_, k) => above(k, SPACE * k, mm, tall));
    const lifts = tagsOf(pins, null, tall, mm).map((t) => Math.round(t.lift));
    expect(per * (n - 1)).toBeGreaterThan(MAX_TAG_LIFT);
    expect(lifts.slice(0, n - 1)).toEqual(Array.from({ length: n - 1 }, (_, k) => per * k));
    expect(lifts[n - 1]).toBe(0);
  });

  it('lays three or more spots on one pole top out as a number-only grid (D8)', () => {
    const tags = tagsOf(same(8), null);
    const home = tagsOf([at(0)], null)[0];
    const rows = [...new Set(tags.map((t) => Math.round(t.y)))].sort((p, q) => p - q);
    expect(rows).toHaveLength(3); // 3 + 3 + 2
    expect(tags.every((t) => t.compact)).toBe(true);
    // the grid stands on the pole top and no two cells meet
    expect(Math.max(...tags.map((t) => t.y)) + TAG_SIZE).toBeCloseTo(home.y + TAG_SIZE, 6);
    for (let i = 0; i < tags.length; i++) {
      for (let j = i + 1; j < tags.length; j++) {
        const [p, q] = [tags[i], tags[j]];
        expect(p.x < q.x + 20 && q.x < p.x + 20 && p.y < q.y + TAG_SIZE && q.y < p.y + TAG_SIZE).toBe(false);
      }
    }
    // not pushed: no lead line
    expect(tags.every((t) => t.lift === 0)).toBe(true);
  });

  it('keeps two spots on one pole top as a two-high stack, not a grid (D8)', () => {
    const [a, b] = tagsOf(same(2), null);
    expect(a.x).toBe(b.x);
    expect(Math.abs(a.y - b.y)).toBe(STEP);
  });

  it('pushes a blocked grid up whole, its first member drawing the lead to the poles (D8)', () => {
    const front = above(99, -SPACE, m, target); // just below the group: placed first, blocks the grid
    front.spot = { ...front.spot, num: 99 };
    const group = same(3);
    const tags = tagsOf([...group, front], null);
    const grid = tags.slice(0, 3);
    const pole = tagsOf([at(0)], null)[0];
    const lead = grid.find((t) => t.lift > 0)!;
    expect(grid.filter((t) => t.lift > 0)).toHaveLength(1);
    expect(lead.leadX).toBeCloseTo(pole.x + TAG_SIZE / 2, 6);
    expect(lead.leadY + lead.lift).toBeCloseTo(pole.y + TAG_SIZE, 6);
    expect(lead.leadY).toBeCloseTo(Math.max(...grid.map((t) => t.y)) + TAG_SIZE, 6);
  });

  it('falls back to stacking a grid that has no room to rise (D8)', () => {
    // a low view: the grid cannot go up, and a tag beside the poles meets the wide grid but not a lone tag
    const low = { cssW: 400, cssH: 60, dpr: 1 };
    const mm = orthoViewMatrix(DEFAULT_CAMERA.yaw, DEFAULT_CAMERA.pitch, 1, [0, 0], blockFrame(scene), 400 / 60);
    const side = shift(99, 30, -1, mm, low); // a hair lower than the poles: placed first
    side.spot = { ...side.spot, num: 99 };
    const tags = tagsOf([...same(3), side], null, low, mm);
    const b = tags[3];
    const meets = (t: (typeof tags)[number]) => t.x < b.x + 20 && b.x < t.x + 20 && t.y < b.y + TAG_SIZE && b.y < t.y + TAG_SIZE;
    expect(tags.slice(0, 3).some(meets)).toBe(false);
    expect(new Set(tags.slice(0, 3).map((t) => t.x)).size).toBe(1); // stacked on the pole, not spread in cells
  });

  it('keeps each spot in its grid cell whichever is selected (D8)', () => {
    const none = tagsOf(same(5), null).map((t) => [t.x, t.y]);
    expect(tagsOf(same(5), 3).map((t) => [t.x, t.y])).toEqual(none);
  });

  it('places the tag nearer the viewer (lower on screen) first', () => {
    const pins = [at(0), at(1, [0, 3])];
    const home = pins.map((p) => tagsOf([p], null)[0].y);
    const tags = tagsOf(pins, null);
    const front = home[0] > home[1] ? 0 : 1;
    expect(home[0]).not.toBe(home[1]);
    expect(tags[front].lift).toBe(0);
    expect(tags[1 - front].lift).toBeGreaterThan(0);
  });

  it('leaves a tag at its pole rather than push it off the top', () => {
    const low = { cssW: 400, cssH: 60, dpr: 1 };
    const mm = orthoViewMatrix(DEFAULT_CAMERA.yaw, DEFAULT_CAMERA.pitch, 1, [0, 0], blockFrame(scene), 400 / 60);
    const [a, b] = tagsOf(same(2), null, low, mm);
    expect(a.y).toBeGreaterThanOrEqual(0);
    expect(a.y).toBeLessThan(STEP);
    expect(b.lift).toBe(0);
  });

  it('puts the lead line under the number, from the tag down to the pole top', () => {
    const [, b] = tagsOf(same(2), null);
    expect(b.leadX).toBe(b.x + TAG_SIZE / 2);
    expect(b.leadY).toBe(b.y + TAG_SIZE);
    expect(b.leadY + b.lift).toBeCloseTo(tagsOf([at(0)], null)[0].y + TAG_SIZE, 6);
  });

  it('hides a place name where a tag was pushed up to', () => {
    // a label whose box sits just above the pole-top tag, where the second tag lands
    const [x, y] = projectPoint(base.anchor, m, target.cssW, target.cssH);
    const up = projectPoint([base.anchor[0], base.anchor[1], base.anchor[2] + 10], m, target.cssW, target.cssH);
    const pxPerM = (y - up[1]) / 10;
    const p: [number, number, number] = [base.anchor[0], base.anchor[1], base.anchor[2] + (TAG_SIZE + 4) / pxPerM];
    const lbl: SceneLabel = { text: 'x', style: 'place-m', p };
    const box = () => ({ w: 10, h: 2 });
    expect(x).toBeCloseTo(200, 0);
    expect(placeOverlay(m, target, same(1), size, [lbl], box, null).labels[0].hide).toBe(false);
    expect(placeOverlay(m, target, same(2), size, [lbl], box, null).labels[0].hide).toBe(true);
  });
});
