/**
 * 034 D3 — the 3D view as an export image: the scene drawn again on a canvas
 * outside the page, at the size and aspect the export needs, split into the
 * two layers every export takes (CapturedMap: ground, then tags and labels).
 * The layers stay canvases: the export only reads their size and draws them.
 * Loaded with import() only.
 */
import type { EraMode, Project } from '../core/models/types';
import { roundRectPath, type CapturedMap } from '../core/utils/exportRenderer';
import { getIcon } from '../core/icons';
import type { CameraState } from './cameraControl';
import type { Scene, SceneLabel } from './loadScene';
import type { LabelStyle } from './labels';
import { LIGHT_BACKDROP, type LightId } from './lightPresets';
import {
  createSceneRenderer,
  markersOf,
  placeOverlay,
  scenePins,
  TAG_SIZE,
  type PlacedLabel,
  type PlacedTag,
  type ScenePin,
} from './sceneRenderer';

export interface ShotParams {
  cam: CameraState;
  light: LightId;
  showLabels: boolean;
  /** NaN in the editor: every spot shows (map/eraFade). */
  year: number;
  eraMode: EraMode;
  activeIndex: number | null;
  /** 038 D8: false leaves the ground layer transparent around the block (the caller paints the paper). */
  backdrop?: false;
}

export interface Capturer {
  shot(p: ShotParams, cssW: number, cssH: number, dpr?: number): Promise<CapturedMap>;
  dispose(): void;
}

/** The look of .diorama__tag (diorama.css); captureStyle.test.ts keeps the two in step. */
export const TAG_STYLE = {
  font: 'bold 12px Georgia, serif',
  iconFont: '12px sans-serif',
  bg: '#fef9e7',
  ink: '#7c3a0e',
  activeBg: '#b45309',
  activeInk: '#fff',
  border: 1.5,
  numMin: 17,
  iconPad: [1, 5] as const,
  shadow: 'rgba(0, 0, 0, 0.18)',
  /** 035: .diorama__lead, the line from a pushed-up tag down to its pole. */
  lead: 'rgba(124, 58, 14, 0.8)',
  leadWidth: 1.5,
};

/** The look of .diorama__label (diorama.css); captureStyle.test.ts keeps the two in step. */
export const LABEL_STYLE = {
  family: "Georgia, 'Noto Serif TC', serif",
  ink: '#3f3024',
  halo: '#fef9e7',
  /** place-* labels: 0.9 opacity, 0.12em letter spacing. */
  placeAlpha: 0.9,
  placeSpacingEm: 0.12,
  fonts: {
    'place-l': { size: 15, bold: true, maxEm: 10 },
    'place-m': { size: 13, bold: false, maxEm: 10 },
    'place-s': { size: 11, bold: false, maxEm: 10 },
    peak: { size: 12, bold: true, maxEm: 18 },
  } satisfies Record<LabelStyle, { size: number; bold: boolean; maxEm: number }>,
};
const LINE_HEIGHT = 1.2;

/** Width of a spot tag: border, number ring (at least 17), icon with its padding (none without an icon, 035 D7). */
export function tagWidth(numW: number, iconW: number): number {
  const icon = iconW > 0 ? iconW + TAG_STYLE.iconPad[0] + TAG_STYLE.iconPad[1] : 0;
  return TAG_STYLE.border * 2 + Math.max(TAG_STYLE.numMin, numW) + icon;
}

/** `text` cut with "…" so it fits `maxW` (CSS text-overflow: ellipsis). */
export function fitText(measure: (s: string) => number, text: string, maxW: number): string {
  if (measure(text) <= maxW) return text;
  const chars = [...text];
  for (let n = chars.length - 1; n > 0; n--) {
    const s = chars.slice(0, n).join('') + '…';
    if (measure(s) <= maxW) return s;
  }
  return '';
}

function labelFont(style: LabelStyle): string {
  const f = LABEL_STYLE.fonts[style];
  return `${f.bold ? 'bold ' : ''}${f.size}px ${LABEL_STYLE.family}`;
}

