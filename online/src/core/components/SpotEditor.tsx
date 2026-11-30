import { useEffect, useRef, useState } from 'react';
import type { Spot } from '../models/types';
import { getIcon, ICONS } from '../icons';
import { useProjectStore } from '../store/useProjectStore';
import { PROTOMAPS_KEY, PROTOMAPS_LANG } from '../../map/basemaps';
import type { NearbyPoi } from '../utils/nearbyPois';
import { compressImage } from '../hooks/useImageCompress';
import { PhotoAttribution } from './PhotoAttribution';
import { t } from '../../i18n';

interface SpotEditorProps {
  spot: Spot;
  onUpdate: (patch: Partial<Spot>) => void;
  onDelete: () => void;
  onClose: () => void;
}

export default function SpotEditor({ spot, onUpdate, onDelete, onClose }: SpotEditorProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  // 033 D7: named OSM places near the spot, applied only when tapped. Image
  // maps have pixel coordinates; a pending spot has no real position yet.
  const baseMode = useProjectStore((s) => s.baseMode);
  const apiKey = baseMode === 'map' && !spot.pendingLocation ? PROTOMAPS_KEY : undefined;
  const [lat, lng] = spot.latlng;
  const queryKey = `${spot.id}:${lat.toFixed(5)},${lng.toFixed(5)}`;
  const [nearby, setNearby] = useState<{ key: string; items: NearbyPoi[] }>({ key: '', items: [] });
  useEffect(() => {
    if (!apiKey) return;
    let cancelled = false;
    import('../utils/nearbyPois')
      .then((m) => m.nearbyPois([lat, lng], apiKey, PROTOMAPS_LANG))
      .catch((): NearbyPoi[] => [])
      .then((items) => {
        if (!cancelled) setNearby({ key: queryKey, items });
      });
    return () => {
      cancelled = true;
    };
  }, [apiKey, queryKey, lat, lng]);
  // results for another spot or position are never shown (no reset inside the effect)
  const suggestions = apiKey && nearby.key === queryKey ? nearby.items : [];

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImage(file);
      onUpdate({ photo: dataUrl });
    } catch (err) {
      alert(err instanceof Error ? err.message : t('editor.photoFailed'));
    }
    e.target.value = '';
  };

  return (
    <div className="spot-editor">
      <div className="spot-editor__header">
        <span className="spot-editor__num">#{spot.num}</span>
        <button className="spot-editor__close" onClick={onClose}>✕</button>
      </div>

      <label className="spot-editor__label">
        {t('editor.name')}
        <input
          className="spot-editor__input"
          value={spot.title}
          onChange={(e) => onUpdate({ title: e.target.value })}
        />
      </label>

      {suggestions.length > 0 && (
        <div className="spot-editor__nearby">
          <span className="spot-editor__nearby-label">{t('editor.nearby')}</span>
          {suggestions.map((p) => (
            <button
              key={`${p.name}:${p.iconId}`}
              type="button"
              className="spot-editor__nearby-chip"
              title={p.name}
              onClick={() => onUpdate({ title: p.name, iconId: p.iconId })}
            >
              {getIcon(p.iconId).emoji} {p.name}
            </button>
          ))}
        </div>
      )}

      <label className="spot-editor__label">
        {t('editor.desc')}
        <textarea
          className="spot-editor__textarea"
          value={spot.desc}
          onChange={(e) => onUpdate({ desc: e.target.value })}
          rows={3}
        />
      </label>

      <div className="spot-editor__label">{t('editor.icon')}</div>
      <div className="spot-editor__icons">
        {ICONS.map((ic) => (
          <button
            key={ic.id}
            className={`spot-editor__icon-btn${spot.iconId === ic.id ? ' spot-editor__icon-btn--active' : ''}`}
            title={ic.label}
            onClick={() => onUpdate({ iconId: ic.id })}
          >
            {ic.emoji}
          </button>
        ))}
      </div>

      <div className="spot-editor__label">{t('editor.photo')}</div>
      {spot.photo && (
        <div className="spot-editor__photo-preview">
          <img src={spot.photo} alt="" />
          <PhotoAttribution meta={spot.photoMeta} />
          <button className="spot-editor__photo-remove" onClick={() => onUpdate({ photo: null })}>
            {t('editor.removePhoto')}
          </button>
        </div>
      )}
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={handlePhoto} />
      <button className="spot-editor__btn" onClick={() => fileRef.current?.click()}>
        {spot.photo ? t('editor.changePhoto') : t('editor.uploadPhoto')}
      </button>

      <button
        className="spot-editor__btn spot-editor__btn--danger"
        onClick={() => {
          if (confirm(t('editor.deleteConfirm'))) onDelete();
        }}
      >
        {t('editor.delete')}
      </button>
    </div>
  );
}
