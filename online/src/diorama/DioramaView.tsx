/**
 * 029 ② — the story's ground as a rotatable block (D6–D12).
 *
 * Reads nothing from any store: the Player passes the project and playback
 * state in, so the same view can later serve export or the Editor (D6).
 * Draws on change, and frame by frame only while a camera tween runs (030 D5).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { EraMode, Project, Spot } from '../core/models/types';
import { eraOpacity, eraVisible } from '../map/eraFade';
import { hiddenSpotIdsOf } from '../core/utils/hiddenSpots';
import { PROTOMAPS_KEY, PROTOMAPS_LANG } from '../map/basemaps';
import { makeFetchPixels } from '../map/terrain/computeTile';
import { TILE_SIZE } from '../core/terrain/elevationSource';
import { t } from '../i18n';
import SpotCardContent from '../player/SpotCardContent';
import { toBlockUV } from './extent';
import { densifyRoute, scenePoint } from './dem';
import { orthoViewMatrix, project as projectPoint, type BlockFrame } from './camera';
import { DEFAULT_CAMERA, panBy, rotate, zoomBy, type CameraState } from './cameraControl';
import {
  easeInOutCubic,
  easeOutCubic,
  followTarget,
  FOLLOW_MS,
  introStart,
  INTRO_MS,
  INTRO_YAW_DELTA,
  tweenCamera,
} from './cameraTween';
import { buildTerrainMesh, meshAux } from './mesh';
import { loadScene, MASK_SIZE, type Scene } from './loadScene';
import { TerrainProgram } from './gl/terrainProgram';
import { RouteProgram, type RoutePath } from './gl/routeProgram';
import { TreeProgram } from './gl/treeProgram';
import { BuildingProgram } from './gl/buildingProgram';
import { MarkerProgram, type MarkerInstance } from './gl/markerProgram';
import { getIcon } from '../core/icons';
import type { SceneLight } from './gl/light';
import { lightUniforms, nextLight, readLightPref, writeLightPref, type LightId } from './lightPresets';
import { readLabelPref, writeLabelPref } from './labelPref';
import { overlaps, type Rect } from './labels';
import './diorama.css';

export interface DioramaProps {
  project: Project; // read only
  currentYear: number;
  eraMode: EraMode;
  activeIndex: number | null;
  onSelect(index: number): void;
}

type LoadState =
  | { status: 'loading'; done: number; total: number }
  | { status: 'error' }
  | { status: 'ready'; scene: Scene };

const MAX_DPR = 2;
const MIN_PIN_OPACITY = 0.6;
/** Height of a spot tag (number + icon) in CSS px; matches .diorama__tag (032). */
const TAG_SIZE = 20;

interface Tween {
  from: CameraState;
  to: CameraState;
  start: number;
  ms: number;
  ease(t: number): number;
  yawDelta?: number;
}

/** What the camera frames: the block from its base to the top of the tallest tree, roof or pole. */
const blockFrame = (scene: Scene): BlockFrame => ({
  sideMeters: scene.extent.sideMeters,
  zMin: scene.baseZ,
  zMax: Math.max(scene.zTop + scene.treeHeight, scene.buildingTop, scene.markerTop),
});

const LIGHT_ICON: Record<LightId, string> = { day: '☀', morning: '🌫', dusk: '🌇' };

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

export default function DioramaView(props: DioramaProps) {
  // a new attempt remounts everything: fresh DEM cache and a fresh canvas/context
  const [attempt, setAttempt] = useState(0);
  // the intro turn plays once per opening of the 3D view, not again on retry (030 D5)
  const introDoneRef = useRef(false);
  return <DioramaInner key={attempt} {...props} introDoneRef={introDoneRef} onRetry={() => setAttempt((a) => a + 1)} />;
}

