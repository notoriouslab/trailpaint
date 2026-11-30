/**
 * 034 D5 — the postcard flow shared by the 2D and 3D buttons: render state,
 * the postcard itself, its file name, and the object URL's lifetime. Each
 * button only supplies the captured map.
 */
import { useCallback, useEffect, useState } from 'react';
import { currentLocale, t } from '../i18n';
import { sanitizeFilename } from '../map/ExportButton';
import { renderPostcard } from '../core/utils/postcardRenderer';
import type { CapturedMap } from '../core/utils/exportRenderer';
import type { StampLocale } from '../core/utils/postcardStamp';
import type { Project, Spot } from '../core/models/types';

export type PostcardState =
  | { kind: 'idle' }
  | { kind: 'rendering' }
  | { kind: 'ready'; url: string; blob: Blob; filename: string }
  | { kind: 'error'; msg: string };

function resolveLocale(): StampLocale {
  if (currentLocale === 'en') return 'en';
  if (currentLocale === 'ja') return 'ja';
  return 'zh-TW';
}

export function usePostcardFlow() {
  const [state, setState] = useState<PostcardState>({ kind: 'idle' });

  // Revoke object URL on unmount or when state transitions away from `ready`
  useEffect(() => {
    if (state.kind === 'ready') {
      return () => URL.revokeObjectURL(state.url);
    }
  }, [state]);

  /**
   * `capture` runs inside the flow, so its failure shows the error state;
   * `restore` always runs after it (the 2D button puts its view back).
   */
  const run = useCallback(
    async (opts: {
      project: Project;
      spot: Spot | undefined;
      year: number;
      capture: () => Promise<CapturedMap>;
      restore?: () => void;
      suffix?: string;
    }) => {
      setState({ kind: 'rendering' });
      try {
        const captured = await opts.capture();
        const { spot } = opts;
        const blob = await renderPostcard({
          capturedMap: captured,
          stamp: { year: opts.year },
          spot: spot
            ? { title: spot.title, photo: spot.photo, desc: spot.desc, scriptureRef: spot.scripture_refs?.[0] }
            : undefined,
          projectName: opts.project.name,
          locale: resolveLocale(),
        });
        const url = URL.createObjectURL(blob);
        const yearLabel = opts.year < 0 ? `BC${-opts.year}` : `AD${opts.year}`;
        const filename = `trailpaint-postcard-${sanitizeFilename(spot?.title ?? opts.project.name)}-${yearLabel}${opts.suffix ?? ''}.png`;
        setState({ kind: 'ready', url, blob, filename });
      } catch (e) {
        console.error('Postcard render failed:', e);
        setState({ kind: 'error', msg: t('postcard.error') });
      } finally {
        opts.restore?.();
      }
    },
    [],
  );

  const close = useCallback(() => setState({ kind: 'idle' }), []);

  return { state, run, close };
}
