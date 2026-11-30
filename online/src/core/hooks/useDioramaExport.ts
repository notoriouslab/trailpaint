/**
 * 034 D4 — the export window's 3D view: its own state, never touching the 2D
 * capture. The 3D code (exportShot) loads only when the user picks 3D; the
 * capturer then lives until the window closes, so switching back and forth
 * re-shoots without loading the scene again.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CapturedMap, ExportFormat } from '../utils/exportRenderer';
import type { Project } from '../models/types';
import { useProjectStore } from '../store/useProjectStore';
import { isDioramaEligible } from '../../diorama/extent';
import type { Capturer, CameraAction, CameraState, LightId } from '../../diorama/exportShot';

type ShotModule = typeof import('../../diorama/exportShot');
export type ExportView = 'flat' | '3d';
export type DioramaBlock = 'noMap' | 'noWebgl' | 'tooLarge';

/** Shot size per format (CSS px; captured at 2x). Already the target aspect, so no crop. */
const DIORAMA_SIZE: Record<ExportFormat, [number, number]> = {
  full: [1200, 900],
  '1:1': [1080, 1080],
  '9:16': [675, 1200],
  '4:3': [1200, 900],
};

let webgl2Cache: boolean | null = null;
/** WebGL2 support, probed once; the probe's context is released at once. */
function hasWebGL2(): boolean {
  if (webgl2Cache === null) {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      webgl2Cache = gl !== null;
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      webgl2Cache = false;
    }
  }
  return webgl2Cache;
}

interface Options {
  project: Project;
  isMapMode: boolean;
  format: ExportFormat;
  /** Called once a 3D load or shot fails; the view is back on flat by then. */
  onFail: () => void;
}

export function useDioramaExport({ project, isMapMode, format, onFail }: Options) {
  const [view, setView] = useState<ExportView>('flat');
  const [img, setImg] = useState<CapturedMap | null>(null);
  const [busy, setBusy] = useState(false);
  const [cam, setCam] = useState<CameraState | null>(null);
  const [light, setLight] = useState<LightId>('day');
  const [showLabels, setShowLabels] = useState(true);
  const mod = useRef<ShotModule | null>(null);
  const capturer = useRef<Promise<Capturer> | null>(null);
  /** Scene side in metres, set once the capturer is ready (camera keys need it). */
  const side = useRef(0);
  /** Bumped by every request and on unmount: a result whose number is stale is dropped. */
  const seq = useRef(0);

  const block = useMemo<DioramaBlock | null>(
    () => (!isMapMode ? 'noMap' : !hasWebGL2() ? 'noWebgl' : !isDioramaEligible(project, true) ? 'tooLarge' : null),
    [isMapMode, project],
  );

  useEffect(() => () => {
    seq.current++;
    capturer.current?.then((c) => c.dispose()).catch(() => {});
    capturer.current = null;
  }, []);

  const fail = useCallback((err: unknown) => {
    console.error('3D export failed:', err);
    setBusy(false);
    setView('flat');
    onFail();
  }, [onFail]);

  const enter = useCallback(async () => {
    if (block || view === '3d') return;
    const mine = ++seq.current;
    setBusy(true);
    try {
      const m = mod.current ?? (mod.current = await import('../../diorama/exportShot'));
      if (mine !== seq.current) return;
      if (!cam) {
        setCam(m.DEFAULT_CAMERA);
        setLight(m.readLightPref());
        setShowLabels(m.readLabelPref());
      }
      setView('3d');
    } catch (err) {
      if (mine === seq.current) fail(err);
    }
  }, [block, view, cam, fail]);

  // shoot again on any change; only the latest request may land (D4 point 6)
  useEffect(() => {
    const m = mod.current;
    if (view !== '3d' || !cam || !m) return;
    const mine = ++seq.current;
    setBusy(true);
    if (!capturer.current) {
      const p = useProjectStore.getState().project;
      capturer.current = m.loadDioramaScene(p).then((scene) => {
        if (!scene) throw new Error('diorama scene unavailable');
        side.current = scene.extent.sideMeters;
        return m.createCapturer(scene, p);
      });
      capturer.current.catch(() => {
        capturer.current = null;
      });
    }
    const [w, h] = DIORAMA_SIZE[format];
    capturer.current
      .then((c) => c.shot({ cam, light, showLabels, year: NaN, eraMode: 'fade', activeIndex: null }, w, h))
      .then((shot) => {
        if (mine !== seq.current) return;
        setImg(shot);
        setBusy(false);
      })
      .catch((err: unknown) => {
        if (mine === seq.current) fail(err);
      });
  }, [view, cam, light, showLabels, format, fail]);

  /** Camera keys in 3D; ignored until the scene is ready. */
  const pad = useCallback((action: CameraAction) => {
    const m = mod.current;
    if (!m || !side.current) return;
    setCam((c) => (c ? m.adjustCamera(c, action, side.current) : c));
  }, []);

  const showFlat = useCallback(() => setView('flat'), []);

  return {
    view,
    showFlat,
    enter,
    img,
    busy,
    block,
    light,
    setLight,
    showLabels,
    setShowLabels,
    lightOrder: mod.current?.LIGHT_ORDER ?? null,
    pad,
  };
}
