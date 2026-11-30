/**
 * 033 D5 — whether the diorama shows place names and peaks, remembered in
 * the browser. Anything unreadable counts as on.
 */
import { defaultStorage, type PrefStorage } from './lightPresets';

export const LABEL_PREF_KEY = 'tp.dioramaLabels';

export function readLabelPref(storage: PrefStorage | null = defaultStorage()): boolean {
  try {
    return storage?.getItem(LABEL_PREF_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function writeLabelPref(on: boolean, storage: PrefStorage | null = defaultStorage()): void {
  try {
    storage?.setItem(LABEL_PREF_KEY, on ? 'on' : 'off');
  } catch {
    // private mode or blocked storage: the choice just is not remembered
  }
}
