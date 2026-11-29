import { describe, it, expect } from 'vitest';
import { spotPinCss } from './spotPin';

describe('spotPinCss', () => {
  it('matches the hand-written 2D icon style it replaced', () => {
    const decl = (css: string) => css.split(';').map((d) => d.trim()).filter(Boolean).sort();
    expect(decl(spotPinCss(false))).toEqual(decl(
      'width:28px;height:28px;border-radius:50%;background:#fef9e7;color:#7c3a0e;border:2px solid #7c3a0e;' +
      'display:flex;align-items:center;justify-content:center;font-family:Georgia,serif;font-size:13px;font-weight:bold;' +
      'box-shadow:0 2px 6px rgba(0,0,0,0.2)',
    ));
    expect(spotPinCss(true)).toContain('background:#b45309');
    expect(spotPinCss(true)).toContain('color:#fff');
  });
});
