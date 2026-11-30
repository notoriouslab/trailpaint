/**
 * 037 D5 — the editor's 3D preview: a full-screen, look-only layer over the
 * map (the map stays mounted, so closing returns to the same view). Shows a
 * snapshot of the project taken on open, and holds the "open story mode in
 * 3D" switch (D6).
 */
import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { useProjectStore } from '../store/useProjectStore';
import { t } from '../../i18n';
import './EditorDiorama.css';

const DioramaView = lazy(() => import('../../diorama/DioramaView'));

/** A failed chunk or scene load closes the preview instead of blanking the editor. */
class DioramaBoundary extends Component<{ onFail(): void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.error('diorama preview failed', err);
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function EditorDiorama({ onClose }: { onClose(): void }) {
  const [project] = useState(() => useProjectStore.getState().project);
  const [active, setActive] = useState<number | null>(null);
  const startView = useProjectStore((s) => s.project.startView);
  const setStartView = useProjectStore((s) => s.setStartView);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="editor-diorama">
      <DioramaBoundary onFail={onClose}>
        <Suspense fallback={<div className="editor-diorama__fallback">{t('player.diorama.loading')}</div>}>
          <DioramaView
            project={project}
            currentYear={NaN}
            eraMode="fade"
            activeIndex={active}
            onSelect={setActive}
          />
        </Suspense>
      </DioramaBoundary>
      <button className="editor-diorama__close" onClick={onClose} aria-label={t('editor.diorama.close')} title={t('editor.diorama.close')}>
        ✕
      </button>
      <label className="editor-diorama__start">
        <input
          type="checkbox"
          checked={startView === '3d'}
          onChange={(e) => setStartView(e.target.checked ? '3d' : undefined)}
        />
        {t('editor.diorama.startView')}
      </label>
    </div>
  );
}
