/// <reference lib="webworker" />
/**
 * 029 D2 — relief tiles off the main thread.
 * in:  { id, z, x, y, ink } | { cancel: id }
 * out: { id, kind: 'bitmap', bitmap } | { id, kind: 'empty' } | { id, kind: 'error' }
 */
import { DemCache } from '../../core/terrain/demCache';
import { TILE_SIZE, terrariumSource } from '../../core/terrain/elevationSource';
import { computeReliefTile, makeFetchPixels } from './computeTile';

declare const self: DedicatedWorkerGlobalScope;

let ctx: OffscreenCanvasRenderingContext2D | null = null;
const getContext = () => {
  if (!ctx) ctx = new OffscreenCanvas(TILE_SIZE, TILE_SIZE).getContext('2d', { willReadFrequently: true })!;
  return ctx;
};
const cache = new DemCache(terrariumSource, makeFetchPixels(getContext));
const cancelled = new Set<number>();

self.onmessage = async (e: MessageEvent) => {
  const msg = e.data;
  if (typeof msg.cancel === 'number') {
    cancelled.add(msg.cancel);
    return;
  }
  const { id, z, x, y, ink } = msg as { id: number; z: number; x: number; y: number; ink: string };
  if (cancelled.delete(id)) return;
  try {
    const res = await computeReliefTile(cache, z, x, y, ink);
    if (cancelled.delete(id)) return;
    if (res.kind === 'pixels') {
      const bitmap = await createImageBitmap(new ImageData(res.px as Uint8ClampedArray<ArrayBuffer>, TILE_SIZE, TILE_SIZE));
      self.postMessage({ id, kind: 'bitmap', bitmap }, [bitmap]);
    } else {
      self.postMessage({ id, kind: res.kind });
    }
  } catch {
    self.postMessage({ id, kind: 'error' });
  }
};
