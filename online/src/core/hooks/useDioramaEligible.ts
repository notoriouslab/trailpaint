/** 037 D5: the editor shows its 3D button only where the Player could show 3D. */
import { useMemo } from 'react';
import { useProjectStore } from '../store/useProjectStore';
import { isDioramaEligible } from '../../diorama/extent';
import { hasWebGL2 } from '../../diorama/webgl';

export function useDioramaEligible(): boolean {
  const project = useProjectStore((s) => s.project);
  const isMap = useProjectStore((s) => s.baseMode === 'map');
  return useMemo(() => isMap && isDioramaEligible(project, hasWebGL2()), [isMap, project]);
}
