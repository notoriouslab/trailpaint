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

/** Top-left corner of a spot tag, CSS px. */
export interface PlacedTag {
  index: number;
  x: number;
  y: number;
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

/**
 * 033 D4: spot tags always show; peaks, then place names, give way to
 * anything already placed or falling off the view.
 */
export function placeOverlay(
  matrix: Float32Array,
  t: RenderTarget,
  pins: ScenePin[],
  tagWidth: (index: number) => number,
  labels: SceneLabel[],
  labelSize: (k: number) => { w: number; h: number },
): { tags: PlacedTag[]; labels: PlacedLabel[] } {
  const { cssW, cssH } = t;
  const taken: Rect[] = [];
  const tags = pins.map((pin) => {
    const [x, y] = projectPoint(pin.anchor, matrix, cssW, cssH);
    // the tag sits on its pole's top, its number centred over the pole
    const tag = { index: pin.index, x: x - TAG_SIZE / 2, y: y - TAG_SIZE };
    taken.push({ x: tag.x, y: tag.y, w: tagWidth(pin.index), h: TAG_SIZE });
    return tag;
  });
  const placed = labels.map((label, k) => {
    const [x, y] = projectPoint(label.p, matrix, cssW, cssH);
    const { w, h } = labelSize(k);
    // anchored at its bottom centre
    const r: Rect = { x: x - w / 2, y: y - h, w, h };
    const hide = r.x < 0 || r.y < 0 || r.x + w > cssW || r.y + h > cssH || taken.some((o) => overlaps(o, r));
    if (!hide) taken.push(r);
    return { k, x: r.x, y: r.y, hide };
  });
  return { tags, labels: placed };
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
