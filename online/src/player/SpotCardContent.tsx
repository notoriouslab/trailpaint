import { useState } from 'react';
import ScriptureRefs from './ScriptureRefs';
import { PhotoAttribution } from '../core/components/PhotoAttribution';
import type { Spot } from '../core/models/types';

/** Spot card body, shared by the 2D map popup and the 3D view's card (029 D10).
 *  Isolated so the broken-image fallback has local state; key it by photo at
 *  the call site so a new photo starts with a fresh flag. */
export default function SpotCardContent({ spot, onImgLoad }: { spot: Spot; onImgLoad?: () => void }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="player-popup__body">
      <strong className="player-popup__title">{spot.title}</strong>
      {spot.photo && !imgFailed && (
        <div className="player-popup__img-wrap">
          <img
            src={spot.photo}
            alt={spot.title}
            className="player-popup__img"
            onLoad={onImgLoad}
            onError={() => setImgFailed(true)}
          />
          <PhotoAttribution meta={spot.photoMeta} />
        </div>
      )}
      {spot.photo && imgFailed && (
        <div className="player-popup__img-fallback">照片載入失敗</div>
      )}
      {spot.desc && <p className="player-popup__desc">{spot.desc}</p>}
      <ScriptureRefs refs={spot.scripture_refs} />
    </div>
  );
}
