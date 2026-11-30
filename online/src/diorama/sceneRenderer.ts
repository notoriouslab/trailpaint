/**
 * 034 D2 — the 3D view's drawing, shared by the on-screen DioramaView and the
 * off-screen capturer (export image, postcard): GL programs, one frame, the
 * visible spots, and where tags and labels go.
 */
import type { EraMode, Project, Spot } from '../core/models/types';
import { eraOpacity, eraVisible } from '../map/eraFade';
import { hiddenSpotIdsOf } from '../core/utils/hiddenSpots';
import { toBlockUV } from './extent';
import { densifyRoute, scenePoint } from './dem';
import { orthoViewMatrix, project as projectPoint, type BlockFrame } from './camera';
import type { CameraState } from './cameraControl';
import { buildTerrainMesh, meshAux } from './mesh';
import { MASK_SIZE, type Scene, type SceneLabel } from './loadScene';
import { TerrainProgram } from './gl/terrainProgram';
import { RouteProgram, type RoutePath } from './gl/routeProgram';
import { TreeProgram } from './gl/treeProgram';
import { BuildingProgram } from './gl/buildingProgram';
import { MarkerProgram, type MarkerInstance } from './gl/markerProgram';
import type { SceneLight } from './gl/light';
import { lightUniforms, type LightId } from './lightPresets';
import { overlaps, type Rect } from './labels';

type Vec3 = [number, number, number];

/** CSS size (framing aspect, tag and label size) and the backing-store scale. */
export interface RenderTarget {
  cssW: number;
  cssH: number;
  dpr: number;
}

export interface ScenePin {
  index: number;
  spot: Spot;
  /** The ground point (camera follow). */
  p: Vec3;
  /** The pole's top, where the tag sits (032). */
  anchor: Vec3;
  opacity: number;
}

/** A spot tag as placed (035): top-left corner in CSS px, after any lift. */
export interface PlacedTag {
  index: number;
  x: number;
  y: number;
  /** Number only: crowded at its pole top (the selected spot never is), or in a grid (D8). */
  compact: boolean;
  /**
   * Length of the lead line this tag draws, CSS px: how far it (or, for a
   * grid's first member, the whole grid) was pushed up; 0 for no line.
   */
  lift: number;
  /** Top of the lead line: under the number on the pole's axis, or a grid's bottom centre. */
  leadX: number;
  leadY: number;
}

/** Top-left corner of a place or peak label, CSS px. */
export interface PlacedLabel {
  k: number;
  x: number;
  y: number;
  hide: boolean;
}

/** Height of a spot tag (number + icon) in CSS px; matches .diorama__tag (032). */
export const TAG_SIZE = 20;
const MIN_PIN_OPACITY = 0.6;
/** 035 D2: vertical space kept between stacked tags, CSS px. */
export const TAG_GAP = 2;
/** 035 D3: the most a tag is pushed up; beyond it (or off the top) it stays at its pole. */
export const MAX_TAG_LIFT = 140;
/** 035 D8: pole tops this close (CSS px) form one group; GRID_MIN or more are laid out as a grid. */
export const CLUSTER_PX = 14;
export const GRID_MIN = 3;
export const GRID_COLS = 3;

/** What the camera frames: the block from its base to the top of the tallest tree, roof or pole. */
export const blockFrame = (scene: Scene): BlockFrame => ({
  sideMeters: scene.extent.sideMeters,
  zMin: scene.baseZ,
  zMax: Math.max(scene.zTop + scene.treeHeight, scene.buildingTop, scene.markerTop),
});

