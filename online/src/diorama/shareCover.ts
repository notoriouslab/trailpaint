/**
 * 038 D2/D8 — the 3D view as the share link's preview image (1200×630).
 * The block is shot at 320×315 drawn at 2x (tags stay readable once Facebook
 * shrinks the card) and set in the middle; the side space carries the story
 * name and a few numbers on the left, the first spot photo on the right, and
 * the brand at the bottom right. Loaded with import() only, through exportShot.
 */
import type { Project } from '../core/models/types';
import { t } from '../i18n';
import { elevationStats, formatDistance, polylineDistance } from '../core/utils/geo';
import { hiddenSpotIdsOf } from '../core/utils/hiddenSpots';
import { firstSpotPhoto, loadSpotPhoto } from '../core/utils/spotPhoto';
import type { CapturedMap } from '../core/utils/exportRenderer';
import { loadDioramaScene } from './sceneSource';
import { createCapturer, drawBackdrop, fitText } from './capture';
import { DEFAULT_CAMERA } from './cameraControl';

/** D8 layout, in canvas pixels. */
export const LAYOUT = {
  w: 1200,
  h: 630,
  shot: { cssW: 320, cssH: 315, dpr: 2 },
  blockX: { photo: 270, noPhoto: 375 },
  left: { x: 48, w: 202 },
  title: { font: "bold 40px Georgia, 'Noto Serif TC', serif", top: 130, lineH: 52, maxLines: 3 },
  rule: { gap: 26, w: 56, h: 3 },
  facts: { font: "26px Georgia, 'Noto Serif TC', serif", gap: 48, lineH: 42 },
  photo: { size: 200, border: 10, bottom: 36, cx: 1045, cy: 250, angle: 0.04 },
  brand: { text: 'TrailPaint 路小繪', font: 'bold 22px Georgia, serif', right: 1160, base: 596 },
  ink: '#5b3a1e',
  soft: '#8a6a4a',
} as const;

/** Era end at or past this means "still there" (siteStops.ts). */
const ERA_NOW = 3000;

export type CoverFact =
  | { kind: 'spots'; n: number }
  | { kind: 'era'; from: number; to: number | 'now' }
  | { kind: 'distance'; km: number }
  | { kind: 'ascent'; m: number };

/** D8: the numbers for the left column, in order, at most three. */
export function coverFacts(project: Project): CoverFact[] {
  const hidden = hiddenSpotIdsOf(project.routes);
  const spots = project.spots.filter((s) => !hidden.has(s.id));
  const facts: CoverFact[] = [{ kind: 'spots', n: spots.length }];

  const eras = spots.flatMap((s) => (s.era ? [s.era] : []));
  if (eras.length) {
    const from = Math.min(...eras.map((e) => e.start));
    const end = Math.max(...eras.map((e) => e.end));
    facts.push({ kind: 'era', from, to: end >= ERA_NOW ? 'now' : end });
  }

  let km = 0;
  let ascent = 0;
  let hasEle = false;
  for (const r of project.routes) {
    if (r.hidden) continue;
    km += polylineDistance(r.pts);
    if (r.elevations) {
      hasEle = true;
      ascent += elevationStats(r.elevations).ascent;
    }
  }
  if (km > 0) facts.push({ kind: 'distance', km });
  if (hasEle) facts.push({ kind: 'ascent', m: ascent });
  return facts.slice(0, 3);
}

const year = (y: number) => (y < 0 ? `BC ${-y}` : String(y));

export function coverFactText(f: CoverFact): string {
  switch (f.kind) {
    case 'spots':
      return `📍 ${t('share.cover.spots').replace('{n}', String(f.n))}`;
    case 'era':
      if (f.to === 'now') return `🕰 ${t('share.cover.since').replace('{y}', year(f.from))}`;
      return `🕰 ${f.from === f.to ? year(f.from) : `${year(f.from)} – ${year(f.to)}`}`;
    case 'distance':
      return `📏 ${formatDistance(f.km)}`;
    case 'ascent':
      return `↗ ${t('share.cover.ascent').replace('{m}', String(f.m))}`;
  }
}

