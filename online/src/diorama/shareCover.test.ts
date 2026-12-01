import { describe, it, expect, vi } from 'vitest';
import zhTW from '../i18n/zh-TW';

// i18n picks a locale from window at import; the node test run has none
vi.mock('../i18n', () => ({ t: (key: keyof typeof zhTW) => zhTW[key], currentLocale: 'zh-TW' }));
import type { Project, Spot } from '../core/models/types';
import type { Route } from '../core/models/routes';
import { coverFacts, coverFactText } from './shareCover';

const spot = (id: string, era?: [number, number]): Spot => ({
  id, latlng: [25, 121.5], num: 1, title: id, desc: '', photo: null, iconId: 'pin', cardOffset: { x: 0, y: 0 },
  ...(era ? { era: { start: era[0], end: era[1] } } : {}),
});
const route = (extra: Partial<Route> = {}): Route => ({
  id: 'r', name: 'r', pts: [[25, 121.5], [25.01, 121.5]], color: 'orange', elevations: null, ...extra,
});
const project = (spots: Spot[], routes: Route[] = []): Project => ({
  version: 5, name: 't', center: [25, 121.5], zoom: 12, spots, routes,
});

describe('coverFacts (038 D8)', () => {
  it('gives just the spot count for spots alone', () => {
    expect(coverFacts(project([spot('a'), spot('b')]))).toEqual([{ kind: 'spots', n: 2 }]);
  });
  it('marks an era that runs to 3000 as now', () => {
    const f = coverFacts(project([spot('a', [1762, 1900]), spot('b', [1800, 3000])]));
    expect(f[1]).toEqual({ kind: 'era', from: 1762, to: 'now' });
  });
  it('keeps BC years and a closed range', () => {
    const f = coverFacts(project([spot('a', [-1446, -1400]), spot('b', [-1000, -586])]));
    expect(f[1]).toEqual({ kind: 'era', from: -1446, to: -586 });
  });
  it('leaves out spots and routes that are hidden', () => {
    const hidden = route({ id: 'h', hidden: true, spotIds: ['b'], elevations: [0, 100] });
    const f = coverFacts(project([spot('a'), spot('b', [1900, 1950])], [hidden]));
    expect(f).toEqual([{ kind: 'spots', n: 1 }]);
  });
  it('keeps the first three of spots, era, distance, ascent', () => {
    const f = coverFacts(project([spot('a', [1900, 1950])], [route({ elevations: [0, 120] })]));
    expect(f.map((x) => x.kind)).toEqual(['spots', 'era', 'distance']);
  });
});

describe('coverFactText (038 D8)', () => {
  it('writes an open era with the "since" wording', () => {
    expect(coverFactText({ kind: 'era', from: 1762, to: 'now' })).toBe('🕰 1762 起');
  });
  it('writes BC years and one year when the range is a single year', () => {
    expect(coverFactText({ kind: 'era', from: -1446, to: -586 })).toBe('🕰 BC 1446 – BC 586');
    expect(coverFactText({ kind: 'era', from: 30, to: 30 })).toBe('🕰 30');
  });
});