/** Visible spots, same rules as the 2D markers (hidden routes, era). */
export function scenePins(scene: Scene, project: Project, year: number, eraMode: EraMode): ScenePin[] {
  const hidden = hiddenSpotIdsOf(project.routes);
  const out: ScenePin[] = [];
  project.spots.forEach((spot, index) => {
    if (hidden.has(spot.id) || !eraVisible(spot.era, year, eraMode)) return;
    const [u, v] = toBlockUV(spot.latlng, scene.extent);
    const p = scenePoint(scene.heights, scene.grid, scene.extent.sideMeters, scene.exag, u, v);
    const anchor: Vec3 = [p[0], p[1], p[2] + scene.markerHeight];
    // same era rule as 2D, but never fainter than MIN_PIN_OPACITY: the 3D view
    // has no time slider to bring a faded spot back (029 T10)
    out.push({ index, spot, p, anchor, opacity: Math.max(MIN_PIN_OPACITY, eraOpacity(spot.era, year)) });
  });
  return out;
}

/** One pole per visible spot, faded with its tag (032). */
export function markersOf(pins: ScenePin[], scene: Scene): MarkerInstance[] {
  return pins.map((pin) => ({ p: pin.p, size: scene.markerHeight, fade: 1 - pin.opacity }));
}

/** Both widths of a spot tag: with its icon, and number only. */
export interface TagSize {
  full: number;
  compact: number;
}

/** A box placed as one piece: a single tag, or a group's grid (035 D8). */
interface Unit {
  members: number[]; // pin positions in `pins`
  x: number;
  y: number;
  w: number;
  h: number;
  /** Pole top the lead line goes down to. */
  poleX: number;
  poleY: number;
  grid: boolean;
}

/** Pin positions grouped by pole tops within CLUSTER_PX of each other (single link). */
function poleGroups(tops: Array<[number, number]>): number[][] {
  const root = tops.map((_, k) => k);
  const find = (k: number): number => (root[k] === k ? k : (root[k] = find(root[k])));
  for (let a = 0; a < tops.length; a++) {
    for (let b = a + 1; b < tops.length; b++) {
      if (Math.hypot(tops[a][0] - tops[b][0], tops[a][1] - tops[b][1]) <= CLUSTER_PX) root[find(a)] = find(b);
    }
  }
  const groups = new Map<number, number[]>();
  tops.forEach((_, k) => {
    const r = find(k);
    groups.set(r, [...(groups.get(r) ?? []), k]);
  });
  return [...groups.values()];
}

/**
 * 035: spot tags always show. Spots whose pole tops nearly coincide (3 or
 * more) sit in a number-only grid on their poles (D8). Any other tag that
 * meets another at its pole top shrinks to its number (D1). Then, nearest
 * the viewer first and the selected spot's box before all, each box that
 * still meets one already placed is pushed straight up, at most
 * MAX_TAG_LIFT (D2, D3). 033 D4: peaks, then place names, give way to
 * anything already placed or falling off the view.
 */
