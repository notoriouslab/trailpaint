/**
 * 037 D8 — WebGL2 support, probed once per page; the probe's context is
 * released at once. Imports nothing, so callers outside the 3D chunk can
 * use it without pulling the scene code in.
 */
let webgl2Cache: boolean | null = null;

export function hasWebGL2(): boolean {
  if (webgl2Cache === null) {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      webgl2Cache = gl !== null;
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      webgl2Cache = false;
    }
  }
  return webgl2Cache;
}