/** Break the name into lines of at most `maxW`, character by character; the last allowed line ends in an ellipsis when cut. */
function titleLines(g: CanvasRenderingContext2D, name: string, maxW: number, maxLines: number): string[] {
  const lines: string[] = [];
  let line = '';
  const chars = [...name.trim()];
  for (let i = 0; i < chars.length; i++) {
    const next = line + chars[i];
    if (line && g.measureText(next).width > maxW) {
      if (lines.length === maxLines - 1) {
        lines.push(fitText((s) => g.measureText(s).width, chars.slice(i - [...line].length).join(''), maxW));
        return lines;
      }
      lines.push(line);
      line = chars[i];
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Lay the cover out on a fresh canvas (a tainted canvas cannot be cleaned, so a retry needs a new one). */
function compose(shot: CapturedMap, project: Project, photo: HTMLImageElement | null): HTMLCanvasElement {
  const L = LAYOUT;
  const out = document.createElement('canvas');
  out.width = L.w;
  out.height = L.h;
  const g = out.getContext('2d')!;
  drawBackdrop(g, L.w, L.h, 'day');
  const bx = photo ? L.blockX.photo : L.blockX.noPhoto;
  g.drawImage(shot.tilesImg, bx, 0);
  g.drawImage(shot.overlaysImg, bx, 0);

  // left column: name, rule, numbers
  g.fillStyle = L.ink;
  g.textBaseline = 'alphabetic';
  g.font = L.title.font;
  let y: number = L.title.top;
  const lines = titleLines(g, project.name ?? '', L.left.w, L.title.maxLines);
  for (const line of lines) {
    g.fillText(line, L.left.x, y);
    y += L.title.lineH;
  }
  if (lines.length) {
    y += L.rule.gap - L.title.lineH; // the rule sits `gap` below the last baseline
    g.fillStyle = L.soft;
    g.fillRect(L.left.x, y, L.rule.w, L.rule.h);
    y += L.facts.gap;
  } else {
    y = L.title.top;
  }
  g.fillStyle = L.ink;
  g.font = L.facts.font;
  for (const f of coverFacts(project)) {
    g.fillText(fitText((s) => g.measureText(s).width, coverFactText(f), L.left.w), L.left.x, y);
    y += L.facts.lineH;
  }

  // right: the photo as a print
  if (photo) {
    const P = L.photo;
    g.save();
    g.translate(P.cx, P.cy);
    g.rotate(P.angle);
    g.shadowColor = 'rgba(0, 0, 0, 0.25)';
    g.shadowBlur = 14;
    g.fillStyle = '#fff';
    const half = P.size / 2;
    g.fillRect(-half - P.border, -half - P.border, P.size + P.border * 2, P.size + P.border + P.bottom);
    g.shadowBlur = 0;
    g.beginPath();
    g.rect(-half, -half, P.size, P.size);
    g.clip();
    const s = Math.max(P.size / photo.naturalWidth, P.size / photo.naturalHeight);
    const w = photo.naturalWidth * s;
    const h = photo.naturalHeight * s;
    g.drawImage(photo, -w / 2, -h / 2, w, h);
    g.restore();
  }

  g.fillStyle = L.soft;
  g.font = L.brand.font;
  g.textAlign = 'right';
  g.fillText(L.brand.text, L.brand.right, L.brand.base);

  if (photo) {
    try {
      g.getImageData(0, 0, 1, 1);
    } catch {
      return compose(shot, project, null); // the photo tainted the canvas
    }
  }
  return out;
}

export async function shootShareCover(project: Project): Promise<HTMLCanvasElement> {
  const src = firstSpotPhoto(project);
  const photoP = src ? loadSpotPhoto(src) : Promise.resolve(null);
  const scene = await loadDioramaScene(project);
  if (!scene) throw new Error('diorama scene unavailable');
  const capturer = createCapturer(scene, project);
  try {
    const S = LAYOUT.shot;
    const [shot, photo] = await Promise.all([
      capturer.shot(
        { cam: DEFAULT_CAMERA, light: 'day', showLabels: true, year: NaN, eraMode: 'fade', activeIndex: null, backdrop: false },
        S.cssW,
        S.cssH,
        S.dpr,
      ),
      photoP,
    ]);
    return compose(shot, project, photo);
  } finally {
    capturer.dispose();
  }
}
