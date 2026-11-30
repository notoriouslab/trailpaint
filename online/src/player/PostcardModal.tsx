/**
 * 034 D5 — the postcard preview window (rendering, error, preview, download),
 * shared by the 2D and 3D postcard buttons.
 */
import { t } from '../i18n';
import type { PostcardState } from './usePostcardFlow';

export default function PostcardModal({ state, onClose }: { state: PostcardState; onClose(): void }) {
  const download = () => {
    if (state.kind !== 'ready') return;
    const a = document.createElement('a');
    a.href = state.url;
    a.download = state.filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  if (state.kind === 'idle') return null;

  return (
    <div
      className="postcard-modal-backdrop"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog"
      aria-modal="true"
      aria-label={t('postcard.preview.title')}
    >
      <div className="postcard-modal">
        {state.kind === 'rendering' && (
          <div className="postcard-modal__spinner">{t('postcard.rendering')}</div>
        )}
        {state.kind === 'error' && (
          <div className="postcard-modal__error">{state.msg}</div>
        )}
        {state.kind === 'ready' && (
          <>
            <img
              className="postcard-modal__preview"
              src={state.url}
              alt={t('postcard.preview.title')}
            />
            <div className="postcard-modal__actions">
              <button
                type="button"
                className="postcard-modal__btn postcard-modal__btn--primary"
                onClick={download}
              >
                {t('postcard.download')}
              </button>
              <button
                type="button"
                className="postcard-modal__btn"
                onClick={onClose}
              >
                {t('postcard.close')}
              </button>
            </div>
          </>
        )}
        {(state.kind === 'rendering' || state.kind === 'error') && (
          <button
            type="button"
            className="postcard-modal__btn"
            onClick={onClose}
            style={{ marginTop: 16 }}
          >
            {t('postcard.close')}
          </button>
        )}
      </div>
    </div>
  );
}
