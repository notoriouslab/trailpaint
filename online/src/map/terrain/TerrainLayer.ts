/**
 * 029 D2 — hand-drawn relief as a Leaflet GridLayer.
 *
 * Tiles are canvases in the tile pane (so the export picks them up, D5).
 * Computation runs in a module worker; without OffscreenCanvas (older Safari)
 * the same functions run on the main thread. After TILE_ERROR_THRESHOLD
 * distinct DEM failures the layer removes itself for the rest of the page.
 */
import L from 'leaflet';
import { DemCache } from '../../core/terrain/demCache';
import { TILE_SIZE, terrariumSource } from '../../core/terrain/elevationSource';
import { isOverlayThresholdReached } from '../tileErrorThreshold';
import { computeReliefTile, makeFetchPixels } from './computeTile';
import { demTileFor } from './tileMath';

type Done = (err: Error | undefined, tile: HTMLElement) => void;
type Reply = { id: number; kind: 'bitmap'; bitmap: ImageBitmap } | { id: number; kind: 'empty' | 'error' };

let failedForSession = false;
/** True once the layer gave up after repeated DEM failures (until reload). */
export function terrainFailed(): boolean {
  return failedForSession;
}

/* ── shared compute backend ── */

const useWorker = typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined';
let worker: Worker | null = null;
let mainCache: DemCache | null = null;
const pending = new Map<number, (r: Reply) => void>();
let nextId = 1;

function getWorker(): Worker {
  if (!worker) {
    worker = new Worker(new URL('./terrainWorker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (e: MessageEvent<Reply>) => {
      const cb = pending.get(e.data.id);
      pending.delete(e.data.id);
      if (cb) cb(e.data);
      else if (e.data.kind === 'bitmap') e.data.bitmap.close();
    };
    // worker script failed to load or crashed: fail every waiting tile so the
    // error threshold can remove the layer instead of tiles waiting forever
    worker.onerror = () => {
      const waiting = [...pending.entries()];
      pending.clear();
      for (const [id, cb] of waiting) cb({ id, kind: 'error' });
    };
  }
  return worker;
}

function getMainCache(): DemCache {
  if (!mainCache) {
    const canvas = document.createElement('canvas');
    canvas.width = TILE_SIZE;
    canvas.height = TILE_SIZE;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    mainCache = new DemCache(terrariumSource, makeFetchPixels(() => ctx));
  }
  return mainCache;
}

/* ── layer ── */

export interface TerrainLayerOptions extends L.GridLayerOptions {
  ink: string;
}

export class TerrainLayer extends L.GridLayer {
  declare options: TerrainLayerOptions;
  private failedDemTiles = new Set<string>();
  private tileIds = new Map<string, number>();

  constructor(options: Partial<TerrainLayerOptions> & { ink: string }) {
    // z16+ hidden: 30 m data upsampled 8× and more shows as blocks (T5 screenshots)
    // updateWhenZooming false: skip the intermediate levels of a flyTo/zoom
    // animation; one flyTo to z15 fetched 280 DEM tiles (~10 MB) without it, 55 with (T5)
    super({ zIndex: 2, minZoom: 5, maxZoom: 15, updateWhenZooming: false, ...options });
    this.on('tileunload', (e: L.TileEvent) => {
      const key = (e.tile as HTMLElement).dataset.tpKey;
      if (!key) return;
      const id = this.tileIds.get(key);
      this.tileIds.delete(key);
      if (id !== undefined && pending.delete(id) && worker) worker.postMessage({ cancel: id });
    });
  }

  protected createTile(coords: L.Coords, done: Done): HTMLElement {
    const canvas = document.createElement('canvas');
    canvas.width = TILE_SIZE;
    canvas.height = TILE_SIZE;
    const key = `${coords.z}/${coords.x}/${coords.y}`;
    canvas.dataset.tpKey = key;

    const finish = (r: Reply) => {
      if (r.kind === 'bitmap') {
        canvas.getContext('2d')!.drawImage(r.bitmap, 0, 0);
        r.bitmap.close();
      } else if (r.kind === 'error') {
        this.onTileError(coords);
      }
      // 'empty': leave the canvas transparent
      done(undefined, canvas);
    };

    if (useWorker) {
      const id = nextId++;
      this.tileIds.set(key, id);
      pending.set(id, finish);
      getWorker().postMessage({ id, z: coords.z, x: coords.x, y: coords.y, ink: this.options.ink });
    } else {
      computeReliefTile(getMainCache(), coords.z, coords.x, coords.y, this.options.ink)
        .then((res) => {
          if (res.kind !== 'pixels') return finish({ id: 0, kind: res.kind });
          const ctx = canvas.getContext('2d')!;
          ctx.putImageData(new ImageData(res.px as Uint8ClampedArray<ArrayBuffer>, TILE_SIZE, TILE_SIZE), 0, 0);
          done(undefined, canvas);
        })
        .catch(() => finish({ id: 0, kind: 'error' }));
    }
    return canvas;
  }

  private onTileError(coords: L.Coords) {
    if (failedForSession) return;
    // count distinct DEM tiles, not map tiles: above z13 one DEM tile feeds
    // 4 to 16 map tiles, so a single failure would trip the threshold at once
    const d = demTileFor(coords.z, coords.x, coords.y);
    if (isOverlayThresholdReached(this.failedDemTiles, `${d.dz}/${d.dx}/${d.dy}`)) {
      failedForSession = true;
      this.fire('terrainfailed');
      // defer: removing inside a tile callback confuses GridLayer bookkeeping
      setTimeout(() => this.remove(), 0);
    }
  }
}
