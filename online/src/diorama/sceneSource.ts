/**
 * 034 D2 — load a diorama scene with the app's tile sources: one set of
 * options for the on-screen view and the export capturer. Kept apart from
 * sceneRenderer so that module stays free of app globals (i18n, keys).
 */
import type { Project } from '../core/models/types';
import { PROTOMAPS_KEY, PROTOMAPS_LANG } from '../map/basemaps';
import { makeFetchPixels } from '../map/terrain/computeTile';
import { TILE_SIZE } from '../core/terrain/elevationSource';
import { loadScene, type Scene } from './loadScene';

/** Load the scene with the app's tile sources (one set of options for the view and export). */
export function loadDioramaScene(
  project: Project,
  onProgress?: (done: number, total: number) => void,
): Promise<Scene | null> {
  const ctx = document.createElement('canvas');
  ctx.width = TILE_SIZE;
  ctx.height = TILE_SIZE;
  const c2d = ctx.getContext('2d', { willReadFrequently: true })!;
  return loadScene(project, {
    viewportWidth: window.innerWidth, // 029 D7: the device's width decides the phone budget
    protomapsKey: PROTOMAPS_KEY,
    lang: PROTOMAPS_LANG,
    fetchDemPixels: makeFetchPixels(() => c2d),
    fetchBuffer: async (url) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`land ${res.status}`);
      return res.arrayBuffer();
    },
    onProgress,
  });
}