export function placeOverlay(
  matrix: Float32Array,
  t: RenderTarget,
  pins: ScenePin[],
  tagSize: (index: number) => TagSize,
  labels: SceneLabel[],
  labelSize: (k: number) => { w: number; h: number },
  activeIndex: number | null,
): { tags: PlacedTag[]; labels: PlacedLabel[] } {
  const { cssW, cssH } = t;
  const tops = pins.map((pin) => projectPoint(pin.anchor, matrix, cssW, cssH));
  const sizes = pins.map((pin) => tagSize(pin.index));
  // the tag sits on its pole's top, its number centred over the pole
  const fullRect = (k: number): Rect => ({ x: tops[k][0] - TAG_SIZE / 2, y: tops[k][1] - TAG_SIZE, w: sizes[k].full, h: TAG_SIZE });

  const units: Unit[] = [];
  const cell = new Array<{ x: number; y: number }>(pins.length); // a grid member's offset in its unit
  const inGrid = new Array<boolean>(pins.length).fill(false);
  for (const group of poleGroups(tops)) {
    if (group.length < GRID_MIN) {
      for (const k of group) units.push({ members: [k], ...fullRect(k), poleX: tops[k][0], poleY: tops[k][1], grid: false });
      continue;
    }
    const members = [...group].sort((a, b) => pins[a].spot.num - pins[b].spot.num || pins[a].index - pins[b].index);
    const cw = Math.max(...members.map((k) => sizes[k].compact));
    const cols = Math.min(GRID_COLS, members.length);
    const rows = Math.ceil(members.length / cols);
    const w = cols * cw + (cols - 1) * TAG_GAP;
    const h = rows * TAG_SIZE + (rows - 1) * TAG_GAP;
    members.forEach((k, n) => {
      const row = Math.floor(n / cols);
      const inRow = Math.min(cols, members.length - row * cols);
      cell[k] = { x: ((cols - inRow) * (cw + TAG_GAP)) / 2 + (n % cols) * (cw + TAG_GAP), y: row * (TAG_SIZE + TAG_GAP) };
      inGrid[k] = true;
    });
    const poleX = members.reduce((a, k) => a + tops[k][0], 0) / members.length;
    const poleY = members.reduce((a, k) => a + tops[k][1], 0) / members.length;
    units.push({ members, x: poleX - w / 2, y: poleY - h, w, h, poleX, poleY, grid: true });
  }

  // D1: a lone tag that meets another at its pole top shows its number only
  const compact = pins.map(
    (pin, k) =>
      inGrid[k] || (pin.index !== activeIndex && pins.some((_, j) => j !== k && overlaps(fullRect(k), fullRect(j)))),
  );
  for (const u of units) if (!u.grid) u.w = compact[u.members[0]] ? sizes[u.members[0]].compact : sizes[u.members[0]].full;

  const hasActive = (u: Unit) => u.members.some((k) => pins[k].index === activeIndex);
  const order = [...units].sort((a, b) => Number(hasActive(b)) - Number(hasActive(a)) || b.y + b.h - (a.y + a.h));
  // gap only vertically: boxes side by side may touch, stacked ones keep TAG_GAP apart
  const meets = (a: Unit, y: number, b: Unit) =>
    a.x < b.x + b.w && b.x < a.x + a.w && y < b.y + b.h + TAG_GAP && b.y < y + a.h + TAG_GAP;
  const lifted = new Map<Unit, number>();
  const done: Unit[] = [];
  /** Lifts u clear of the placed units; false when the cap or the top edge stops it. */
  const lift = (u: Unit): boolean => {
    const home = u.y;
    let y = home;
    for (;;) {
      const hit = done.find((b) => meets(u, y, b));
      if (hit === undefined) break;
      y = hit.y - u.h - TAG_GAP;
      if (home - y > MAX_TAG_LIFT || y < 0) return false;
    }
    u.y = y;
    lifted.set(u, home - y);
    done.push(u);
    return true;
  };
  const finalUnits: Unit[] = [];
  for (const u of order) {
    if (lift(u)) {
      finalUnits.push(u);
      continue;
    }
    if (!u.grid) {
      lifted.set(u, 0);
      done.push(u);
      finalUnits.push(u);
      continue;
    }
    // a grid with no room falls back to its members stacked one by one
    for (const k of u.members) {
      const s: Unit = { members: [k], ...fullRect(k), w: sizes[k].compact, poleX: tops[k][0], poleY: tops[k][1], grid: false };
      if (!lift(s)) {
        lifted.set(s, 0);
        done.push(s);
      }
      finalUnits.push(s);
    }
  }

  const placedTag = new Array<PlacedTag>(pins.length);
  for (const u of finalUnits) {
    const up = lifted.get(u)!;
    u.members.forEach((k, n) => {
      const x = u.grid ? u.x + cell[k].x : u.x;
      const y = u.grid ? u.y + cell[k].y : u.y;
      // a single tag draws its own lead; a grid's first member draws the grid's, from its bottom centre
      const lead = n === 0;
      placedTag[k] = {
        index: pins[k].index,
        x,
        y,
        compact: compact[k],
        lift: lead ? up : 0,
        leadX: u.grid ? u.poleX : x + TAG_SIZE / 2,
        leadY: u.grid ? u.y + u.h : y + TAG_SIZE,
      };
    });
  }

  const taken: Rect[] = placedTag.map((tag, k) => ({
    x: tag.x,
    y: tag.y,
    w: compact[k] ? sizes[k].compact : sizes[k].full,
    h: TAG_SIZE,
  }));
  const placed = labels.map((label, k) => {
    const [x, y] = projectPoint(label.p, matrix, cssW, cssH);
    const { w, h } = labelSize(k);
    // anchored at its bottom centre
    const r: Rect = { x: x - w / 2, y: y - h, w, h };
    const hide = r.x < 0 || r.y < 0 || r.x + w > cssW || r.y + h > cssH || taken.some((o) => overlaps(o, r));
    if (!hide) taken.push(r);
    return { k, x: r.x, y: r.y, hide };
  });
  return { tags: placedTag, labels: placed };
}

