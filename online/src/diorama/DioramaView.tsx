/**
 * 029 ② — the story's ground as a rotatable block (D6–D12).
 *
 * Reads nothing from any store: the Player passes the project and playback
 * state in, so the same view can later serve export or the Editor (D6).
 * Draws on change, and frame by frame only while a camera tween runs (030 D5).
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { EraMode, Project } from '../core/models/types';
import { t } from '../i18n';
import SpotCardContent from '../player/SpotCardContent';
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
import type { Scene } from './loadScene';
import { getIcon } from '../core/icons';
import { backdropCss, nextLight, readLightPref, writeLightPref, type LightId } from './lightPresets';
import { readLabelPref, writeLabelPref } from './labelPref';
import {
  blockFrame,
  createSceneRenderer,
  markersOf,
  placeOverlay,
  scenePins,
  TAG_SIZE,
} from './sceneRenderer';
import { loadDioramaScene } from './sceneSource';
import { createCapturer, TAG_STYLE } from './capture';
import type { CapturedMap } from '../core/utils/exportRenderer';
import './diorama.css';

export interface DioramaProps {
  project: Project; // read only
  currentYear: number;
  eraMode: EraMode;
  activeIndex: number | null;
  onSelect(index: number): void;
  /**
   * 034 D5: once the scene is ready, a function that draws the current view
   * again off screen at the given CSS size (postcard); null when it goes away.
   */
  onCaptureReady?(capture: ((cssW: number, cssH: number) => Promise<CapturedMap>) | null): void;
  /** Extra buttons for the control column under the light and place-name switches (Player postcard). */
  controls?: ReactNode;
}

type LoadState =
  | { status: 'loading'; done: number; total: number }
  | { status: 'error' }
  | { status: 'ready'; scene: Scene };

const MAX_DPR = 2;

