/**
 * 029 D4 — mounts the relief layer on a map and keeps it in sync with the
 * viewer's preference and the current basemap (dark basemap → light ink).
 * Used by the Editor and Player basemap switchers, which own the basemap id.
 */
import { useEffect, useState } from 'react';
import type L from 'leaflet';
import { terrariumSource } from '../../core/terrain/elevationSource';
import { RELIEF_INK } from '../../core/terrain/relief';
import { TerrainLayer, terrainFailed } from './TerrainLayer';
import { getTerrainEnabled, setTerrainEnabled } from './terrainPref';

export const INK_LIGHT_BASEMAP = RELIEF_INK;
export const INK_DARK_BASEMAP = '#f3ead8';

export function inkFor(basemapId: string): string {
  return basemapId === 'dark' ? INK_DARK_BASEMAP : INK_LIGHT_BASEMAP;
}

export function useTerrainLayer(map: L.Map, basemapId: string) {
  const [enabled, setEnabled] = useState(getTerrainEnabled);
  // session-only: the saved preference stays on, so a later visit tries again
  const [failed, setFailed] = useState(terrainFailed);
  const ink = inkFor(basemapId);

  useEffect(() => {
    if (!enabled || failed) return;
    const layer = new TerrainLayer({ ink });
    const dropAttribution = () => map.attributionControl?.removeAttribution(terrariumSource.attribution);
    // the layer removes itself after repeated DEM failures; take the credit
    // line with it and show the switch as off
    const onFailed = () => {
      dropAttribution();
      setFailed(true);
    };
    layer.on('terrainfailed', onFailed);
    layer.addTo(map);
    map.attributionControl?.addAttribution(terrariumSource.attribution);
    return () => {
      layer.off('terrainfailed', onFailed);
      layer.remove();
      dropAttribution();
    };
  }, [map, enabled, failed, ink]);

  const shown = enabled && !failed;
  const toggle = () => {
    setTerrainEnabled(!shown);
    setEnabled(!shown);
  };

  return { enabled: shown, toggle };
}