/** Text of a label as drawn (cut to its max width) and its box. */
interface LabelBox {
  text: string;
  w: number;
  h: number;
}

/** A visible spot's tag, measured once. */
interface TagBox {
  pin: ScenePin;
  num: string;
  /** '' for the default 📍 (035 D7). */
  icon: string;
  numW: number;
  w: number;
  /** Number only (035 D1). */
  compactW: number;
}

function measureTags(o: CanvasRenderingContext2D, pins: ScenePin[]): Map<number, TagBox> {
  o.font = TAG_STYLE.font;
  const out = new Map<number, TagBox>();
  for (const pin of pins) {
    const num = String(pin.spot.num);
    const def = getIcon(pin.spot.iconId);
    const icon = def.id === 'pin' ? '' : def.emoji;
    const numW = o.measureText(num).width;
    const w = tagWidth(numW, icon ? o.measureText(icon).width : 0);
    out.set(pin.index, { pin, num, icon, numW, w, compactW: tagWidth(numW, 0) });
  }
  return out;
}

function measureLabels(o: CanvasRenderingContext2D, labels: SceneLabel[]): LabelBox[] {
  return labels.map((label) => {
    const f = LABEL_STYLE.fonts[label.style];
    o.save();
    o.font = labelFont(label.style);
    if (label.style !== 'peak') o.letterSpacing = `${LABEL_STYLE.placeSpacingEm}em`;
    const text = fitText((s) => o.measureText(s).width, label.text, f.maxEm * f.size);
    const box = { text, w: o.measureText(text).width, h: Math.round(f.size * LINE_HEIGHT) };
    o.restore();
    return box;
  });
}

/** Labels first: in the view .diorama__labels sits under .diorama__pins. */
function drawLabels(o: CanvasRenderingContext2D, placed: PlacedLabel[], labels: SceneLabel[], boxes: LabelBox[]) {
  for (const l of placed) {
    if (l.hide) continue;
    const style = labels[l.k].style;
    const box = boxes[l.k];
    o.save();
    o.font = labelFont(style);
    if (style !== 'peak') {
      o.globalAlpha = LABEL_STYLE.placeAlpha;
      o.letterSpacing = `${LABEL_STYLE.placeSpacingEm}em`;
    }
    const y = l.y + box.h / 2;
    // paper halo in place of the CSS text-shadow outline
    o.lineJoin = 'round';
    o.strokeStyle = LABEL_STYLE.halo;
    o.lineWidth = 3;
    o.shadowColor = LABEL_STYLE.halo;
    o.shadowBlur = 5;
    o.strokeText(box.text, l.x, y);
    o.shadowBlur = 0;
    o.fillStyle = LABEL_STYLE.ink;
    o.fillText(box.text, l.x, y);
    o.restore();
  }
}

function drawTags(o: CanvasRenderingContext2D, placed: PlacedTag[], tags: Map<number, TagBox>, activeIndex: number | null) {
  const { border, numMin, iconPad } = TAG_STYLE;
  // lead lines first, all of them, so none crosses a tag (the view's .diorama__leads layer)
  for (const at of placed) {
    if (at.lift <= 0) continue;
    o.save();
    o.globalAlpha = tags.get(at.index)!.pin.opacity;
    o.strokeStyle = TAG_STYLE.lead;
    o.lineWidth = TAG_STYLE.leadWidth;
    o.beginPath();
    o.moveTo(at.leadX, at.leadY);
    o.lineTo(at.leadX, at.leadY + at.lift);
    o.stroke();
    o.restore();
  }
  for (const at of placed) {
    const tag = tags.get(at.index)!;
    const active = activeIndex === at.index;
    const w = at.compact ? tag.compactW : tag.w;
    o.save();
    o.font = TAG_STYLE.font;
    o.globalAlpha = tag.pin.opacity;
    o.shadowColor = TAG_STYLE.shadow;
    o.shadowBlur = 4;
    o.shadowOffsetY = 1;
    o.beginPath();
    roundRectPath(o, at.x, at.y, w, TAG_SIZE, TAG_SIZE / 2);
    o.fillStyle = active ? TAG_STYLE.activeBg : TAG_STYLE.bg;
    o.fill();
    o.shadowColor = 'transparent';
    o.lineWidth = border;
    o.strokeStyle = TAG_STYLE.ink;
    o.beginPath();
    roundRectPath(o, at.x + border / 2, at.y + border / 2, w - border, TAG_SIZE - border, (TAG_SIZE - border) / 2);
    o.stroke();
    const numBox = Math.max(numMin, tag.numW);
    const mid = at.y + TAG_SIZE / 2 + 0.5;
    o.textBaseline = 'middle';
    o.fillStyle = active ? TAG_STYLE.activeInk : TAG_STYLE.ink;
    o.textAlign = 'center';
    o.fillText(tag.num, at.x + border + numBox / 2, mid);
    if (tag.icon && !at.compact) {
      o.textAlign = 'left';
      o.font = TAG_STYLE.iconFont;
      o.fillText(tag.icon, at.x + border + numBox + iconPad[0], mid);
    }
    o.restore();
  }
}