function DioramaInner({
  project,
  currentYear,
  eraMode,
  activeIndex,
  onSelect,
  onRetry,
  introDoneRef,
}: DioramaProps & { onRetry(): void; introDoneRef: { current: boolean } }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pinRefs = useRef(new Map<number, HTMLDivElement>());
  const labelRefs = useRef(new Map<number, HTMLDivElement>());
  // 033 D4: tag and label sizes, measured when React attaches the element (never in the draw loop)
  const sizes = useRef(new WeakMap<HTMLElement, { w: number; h: number }>());
  const camRef = useRef<CameraState>(DEFAULT_CAMERA);
  const drawRef = useRef<() => void>(() => {});
  const frameReq = useRef(0);
  const [load, setLoad] = useState<LoadState>({ status: 'loading', done: 0, total: 0 });
  const [lost, setLost] = useState(false);
  const [glEpoch, setGlEpoch] = useState(0);
  const [closedCard, setClosedCard] = useState<number | null>(null);
  // a closed card reopens once the selection moves on (render-time reset, not an effect)
  const [cardFor, setCardFor] = useState(activeIndex);
  if (cardFor !== activeIndex) {
    setCardFor(activeIndex);
    setClosedCard(null);
  }
  const pxPerMeter = useRef(1); // screen scale at the look-at point, set on each draw
  const tweenRef = useRef<Tween | null>(null);
  // a selection waits here until its pin exists (cumulative mode pulls the year first, 030 D4)
  const pendingFollow = useRef<number | null>(activeIndex);
  const prevActive = useRef(activeIndex);
  // 031 D4: time of day, remembered in the browser; the ref feeds the draw loop
  const [light, setLight] = useState<LightId>(readLightPref);
  const lightRef = useRef<LightId>('day');
  // 033 D5: place names and peaks on or off, remembered in the browser
  const [showLabels, setShowLabels] = useState(readLabelPref);

  const requestDraw = useCallback(() => {
    if (frameReq.current) return;
    frameReq.current = requestAnimationFrame(() => {
      frameReq.current = 0;
      drawRef.current();
    });
  }, []);

  /** Tween the camera to `to`; jumps straight there under reduced motion. Writes refs only (R5). */
  const startTween = useCallback(
    (to: CameraState, ms: number, ease: (t: number) => number, yawDelta?: number) => {
      if (reducedMotion()) {
        camRef.current = to;
        tweenRef.current = null;
      } else {
        tweenRef.current = { from: camRef.current, to, start: performance.now(), ms, ease, yawDelta };
      }
      requestDraw();
    },
    [requestDraw],
  );

  /* ── data ── */
  useEffect(() => {
    let cancelled = false;
    const ctx = document.createElement('canvas');
    ctx.width = TILE_SIZE;
    ctx.height = TILE_SIZE;
    const c2d = ctx.getContext('2d', { willReadFrequently: true })!;
    loadScene(project, {
      viewportWidth: window.innerWidth, // D7: the device's width decides the phone budget
      protomapsKey: PROTOMAPS_KEY,
      lang: PROTOMAPS_LANG,
      fetchDemPixels: makeFetchPixels(() => c2d),
      fetchBuffer: async (url) => {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`land ${res.status}`);
        return res.arrayBuffer();
      },
      onProgress: (done, total) => {
        if (!cancelled) setLoad({ status: 'loading', done, total });
      },
    })
      .then((scene) => {
        if (!cancelled) setLoad(scene ? { status: 'ready', scene } : { status: 'error' });
      })
      .catch((err: unknown) => {
        console.warn('diorama: scene load failed', err);
        if (!cancelled) setLoad({ status: 'error' });
      });
    return () => {
      cancelled = true;
    };
  }, [project]);

  const scene = load.status === 'ready' ? load.scene : null;

  /* ── pins: visible spots, same rules as the 2D markers ── */
  const pins = useMemo(() => {
    if (!scene) return [];
    const hidden = hiddenSpotIdsOf(project.routes);
    // p: the ground point (camera follow); anchor: the pole's top, where the tag sits (032)
    const out: Array<{ index: number; spot: Spot; p: [number, number, number]; anchor: [number, number, number]; opacity: number }> = [];
    project.spots.forEach((spot, index) => {
      if (hidden.has(spot.id) || !eraVisible(spot.era, currentYear, eraMode)) return;
      const [u, v] = toBlockUV(spot.latlng, scene.extent);
      const p = scenePoint(scene.heights, scene.grid, scene.extent.sideMeters, scene.exag, u, v);
      // same era rule as 2D, but never fainter than MIN_PIN_OPACITY: the 3D view
      // has no time slider to bring a faded spot back (T10)
      const anchor: [number, number, number] = [p[0], p[1], p[2] + scene.markerHeight];
      out.push({ index, spot, p, anchor, opacity: Math.max(MIN_PIN_OPACITY, eraOpacity(spot.era, currentYear)) });
    });
    return out;
  }, [scene, project, currentYear, eraMode]);
  const pinsRef = useRef(pins);
  // one pole per visible spot; faded with its tag (032)
  const markers = useMemo(() => {
    if (!scene) return [];
    const out: MarkerInstance[] = [];
    for (const pin of pins) {
      out.push({ p: pin.p, size: scene.markerHeight, fade: 1 - pin.opacity });
    }
    return out;
  }, [scene, pins]);
  // read at draw time: the GL effect can run before the effect that syncs these (G1)
  const markersRef = useRef(markers);
  const labels = useMemo(() => (scene && showLabels ? scene.labels : []), [scene, showLabels]);
  const labelsRef = useRef(labels);
  // inline refs re-run on every render: measure each element once (its text is fixed by its key)
  const measure = useCallback((el: HTMLElement) => {
    if (!sizes.current.has(el)) sizes.current.set(el, { w: el.offsetWidth, h: el.offsetHeight });
  }, []);

  /* ── GL ── */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!scene || !canvas) return;
    // No context or a shader the driver rejects will not get better on retry:
    // throw to the host's error boundary (the Player falls back to 2D).
    const gl = canvas.getContext('webgl2', { antialias: true });
    if (!gl) throw new Error('diorama: WebGL2 context unavailable');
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

    /** Match the backing store to the CSS size; returns the device pixel ratio used. */
    const resize = () => {
      const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      return dpr;
    };

    drawRef.current = () => {
      if (gl.isContextLost()) return;
      const tween = tweenRef.current;
      let tweening = false;
      if (tween) {
        const t = (performance.now() - tween.start) / tween.ms;
        camRef.current = tweenCamera(tween.from, tween.to, tween.ease(Math.min(1, t)), tween.yawDelta);
        if (t < 1) tweening = true;
        else tweenRef.current = null;
      }
      const dpr = resize();
      const cssW = canvas.clientWidth || 1;
      const cssH = canvas.clientHeight || 1;
      const cam = camRef.current;
      const m = orthoViewMatrix(cam.yaw, cam.pitch, cam.zoom, cam.pan, frame, cssW / cssH);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      const sceneLight: SceneLight = { ...lightUniforms(lightRef.current), zRange: [scene.zBottom, scene.zTop] };
      terrain.draw({ matrix: m, exag: scene.exag, contourMinor: scene.contour.minor, contourMajor: scene.contour.major, light: sceneLight });
      trees.draw(m, sceneLight);
      buildings.draw(m, sceneLight);
      models.draw(m, sceneLight, markersRef.current);
      // screen scale at the look-at point, for the dash pattern and panning
      const mid = (frame.zMin + frame.zMax) / 2;
      const yaw = (cam.yaw * Math.PI) / 180;
      const a = projectPoint([cam.pan[0], cam.pan[1], mid], m, cssW, cssH);
      const b = projectPoint([cam.pan[0] + Math.cos(yaw), cam.pan[1] - Math.sin(yaw), mid], m, cssW, cssH);
      pxPerMeter.current = Math.hypot(b[0] - a[0], b[1] - a[1]);
      routes.draw({ matrix: m, viewport: [canvas.width, canvas.height], dpr, pxPerMeter: pxPerMeter.current * dpr });
      // 033 D4: spot tags always show; peaks, then place names, give way to anything already placed
      const taken: Rect[] = [];
      for (const pin of pinsRef.current) {
        const el = pinRefs.current.get(pin.index);
        if (!el) continue;
        const [x, y] = projectPoint(pin.anchor, m, cssW, cssH);
        // the tag sits on its pole's top, its number centred over the pole
        el.style.transform = `translate(${x - TAG_SIZE / 2}px, ${y - TAG_SIZE}px)`;
        taken.push({ x: x - TAG_SIZE / 2, y: y - TAG_SIZE, w: sizes.current.get(el)?.w ?? TAG_SIZE, h: TAG_SIZE });
      }
      labelsRef.current.forEach((label, k) => {
        const el = labelRefs.current.get(k);
        if (!el) return;
        const [x, y] = projectPoint(label.p, m, cssW, cssH);
        const { w, h } = sizes.current.get(el) ?? { w: 0, h: 0 };
        // anchored at its bottom centre
        const r: Rect = { x: x - w / 2, y: y - h, w, h };
        const hide = r.x < 0 || r.y < 0 || r.x + w > cssW || r.y + h > cssH || taken.some((t) => overlaps(t, r));
        el.style.transform = `translate(${r.x}px, ${r.y}px)`;
        el.style.visibility = hide ? 'hidden' : 'visible';
        if (!hide) taken.push(r);
      });
      if (tweening) requestDraw();
    };

    const onLost = (e: Event) => {
      e.preventDefault(); // without this, 'webglcontextrestored' never fires
      setLost(true);
    };
    const onRestored = () => {
      setLost(false);
      setGlEpoch((n) => n + 1);
    };
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);
    const ro = new ResizeObserver(() => requestDraw());
    ro.observe(canvas);
    requestDraw();

    return () => {
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      ro.disconnect();
      drawRef.current = () => {};
      // release GPU objects but keep the context: StrictMode re-runs this
      // effect on the same canvas, and loseContext() would leave it unusable
      terrain.dispose();
      trees.dispose();
      buildings.dispose();
      models.dispose();
      routes.dispose();
    };
  }, [scene, project, glEpoch, requestDraw]);

  // selection, year or pin set changed → reposition pins (the draw runs on the next frame, after this)
  useEffect(() => {
    pinsRef.current = pins;
    markersRef.current = markers;
    labelsRef.current = labels;
    requestDraw();
  }, [pins, markers, labels, activeIndex, requestDraw]);

  useEffect(() => {
    lightRef.current = light;
    requestDraw();
  }, [light, requestDraw]);

  // camera: the intro turn once, then follow each new selection (030 D4/D5)
  const site = project.layout === 'site';
  useEffect(() => {
    if (!scene) return;
    if (activeIndex !== prevActive.current) {
      prevActive.current = activeIndex;
      pendingFollow.current = activeIndex;
    }
    const side = scene.extent.sideMeters;
    const frame = blockFrame(scene);
    const midZ = (frame.zMin + frame.zMax) / 2;
    if (site) pendingFollow.current = null; // like 2D: the site layout never flies
    const pin = pendingFollow.current === null ? undefined : pins.find((p) => p.index === pendingFollow.current);
    if (pin) pendingFollow.current = null;
    if (!introDoneRef.current) {
      introDoneRef.current = true;
      const to = pin ? followTarget(DEFAULT_CAMERA, pin.p, side, midZ) : DEFAULT_CAMERA;
      camRef.current = introStart();
      startTween(to, INTRO_MS, easeOutCubic, INTRO_YAW_DELTA);
    } else if (pin) {
      startTween(followTarget(camRef.current, pin.p, side, midZ), FOLLOW_MS, easeInOutCubic);
    }
  }, [scene, pins, activeIndex, site, introDoneRef, startTween]);

  useEffect(
    () => () => {
      cancelAnimationFrame(frameReq.current);
      // StrictMode remounts with the same refs: a stale id would block every later requestDraw
      frameReq.current = 0;
    },
    [],
  );

  /* ── input (D11) ── */
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const panMode = useRef(false);
  const blockSide = scene?.extent.sideMeters ?? 1;

  const onPointerDown = (e: React.PointerEvent) => {
    tweenRef.current = null; // any touch takes the camera back
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      // pointer already gone (synthetic or cancelled): drag still works without capture
    }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    panMode.current = e.button === 2;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const pts = pointers.current;
    if (pts.size === 1) {
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      camRef.current = panMode.current
        ? panBy(camRef.current, dx, dy, pxPerMeter.current, blockSide)
        : rotate(camRef.current, dx, dy);
    } else if (pts.size === 2) {
      const [a, b] = [...pts.entries()];
      const other = a[0] === e.pointerId ? b[1] : a[1];
      const before = Math.hypot(prev.x - other.x, prev.y - other.y);
      const after = Math.hypot(e.clientX - other.x, e.clientY - other.y);
      let cam = before > 0 ? zoomBy(camRef.current, after / before, blockSide) : camRef.current;
      // the centroid moves by half of this finger's motion
      cam = panBy(cam, (e.clientX - prev.x) / 2, (e.clientY - prev.y) / 2, pxPerMeter.current, blockSide);
      camRef.current = cam;
    }
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    requestDraw();
  };
  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
  };

  // wheel needs a non-passive listener to stop the page from scrolling
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      tweenRef.current = null;
      camRef.current = zoomBy(camRef.current, Math.exp(-e.deltaY * 0.0015), blockSide);
      requestDraw();
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [blockSide, requestDraw]);

  /* ── render ── */
  const activePin = activeIndex !== null ? pins.find((p) => p.index === activeIndex) : undefined;
  const showCard = !site && activePin && closedCard !== activeIndex;

  return (
    <div className={`diorama diorama--${light}`} onContextMenu={(e) => e.preventDefault()}>
      {/* input lives on the canvas only: pins, card and buttons are siblings, so
          their clicks, scrolls and double-clicks never reach the camera */}
      <canvas
        ref={canvasRef}
        className="diorama__canvas"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={() => {
          tweenRef.current = null;
          camRef.current = DEFAULT_CAMERA;
          requestDraw();
        }}
      />

      <div className="diorama__labels" aria-hidden="true">
        {labels.map((label, k) => (
          <div
            key={`${k}:${label.text}`}
            ref={(el) => {
              if (el) {
                labelRefs.current.set(k, el);
                measure(el);
              } else labelRefs.current.delete(k);
            }}
            className={`diorama__label diorama__label--${label.style}`}
          >
            {label.text}
          </div>
        ))}
      </div>

      <div className="diorama__pins">
        {pins.map((pin) => (
          <div
            key={pin.spot.id}
            ref={(el) => {
              if (el) {
                pinRefs.current.set(pin.index, el);
                measure(el);
              } else pinRefs.current.delete(pin.index);
            }}
            className="diorama__pin"
            style={{ opacity: pin.opacity }}
            onClick={() => {
              setClosedCard(null);
              onSelect(pin.index);
            }}
          >
            <div className={`diorama__tag${activeIndex === pin.index ? ' diorama__tag--active' : ''}`}>
              <span className="diorama__tag-num">{pin.spot.num}</span>
              <span className="diorama__tag-icon">{getIcon(pin.spot.iconId).emoji}</span>
            </div>
          </div>
        ))}
      </div>

      {showCard && (
        <div className="diorama__card">
          <button className="diorama__card-close" aria-label="close" onClick={() => setClosedCard(activeIndex)}>
            ×
          </button>
          <SpotCardContent key={activePin.spot.photo ?? ''} spot={activePin.spot} />
        </div>
      )}

      {load.status === 'loading' && (
        <div className="diorama__status">
          {t('player.diorama.loading')}
          {load.total > 0 && ` ${load.done}/${load.total}`}
        </div>
      )}
      {(load.status === 'error' || lost) && (
        <button className="diorama__status diorama__status--retry" onClick={onRetry}>
          {t('player.diorama.lost')}
        </button>
      )}

      {scene && (
        <button
          className="diorama__light"
          aria-label={`${t(`player.diorama.light.${light}`)} (${t('player.diorama.light.switch')})`}
          title={`${t(`player.diorama.light.${light}`)} (${t('player.diorama.light.switch')})`}
          onClick={() => {
            const next = nextLight(light);
            writeLightPref(next);
            setLight(next);
          }}
        >
          {LIGHT_ICON[light]}
        </button>
      )}

      {scene && scene.labels.length > 0 && (
        <button
          className={`diorama__labels-toggle${showLabels ? '' : ' diorama__labels-toggle--off'}`}
          aria-pressed={showLabels}
          aria-label={t(showLabels ? 'player.diorama.labels.on' : 'player.diorama.labels.off')}
          title={t(showLabels ? 'player.diorama.labels.on' : 'player.diorama.labels.off')}
          onClick={() => {
            writeLabelPref(!showLabels);
            setShowLabels(!showLabels);
          }}
        >
          Aa
        </button>
      )}

      {scene && (
        <div className="diorama__attrib">
          Terrain: <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener noreferrer">Terrain Tiles</a> (SRTM, USGS 3DEP, GMTED)
          {(scene.mask || scene.lines || scene.buildings.length > 0 || scene.labels.length > 0) && ' · © OpenStreetMap contributors, Protomaps'}
        </div>
      )}
    </div>
  );
}
