/**
 * 029 D4 — per-viewer terrain preference. On by default; only an explicit
 * "off" is stored. Shared by Editor and Player. Not part of the project.
 */
export const TERRAIN_PREF_KEY = 'tp.terrain';

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const defaultStore = (): Store | undefined =>
  typeof localStorage === 'undefined' ? undefined : localStorage;

export function getTerrainEnabled(store: Store | undefined = defaultStore()): boolean {
  try {
    return store?.getItem(TERRAIN_PREF_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function setTerrainEnabled(on: boolean, store: Store | undefined = defaultStore()): void {
  try {
    if (on) store?.removeItem(TERRAIN_PREF_KEY);
    else store?.setItem(TERRAIN_PREF_KEY, 'off');
  } catch {
    // storage blocked: the choice lasts for this page only
  }
}