/** CSS "ellipse at 50% 40%" farthest-corner, drawn as a circle squashed to the frame. */
export function drawBackdrop(g: CanvasRenderingContext2D, w: number, h: number, light: LightId) {
  const [inner, outer] = LIGHT_BACKDROP[light];
  const cx = w / 2, cy = h * 0.4;
  const r = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));
  g.save();
  g.translate(cx, cy);
  g.scale(1, h / w);
  const grad = g.createRadialGradient(0, 0, 0, 0, 0, r);
  grad.addColorStop(0, inner);
  grad.addColorStop(1, outer);
  g.fillStyle = grad;
  g.fillRect(-cx, -cy * (w / h), w, h * (w / h));
  g.restore();
}

function canvasOf(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function loseContext(gl: WebGL2RenderingContext) {
  gl.getExtension('WEBGL_lose_context')?.loseContext();
}

export function createCapturer(scene: Scene, project: Project): Capturer {
  const glCanvas = document.createElement('canvas');
  const gl = glCanvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true });
  if (!gl) throw new Error('diorama capture: WebGL2 context unavailable');
  let renderer: ReturnType<typeof createSceneRenderer>;
  try {
    renderer = createSceneRenderer(gl, scene, project);
  } catch (err) {
    loseContext(gl);
    throw err;
  }
  const maxDim = Math.min(...(gl.getParameter(gl.MAX_VIEWPORT_DIMS) as Int32Array));

  return {
    async shot(p, cssW, cssH, dprWanted = 2) {
      const dpr = Math.min(dprWanted, maxDim / Math.max(cssW, cssH));
      const target = { cssW, cssH, dpr };
      const pins = scenePins(scene, project, p.year, p.eraMode);
      const { matrix } = renderer.draw(p.cam, p.light, markersOf(pins, scene), target);
      const w = glCanvas.width;
      const h = glCanvas.height;

      // ground: the paper backdrop, then the GL frame (the layer filters act on)
      const [ground, g] = canvasOf(w, h);
      if (p.backdrop !== false) drawBackdrop(g, w, h, p.light);
      g.drawImage(glCanvas, 0, 0);

      // overlay: tags and labels on a transparent layer, sized in CSS px × dpr
      const [over, o] = canvasOf(w, h);
      o.scale(dpr, dpr);
      const tags = measureTags(o, pins);
      const labels = p.showLabels ? scene.labels : [];
      const boxes = measureLabels(o, labels);
      const placed = placeOverlay(
        matrix,
        target,
        pins,
        (i) => ({ full: tags.get(i)!.w, compact: tags.get(i)!.compactW }),
        labels,
        (k) => boxes[k],
        p.activeIndex,
      );
      drawLabels(o, placed.labels, labels, boxes);
      drawTags(o, placed.tags, tags, p.activeIndex);

      return { tilesImg: ground, overlaysImg: over };
    },
    dispose() {
      renderer.dispose();
      loseContext(gl);
    },
  };
}
