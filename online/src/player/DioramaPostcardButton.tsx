/**
 * 034 D5 — the postcard button on the 3D view: the same postcard as the 2D
 * map, with the current 3D angle drawn again at the postcard's 2:1 map size.
 */
import { createPortal } from 'react-dom';
import { t } from '../i18n';
import type { CapturedMap } from '../core/utils/exportRenderer';
import { usePlayerStore } from './usePlayerStore';
import { siteVisibleSpots } from './siteStops';
import PostcardModal from './PostcardModal';
import { usePostcardFlow } from './usePostcardFlow';

/** The postcard's map band is 1080 × 540 (postcardRenderer). */
const SHOT_W = 1080;
const SHOT_H = 540;

export default function DioramaPostcardButton({
  capture,
}: {
  capture: (cssW: number, cssH: number) => Promise<CapturedMap>;
}) {
  const project = usePlayerStore((s) => s.project);
  const activeIndex = usePlayerStore((s) => s.activeSpotIndex);
  const currentYear = usePlayerStore((s) => s.currentYear);
  const { state, run, close } = usePostcardFlow();
  if (!project) return null;

  const handleClick = () => {
    if (state.kind === 'rendering') return;
    // same choice as 2D (PlayerMap passes the site layout's first visible spot)
    const spot =
      activeIndex !== null && activeIndex >= 0 && activeIndex < project.spots.length
        ? project.spots[activeIndex]
        : project.layout === 'site'
          ? siteVisibleSpots(project.spots, currentYear)[0]?.spot
          : project.spots[0];
    void run({ project, spot, year: currentYear, capture: () => capture(SHOT_W, SHOT_H), suffix: '-3d' });
  };

  return (
    <>
      <button
        type="button"
        className="diorama__control diorama__postcard"
        onClick={handleClick}
        disabled={state.kind === 'rendering'}
        title={t('postcard.create')}
        aria-label={t('postcard.create')}
      >
        📮
      </button>
      {/* the control column is its own stacking layer; the window must cover the whole Player */}
      {createPortal(<PostcardModal state={state} onClose={close} />, document.body)}
    </>
  );
}