export interface SceneRenderer {
  /** Draws one frame into the canvas's current backing store; sizes it first. */
  draw(cam: CameraState, light: LightId, markers: MarkerInstance[], t: RenderTarget): { matrix: Float32Array; pxPerMeter: number };
  /**
   * Releases the GPU objects but keeps the context: StrictMode re-runs the
   * view's effect on the same canvas, and loseContext() would leave it unusable.
   */
  dispose(): void;
}

export function createSceneRenderer(gl: WebGL2RenderingContext, scene: Scene, project: Project): SceneRenderer {
  const canvas = gl.canvas as HTMLCanvasElement;
  const side = scene.extent.sideMeters;
  const mesh = buildTerrainMesh(scene.heights, scene.grid, side, scene.exag, scene.baseZ);
  const terrain = new TerrainProgram(gl, mesh, meshAux(scene.grid), scene.mask, MASK_SIZE, scene.lines, scene.lineSize);
  const trees = new TreeProgram(gl, scene.treeOffsets, scene.treeHeight);
  const buildings = new BuildingProgram(gl, scene.buildings);
  const models = new MarkerProgram(gl);
  const paths: RoutePath[] = project.routes
    .filter((r) => !r.hidden && r.pts.length > 1)
    .map((r) => ({
      points: densifyRoute(r.pts.map((p) => toBlockUV(p, scene.extent)), scene.grid, side).map((q) => ({
        p: scenePoint(scene.heights, scene.grid, side, scene.exag, q.u, q.v, 2),
        dist: q.dist,
      })),
    }));
  const routes = new RouteProgram(gl, paths);
  const frame = blockFrame(scene);

  return {
    draw(cam, light, markers, t) {
      const w = Math.max(1, Math.round(t.cssW * t.dpr));
      const h = Math.max(1, Math.round(t.cssH * t.dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const m = orthoViewMatrix(cam.yaw, cam.pitch, cam.zoom, cam.pan, frame, t.cssW / t.cssH);
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      const sceneLight: SceneLight = { ...lightUniforms(light), zRange: [scene.zBottom, scene.zTop] };
      terrain.draw({ matrix: m, exag: scene.exag, contourMinor: scene.contour.minor, contourMajor: scene.contour.major, light: sceneLight });
      trees.draw(m, sceneLight);
      buildings.draw(m, sceneLight);
      models.draw(m, sceneLight, markers);
      // screen scale at the look-at point, for the dash pattern and panning
      const mid = (frame.zMin + frame.zMax) / 2;
      const yaw = (cam.yaw * Math.PI) / 180;
      const a = projectPoint([cam.pan[0], cam.pan[1], mid], m, t.cssW, t.cssH);
      const b = projectPoint([cam.pan[0] + Math.cos(yaw), cam.pan[1] - Math.sin(yaw), mid], m, t.cssW, t.cssH);
      const pxPerMeter = Math.hypot(b[0] - a[0], b[1] - a[1]);
      routes.draw({ matrix: m, viewport: [w, h], dpr: t.dpr, pxPerMeter: pxPerMeter * t.dpr });
      return { matrix: m, pxPerMeter };
    },
    dispose() {
      terrain.dispose();
      trees.dispose();
      buildings.dispose();
      models.dispose();
      routes.dispose();
    },
  };
}
