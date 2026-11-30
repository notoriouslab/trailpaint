/**
 * 029 D6 — the "3D" button on the Player map. Rendered only when the browser
 * has WebGL2, something is visible, and the block is at most 200 km wide;
 * otherwise nothing (no empty slot).
 */
import { useMemo } from 'react';
import type { Project } from '../core/models/types';
import { isDioramaEligible } from '../diorama/extent';
import { hasWebGL2 } from '../diorama/webgl';
import { t } from '../i18n';

export default function DioramaToggle({ project, active, onToggle }: { project: Project; active: boolean; onToggle(): void }) {
  const eligible = useMemo(() => isDioramaEligible(project, hasWebGL2()), [project]);
  if (!eligible) return null;
  return (
    <button className={`diorama-toggle${active ? ' diorama-toggle--active' : ''}`} onClick={onToggle} aria-pressed={active}>
      {active ? t('player.diorama.off') : t('player.diorama.on')}
    </button>
  );
}
