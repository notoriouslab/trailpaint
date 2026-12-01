/**
 * 038 D8/D9 — which spot photo stands for the story, and loading it as an
 * image. Photos are either a data: URL or a path on trailpaint.org (026
 * photo files); migrateProject drops anything else. Does not import
 * shareLink (shareLink imports this).
 */
import type { Project } from '../models/types';
import { hiddenSpotIdsOf } from './hiddenSpots';

/** The first photo of a spot that is not hidden with its route. */
export function firstSpotPhoto(project: Project): string | null {
  const hidden = hiddenSpotIdsOf(project.routes);
  return project.spots.find((s) => s.photo && !hidden.has(s.id))?.photo ?? null;
}

/** Load a spot photo for drawing on a canvas; null on failure or after `ms`. */
export function loadSpotPhoto(src: string, ms = 4000): Promise<HTMLImageElement | null> {
  const url = src.startsWith('/') ? `${location.origin}${src}` : src;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = url;
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), ms);
    img.decode().then(
      () => { clearTimeout(timer); resolve(img); },
      () => { clearTimeout(timer); resolve(null); },
    );
  });
}
