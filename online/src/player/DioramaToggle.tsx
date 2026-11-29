/**
 * 029 D6 — the "3D" button on the Player map. Rendered only when the browser
 * has WebGL2, something is visible, and the block is at most 200 km wide;
 * otherwise nothing (no empty slot).
 */
import { useMemo } from 'react';
import type { Project } from '../core/models/types';
import { isDioramaEligible } from '../diorama/extent';
import { t } from '../i18n';

let webgl2: boolean | null = null;
function hasWebGL2(): boolean {
  if (webgl2 === null) {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      webgl2 = !!gl;
      gl?.getExtension('WEBGL_lose_context')?.loseContext(); // free the probe context
    } catch {
      webgl2 = false;
    }
  }
  return webgl2;
}

export default function DioramaToggle({ project, active, onToggle }: { project: Project; active: boolean; onToggle(): void }) {
  const eligible = useMemo(() => isDioramaEligible(project, hasWebGL2()), [project]);
  if (!eligible) return null;
  return (
    <button className={`diorama-toggle${active ? ' diorama-toggle--active' : ''}`} onClick={onToggle} aria-pressed={active}>
      {active ? t('player.diorama.off') : t('player.diorama.on')}
    </button>
  );
}
