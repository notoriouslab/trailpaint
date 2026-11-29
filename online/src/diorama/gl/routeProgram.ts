/**
 * 029 D10 — routes as screen-width ribbons draped on the terrain: each
 * segment is a quad widened in the vertex shader. Two passes: a solid paper
 * halo 7 px wide, then a dark grey line 4 px wide dashed 8:6 like the 2D
 * polyline (dashArray '8 6'). Every route is grey in 3D: the story colours
 * (often green) vanish against woods and shaded slopes (T10 follow-up).
 */
import { compileProgram, floatAttrib, hexToRgb, uniformLocations } from './glUtils';

const ROUTE_UNIFORMS = ['uMatrix', 'uViewport', 'uHalfWidth', 'uColor', 'uAlpha', 'uDashed', 'uPxPerMeter', 'uDpr'] as const;
const LINE = hexToRgb('#4a4440');
const HALO = hexToRgb('#fbf6ea');

const VS = `#version 300 es
in vec3 aPos;
in vec3 aOther;
in float aSide;
in float aDirSign;
in float aDist;
uniform mat4 uMatrix;
uniform vec2 uViewport;
uniform float uHalfWidth;
out float vDist;
void main() {
  vec4 a = uMatrix * vec4(aPos, 1.0);
  vec4 b = uMatrix * vec4(aOther, 1.0);
  vec2 half_ = uViewport * 0.5;
  vec2 d = (b.xy - a.xy) * half_ * aDirSign;
  vec2 dir = length(d) > 0.0 ? normalize(d) : vec2(1.0, 0.0);
  vec2 nrm = vec2(-dir.y, dir.x);
  a.xy += nrm * aSide * uHalfWidth / half_;
  a.z -= 0.002; // sit just above the ground it lies on
  vDist = aDist;
  gl_Position = a;
}`;

const FS = `#version 300 es
precision highp float;
in float vDist;
uniform vec3 uColor;
uniform float uAlpha;
uniform float uDashed;
uniform float uPxPerMeter;
uniform float uDpr;
out vec4 outColor;
void main() {
  if (uDashed > 0.5 && mod(vDist * uPxPerMeter, 14.0 * uDpr) > 8.0 * uDpr) discard;
  outColor = vec4(uColor, uAlpha);
}`;

/** Per route: scene points (x, y, z) with cumulative ground distance. */
export interface RoutePath {
  points: Array<{ p: [number, number, number]; dist: number }>;
}

/** Triangle list for one path: 6 vertices per segment. */
export function buildRibbon(points: RoutePath['points']) {
  const segs = Math.max(0, points.length - 1);
  const pos = new Float32Array(segs * 6 * 3);
  const other = new Float32Array(segs * 6 * 3);
  const side = new Float32Array(segs * 6);
  const dirSign = new Float32Array(segs * 6);
  const dist = new Float32Array(segs * 6);
  let v = 0;
  const put = (at: number, to: number, s: number, sign: number) => {
    pos.set(points[at].p, v * 3);
    other.set(points[to].p, v * 3);
    side[v] = s;
    dirSign[v] = sign;
    dist[v] = points[at].dist;
    v++;
  };
  for (let k = 0; k < segs; k++) {
    const a = k, b = k + 1;
    // a−, a+, b−   a+, b+, b−  (b's direction is flipped back with sign −1)
    put(a, b, -1, 1); put(a, b, 1, 1); put(b, a, -1, -1);
    put(a, b, 1, 1); put(b, a, 1, -1); put(b, a, -1, -1);
  }
  return { pos, other, side, dirSign, dist, count: v };
}

export interface RouteUniforms {
  matrix: Float32Array;
  viewport: [number, number];
  dpr: number;
  pxPerMeter: number;
}

export class RouteProgram {
  private readonly gl: WebGL2RenderingContext;
  private readonly program: WebGLProgram;
  private readonly items: Array<{ vao: WebGLVertexArrayObject; buffers: WebGLBuffer[]; count: number }> = [];
  private readonly loc: Record<(typeof ROUTE_UNIFORMS)[number], WebGLUniformLocation | null>;

  constructor(gl: WebGL2RenderingContext, paths: RoutePath[]) {
    this.gl = gl;
    this.program = compileProgram(gl, VS, FS);
    for (const path of paths) {
      const r = buildRibbon(path.points);
      if (r.count === 0) continue;
      const vao = gl.createVertexArray()!;
      gl.bindVertexArray(vao);
      const buffers = [
        floatAttrib(gl, this.program, 'aPos', r.pos, 3),
        floatAttrib(gl, this.program, 'aOther', r.other, 3),
        floatAttrib(gl, this.program, 'aSide', r.side, 1),
        floatAttrib(gl, this.program, 'aDirSign', r.dirSign, 1),
        floatAttrib(gl, this.program, 'aDist', r.dist, 1),
      ];
      gl.bindVertexArray(null);
      this.items.push({ vao, buffers, count: r.count });
    }
    this.loc = uniformLocations(gl, this.program, ROUTE_UNIFORMS);
  }

  draw(u: RouteUniforms): void {
    if (this.items.length === 0) return;
    const gl = this.gl;
    gl.useProgram(this.program);
    gl.uniformMatrix4fv(this.loc.uMatrix, false, u.matrix);
    gl.uniform2f(this.loc.uViewport, u.viewport[0], u.viewport[1]);
    gl.uniform1f(this.loc.uPxPerMeter, u.pxPerMeter);
    gl.uniform1f(this.loc.uDpr, u.dpr);
    gl.enable(gl.BLEND);
    // blend colour only; keep the canvas alpha at 1 (it is premultiplied, so a
    // route alpha below 1 would let the page background show through)
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const pass = (halfWidthPx: number, color: number[], alpha: number, dashed: boolean) => {
      gl.uniform1f(this.loc.uHalfWidth, halfWidthPx * u.dpr);
      gl.uniform3fv(this.loc.uColor, color);
      gl.uniform1f(this.loc.uAlpha, alpha);
      gl.uniform1f(this.loc.uDashed, dashed ? 1 : 0);
      for (const it of this.items) {
        gl.bindVertexArray(it.vao);
        gl.drawArrays(gl.TRIANGLES, 0, it.count);
      }
    };
    // 031: a faint dashed ghost through whatever hides the route (buildings,
    // a ridge), so the story line stays readable; the visible parts are
    // drawn over it normally below
    gl.depthMask(false);
    gl.disable(gl.DEPTH_TEST);
    pass(2, LINE, 0.3, true);
    gl.enable(gl.DEPTH_TEST);
    // the halo leaves depth alone so the line at the same depth still passes
    pass(3.5, HALO, 0.85, false);
    gl.depthMask(true);
    pass(2, LINE, 0.95, true);
    gl.bindVertexArray(null);
    gl.disable(gl.BLEND);
  }

  dispose(): void {
    const gl = this.gl;
    for (const it of this.items) {
      for (const b of it.buffers) gl.deleteBuffer(b);
      gl.deleteVertexArray(it.vao);
    }
    gl.deleteProgram(this.program);
  }
}