interface Tween {
  from: CameraState;
  to: CameraState;
  start: number;
  ms: number;
  ease(t: number): number;
  yawDelta?: number;
}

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
  onCaptureReady,
  controls,
  onRetry,
  introDoneRef,
}: DioramaProps & { onRetry(): void; introDoneRef: { current: boolean } }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pinRefs = useRef(new Map<number, HTMLDivElement>());
  const labelRefs = useRef(new Map<number, HTMLDivElement>());
  // 035 D5: lead lines live in their own layer, under every tag
  const leadRefs = useRef(new Map<number, HTMLDivElement>());
  // 033 D4: tag and label sizes, measured when React attaches the element (never in the draw loop);
  // 035: a pin also keeps its number-only width
  const sizes = useRef(new WeakMap<HTMLElement, { w: number; h: number; compact?: number }>());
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
    loadDioramaScene(project, (done, total) => {
      if (!cancelled) setLoad({ status: 'loading', done, total });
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
  const pins = useMemo(
    () => (scene ? scenePins(scene, project, currentYear, eraMode) : []),
    [scene, project, currentYear, eraMode],
  );
  const pinsRef = useRef(pins);
  // one pole per visible spot; faded with its tag (032)
  const markers = useMemo(() => (scene ? markersOf(pins, scene) : []), [scene, pins]);
  // read at draw time: the GL effect can run before the effect that syncs these (G1)
  const markersRef = useRef(markers);
  const labels = useMemo(() => (scene && showLabels ? scene.labels : []), [scene, showLabels]);
  const labelsRef = useRef(labels);
  // inline refs re-run on every render: measure each element once (its text is fixed by its key)
  const measure = useCallback((el: HTMLElement) => {
    if (!sizes.current.has(el)) sizes.current.set(el, { w: el.offsetWidth, h: el.offsetHeight });
  }, []);
  // attached before any compact class, so offsetWidth is the full tag
  const measurePin = useCallback((el: HTMLElement) => {
    if (sizes.current.has(el)) return;
    const num = el.querySelector<HTMLElement>('.diorama__tag-num');
    sizes.current.set(el, { w: el.offsetWidth, h: el.offsetHeight, compact: TAG_STYLE.border * 2 + (num?.offsetWidth ?? 0) });
  }, []);
  // read at draw time, like the pins: the GL effect must not rebuild on a new selection
  const activeRef = useRef(activeIndex);

  /* ── GL ── */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!scene || !canvas) return;
    // No context or a shader the driver rejects will not get better on retry:
    // throw to the host's error boundary (the Player falls back to 2D).
    const gl = canvas.getContext('webgl2', { antialias: true });
    if (!gl) throw new Error('diorama: WebGL2 context unavailable');
    const renderer = createSceneRenderer(gl, scene, project);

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
      const target = {
        cssW: canvas.clientWidth || 1,
        cssH: canvas.clientHeight || 1,
        dpr: Math.min(MAX_DPR, window.devicePixelRatio || 1),
      };
      const { matrix, pxPerMeter: ppm } = renderer.draw(camRef.current, lightRef.current, markersRef.current, target);
      pxPerMeter.current = ppm;
      const sizeOf = (el: HTMLElement | undefined) => (el ? sizes.current.get(el) : undefined);
      const placed = placeOverlay(
        matrix,
        target,
        pinsRef.current,
        (index) => {
          const s = sizeOf(pinRefs.current.get(index));
          return s ? { full: s.w, compact: s.compact ?? s.w } : { full: TAG_SIZE, compact: TAG_SIZE };
        },
        labelsRef.current,
        (k) => sizeOf(labelRefs.current.get(k)) ?? { w: 0, h: 0 },
        activeRef.current,
      );
      const opacity = new Map(pinsRef.current.map((pin) => [pin.index, String(pin.opacity)]));
      // elements not attached yet are skipped; the next draw places them
      for (const tag of placed.tags) {
        const el = pinRefs.current.get(tag.index);
        if (el) {
          el.style.transform = `translate(${tag.x}px, ${tag.y}px)`;
          el.classList.toggle('diorama__pin--compact', tag.compact);
        }
        const lead = leadRefs.current.get(tag.index);
        if (lead) {
          lead.style.transform = `translate(${tag.leadX - TAG_STYLE.leadWidth / 2}px, ${tag.leadY}px)`;
          lead.style.height = `${tag.lift}px`;
          lead.style.opacity = opacity.get(tag.index) ?? '1';
        }
      }
      for (const label of placed.labels) {
        const el = labelRefs.current.get(label.k);
        if (!el) continue;
        el.style.transform = `translate(${label.x}px, ${label.y}px)`;
        el.style.visibility = label.hide ? 'hidden' : 'visible';
      }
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
      renderer.dispose();
    };
  }, [scene, project, glEpoch, requestDraw]);

  // selection, year or pin set changed → reposition pins (the draw runs on the next frame, after this)
  useEffect(() => {
    pinsRef.current = pins;
    markersRef.current = markers;
    labelsRef.current = labels;
    activeRef.current = activeIndex;
    requestDraw();
  }, [pins, markers, labels, activeIndex, requestDraw]);

  useEffect(() => {
    lightRef.current = light;
    requestDraw();
  }, [light, requestDraw]);

  // 034 D5: what a postcard capture reads, kept current without re-creating the function
  const shotRef = useRef({ currentYear, eraMode, activeIndex, showLabels });
  useEffect(() => {
    shotRef.current = { currentYear, eraMode, activeIndex, showLabels };
  }, [currentYear, eraMode, activeIndex, showLabels]);
  useEffect(() => {
    if (!scene || !onCaptureReady) return;
    onCaptureReady(async (cssW, cssH) => {
      const capturer = createCapturer(scene, project);
      try {
        const now = shotRef.current;
        return await capturer.shot(
          {
            // mid-flight (intro turn, follow): the angle it is heading to
            cam: tweenRef.current?.to ?? camRef.current,
            light: lightRef.current,
            showLabels: now.showLabels,
            year: now.currentYear,
            eraMode: now.eraMode,
            activeIndex: now.activeIndex,
          },
          cssW,
          cssH,
        );
      } finally {
        capturer.dispose();
      }
    });
    return () => onCaptureReady(null);
  }, [scene, project, onCaptureReady]);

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
    <div className="diorama" style={{ background: backdropCss(light) }} onContextMenu={(e) => e.preventDefault()}>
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

      <div className="diorama__leads" aria-hidden="true">
        {pins.map((pin) => (
          <div
            key={pin.spot.id}
            ref={(el) => {
              if (el) leadRefs.current.set(pin.index, el);
              else leadRefs.current.delete(pin.index);
            }}
            className="diorama__lead"
          />
        ))}
      </div>

      <div className="diorama__pins">
        {pins.map((pin) => (
          <div
            key={pin.spot.id}
            ref={(el) => {
              if (el) {
                pinRefs.current.set(pin.index, el);
                measurePin(el);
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
              {/* 035 D7: the default 📍 says nothing, so the tag shows its number only */}
              {getIcon(pin.spot.iconId).id !== 'pin' && (
                <span className="diorama__tag-icon">{getIcon(pin.spot.iconId).emoji}</span>
              )}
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
        <div className="diorama__controls">
          <button
            className="diorama__control diorama__light"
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
          {scene.labels.length > 0 && (
            <button
              className={`diorama__control diorama__labels-toggle${showLabels ? '' : ' diorama__labels-toggle--off'}`}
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
          {controls}
        </div>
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
