/**
 * 034: the export capture draws tags and place names on a canvas with its own
 * copy of the 3D view's look. This keeps that copy in step with diorama.css,
 * so a colour or size change in the stylesheet cannot leave exports behind.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { LABEL_STYLE, TAG_STYLE } from './capture';

const css = readFileSync(resolve(__dirname, 'diorama.css'), 'utf8');

/** The declarations of the first rule whose selector list is exactly `selector`. */
function rule(selector: string): Record<string, string> {
  const at = css.search(new RegExp(`(?:^|(?<!,)\\n)${selector.replace(/[.-]/g, '\\$&')}\\s*\\{`));
  if (at < 0) throw new Error(`diorama.css: no rule ${selector}`);
  const body = css.slice(css.indexOf('{', at) + 1, css.indexOf('}', at));
  const out: Record<string, string> = {};
  for (const decl of body.replace(/\/\*[\s\S]*?\*\//g, '').split(';')) {
    const i = decl.indexOf(':');
    if (i > 0) out[decl.slice(0, i).trim()] = decl.slice(i + 1).trim();
  }
  return out;
}

const px = (v: string) => parseFloat(v);

describe('capture styles follow diorama.css (034)', () => {
  it('spot tag', () => {
    const tag = rule('.diorama__tag');
    expect(tag.background).toBe(TAG_STYLE.bg);
    expect(tag.color).toBe(TAG_STYLE.ink);
    expect(tag.border).toBe(`${TAG_STYLE.border}px solid ${TAG_STYLE.ink}`);
    expect(tag['box-shadow']).toContain(TAG_STYLE.shadow);
    expect(TAG_STYLE.font).toBe(`${tag['font-weight']} ${tag['font-size']} ${tag['font-family']}`);

    const active = rule('.diorama__tag--active');
    expect(active.background).toBe(TAG_STYLE.activeBg);
    expect(active.color).toBe(TAG_STYLE.activeInk);

    expect(px(rule('.diorama__tag-num')['min-width'])).toBe(TAG_STYLE.numMin);
    // padding: top right bottom left → icon gap left 1, right 5
    const [, right, , left] = rule('.diorama__tag-icon').padding.split(/\s+/).map(px);
    expect([left, right]).toEqual([...TAG_STYLE.iconPad]);

    // 035: the lead line under a pushed-up tag
    const lead = rule('.diorama__lead');
    expect(lead.background).toBe(TAG_STYLE.lead);
    expect(px(lead.width)).toBe(TAG_STYLE.leadWidth);
    expect(lead['pointer-events']).toBe('none');
  });

  it('place names and peaks', () => {
    const label = rule('.diorama__label');
    expect(label.color).toBe(LABEL_STYLE.ink);
    expect(label['font-family']).toBe(LABEL_STYLE.family);
    expect(label['text-shadow']).toContain(LABEL_STYLE.halo);
    expect(px(label['max-width'])).toBe(LABEL_STYLE.fonts['place-m'].maxEm);

    const place = rule('.diorama__label--place-l,\n.diorama__label--place-m,\n.diorama__label--place-s');
    expect(px(place.opacity)).toBe(LABEL_STYLE.placeAlpha);
    expect(px(place['letter-spacing'])).toBe(LABEL_STYLE.placeSpacingEm);

    for (const [style, f] of Object.entries(LABEL_STYLE.fonts)) {
      const r = rule(`.diorama__label--${style}`);
      expect(px(r['font-size']), style).toBe(f.size);
      expect(r['font-weight'] === 'bold', style).toBe(f.bold);
      if (r['max-width']) expect(px(r['max-width']), style).toBe(f.maxEm);
    }
  });
});
