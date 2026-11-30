import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { renderExportCanvas, type CapturedMap, type RenderOptions } from './exportRenderer';

type CallLog = string[];

/** The canvas renderExportCanvas created last (for size checks). */
let lastCanvas: { width: number; height: number } | null = null;

function installFakeCanvas(log: CallLog): () => void {
  const fakeCtx = new Proxy({} as Record<string | symbol, unknown>, {
    get(_target, prop) {
      if (prop === 'drawImage') {
        return (img: { __id?: string }) => log.push(`drawImage:${img.__id ?? 'unknown'}`);
      }
      // the paper frame paints gradients
      if (prop === 'createLinearGradient') {
        return () => ({ addColorStop: () => {} });
      }
      // All other methods/properties — return noop fn or undefined
      return () => {};
    },
    set() { return true; },
  });

  const fakeCanvas = {
    width: 0,
    height: 0,
    getContext: () => fakeCtx,
  };
  lastCanvas = fakeCanvas;

  const origDocument = (globalThis as { document?: unknown }).document;
  (globalThis as unknown as { document: { createElement: (t: string) => unknown } }).document = {
    createElement: (tag: string) => {
      if (tag === 'canvas') return fakeCanvas;
      return {};
    },
  };

  return () => {
    if (origDocument === undefined) {
      delete (globalThis as { document?: unknown }).document;
    } else {
      (globalThis as unknown as { document: unknown }).document = origDocument;
    }
  };
}

function fakeImage(id: string): HTMLImageElement {
  return { width: 800, height: 600, __id: id } as unknown as HTMLImageElement;
}

const baseOptions = (): RenderOptions => ({
  format: 'full',
  showWatermark: false,
  routes: [],
  showStats: false,
});

describe('renderExportCanvas — 兩層 pipeline（tiles → overlays）', () => {
  let log: CallLog;
  let restore: () => void;

  beforeEach(() => {
    log = [];
    restore = installFakeCanvas(log);
  });

  afterEach(() => {
    restore();
  });

  it('tiles 先畫、overlays 疊在上面，各畫一次', () => {
    const map: CapturedMap = { tilesImg: fakeImage('tiles'), overlaysImg: fakeImage('overlays') };

    renderExportCanvas(map, baseOptions());

    expect(log).toEqual(['drawImage:tiles', 'drawImage:overlays']);
  });

  it('tilesImg 和 overlaysImg 的尺寸用於 crop 計算（以 tilesImg 為準）', () => {
    const tilesImg = { width: 1200, height: 800, __id: 'tiles' } as unknown as HTMLImageElement;
    const overlaysImg = { width: 1200, height: 800, __id: 'overlays' } as unknown as HTMLImageElement;

    // 1:1 crop on 1200x800 should not throw and should still produce two drawImage calls
    expect(() => renderExportCanvas({ tilesImg, overlaysImg }, { ...baseOptions(), format: '1:1' })).not.toThrow();

    expect(log).toEqual(['drawImage:tiles', 'drawImage:overlays']);
    expect(lastCanvas).toMatchObject({ width: 800, height: 800 });
  });

  it('9:16 時畫布寬高比為 9/16', () => {
    const tilesImg = { width: 1200, height: 800, __id: 'tiles' } as unknown as HTMLImageElement;
    const overlaysImg = { width: 1200, height: 800, __id: 'overlays' } as unknown as HTMLImageElement;

    renderExportCanvas({ tilesImg, overlaysImg }, { ...baseOptions(), format: '9:16' });

    expect(lastCanvas!.height).toBe(800);
    expect(Math.abs(lastCanvas!.width - 800 * 9 / 16)).toBeLessThanOrEqual(1);
  });
});
