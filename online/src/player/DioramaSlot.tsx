/**
 * 029 D6 — Player side of the 3D view: wires the store into DioramaView
 * (which reads no store), loads it lazily, and keeps the Player's year rules
 * that live in PlayerMap's effects while the 2D map is unmounted.
 */
import { Component, lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from 'react';
import { usePlayerStore } from './usePlayerStore';
import { effectiveEraMode, eraVisible } from '../map/eraFade';
import { t } from '../i18n';
import type { CapturedMap } from '../core/utils/exportRenderer';
import DioramaPostcardButton from './DioramaPostcardButton';

const DioramaView = lazy(() => import('../diorama/DioramaView'));

/** A failed chunk load (stale cached page after a deploy) falls back to 2D instead of blanking the Player. */
class DioramaBoundary extends Component<{ onFail(): void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.error('diorama failed', err);
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function DioramaSlot({ onExit }: { onExit(): void }) {
  const project = usePlayerStore((s) => s.project)!;
  const currentYear = usePlayerStore((s) => s.currentYear);
  const activeIndex = usePlayerStore((s) => s.activeSpotIndex);
  const setActiveSpot = usePlayerStore((s) => s.setActiveSpot);
  const setPlaying = usePlayerStore((s) => s.setPlaying);
  const setCurrentYear = usePlayerStore((s) => s.setCurrentYear);
  const eraMode = effectiveEraMode(project);
  const site = project.layout === 'site';
  // 034 D5: the view hands over its capture once the scene is ready
  type Capture = (cssW: number, cssH: number) => Promise<CapturedMap>;
  const [capture, setCapture] = useState<Capture | null>(null);
  const onCaptureReady = useCallback((fn: Capture | null) => setCapture(() => fn), []);

  // Mirrors PlayerMap (019 D3, 025 D2): in cumulative mode an active spot that
  // does not exist at the current year pulls the clock to its start year.
  // The overlay half of that rule has no meaning in 3D.
  useEffect(() => {
    if (eraMode !== 'cumulative' || activeIndex === null) return;
    const era = project.spots[activeIndex]?.era;
    if (!era) return;
    const playing = usePlayerStore.getState().playing;
    if (playing ? era.start === currentYear : eraVisible(era, currentYear, eraMode)) return;
    setCurrentYear(era.start);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, eraMode]);

  // Mirrors PlayerMap (021): in the site layout a selection that no longer exists is dropped.
  useEffect(() => {
    if (!site || activeIndex === null) return;
    if (!eraVisible(project.spots[activeIndex]?.era, currentYear, eraMode)) setActiveSpot(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [site, currentYear]);

  return (
    <DioramaBoundary onFail={onExit}>
      <Suspense fallback={<div className="diorama-fallback">{t('player.diorama.loading')}</div>}>
        <DioramaView
          project={project}
          currentYear={currentYear}
          eraMode={eraMode}
          activeIndex={activeIndex}
          onSelect={(i) => {
            setPlaying(false);
            setActiveSpot(i);
          }}
          onCaptureReady={onCaptureReady}
          controls={capture && <DioramaPostcardButton capture={capture} />}
        />
      </Suspense>
    </DioramaBoundary>
  );
}
