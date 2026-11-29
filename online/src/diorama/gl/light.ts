/**
 * 031 D4 — light uniforms shared by the terrain, tree and building shaders:
 * sun, flat-ground shade, a colour tint and mist that gathers low down.
 */
import type { LightUniforms } from '../lightPresets';

export const LIGHT_UNIFORM_NAMES = ['uSun', 'uShadeFlat', 'uTint', 'uFogColor', 'uFogAmount', 'uZRange'] as const;
type LightUniformName = (typeof LIGHT_UNIFORM_NAMES)[number];

/** Declarations plus applyLight(colour, scene z): tint, then mist by height. */
export const LIGHT_GLSL = `
uniform vec3 uSun;
uniform float uShadeFlat;
uniform vec3 uTint;
uniform vec3 uFogColor;
uniform float uFogAmount;
uniform vec2 uZRange;
vec3 applyLight(vec3 col, float z) {
  float t = clamp((z - uZRange.x) / max(uZRange.y - uZRange.x, 1.0), 0.0, 1.0);
  float fog = uFogAmount * (1.0 - t) * (1.0 - t);
  return mix(col * uTint, uFogColor, fog);
}`;

export interface SceneLight extends LightUniforms {
  /** Scene z of the lowest and highest ground (exaggerated metres). */
  zRange: [number, number];
}

export function setLightUniforms(
  gl: WebGL2RenderingContext,
  loc: Record<LightUniformName, WebGLUniformLocation | null>,
  light: SceneLight,
): void {
  gl.uniform3fv(loc.uSun, light.sun);
  gl.uniform1f(loc.uShadeFlat, light.shadeFlat);
  gl.uniform3fv(loc.uTint, light.tint);
  gl.uniform3fv(loc.uFogColor, light.fogColor);
  gl.uniform1f(loc.uFogAmount, light.fogAmount);
  gl.uniform2f(loc.uZRange, light.zRange[0], light.zRange[1]);
}
