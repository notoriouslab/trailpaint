/**
 * 029 D9 — trees: a round low-poly crown on a short trunk, drawn for every
 * tree in a single instanced call. The crown is lit in two-step bands (as the
 * terrain is) and darkens towards its underside, so a stand of trees reads as
 * a canopy rather than scattered dots (T10 follow-up).
 */
import { compileProgram, floatAttrib, glf, glVec3, uniformLocations } from './glUtils';
import { LIGHT_GLSL, LIGHT_UNIFORM_NAMES, setLightUniforms, type SceneLight } from './light';

const SEG = 8;
const RINGS = 4;
/** Crown ellipsoid: centre height, horizontal and vertical radius (unit tree). */
const CROWN_Z = 0.6;
const CROWN_R = 0.36;
const CROWN_H = 0.4;
const CROWN_BASE = CROWN_Z - CROWN_H;

const VS = `#version 300 es
in vec3 aLocal;
in vec3 aNormal;
in float aPart;
in vec3 aOffset;
in float aScale;
in float aTint;
uniform mat4 uMatrix;
out vec3 vNormal;
out float vPart;
out float vTint;
out float vZ;
out float vWorldZ;
void main() {
  vNormal = aNormal;
  vPart = aPart;
  vTint = aTint;
  vZ = aLocal.z;
  vec3 world = aOffset + aLocal * aScale;
  vWorldZ = world.z;
  gl_Position = uMatrix * vec4(world, 1.0);
}`;

const FS = `#version 300 es
precision highp float;
in vec3 vNormal;
in float vPart;
in float vTint;
in float vZ;
in float vWorldZ;
${LIGHT_GLSL}
out vec4 outColor;
void main() {
  float d = dot(normalize(vNormal), uSun);
  if (vPart > 0.5) {
    outColor = vec4(applyLight(${glVec3('#6b4f35')} * (0.75 + 0.25 * max(d, 0.0)), vWorldZ), 1.0);
    return;
  }
  vec3 crown = vTint < 0.5 ? ${glVec3('#8fae62')} : (vTint < 1.5 ? ${glVec3('#6f8f4a')} : ${glVec3('#5a7b40')});
  // thresholds relative to flat ground (daylight: 0.55 and 0.15, as in 029)
  float rel = d - uShadeFlat;
  float band = rel > ${glf(0.55 - Math.SQRT1_2)} ? 1.0 : (rel > ${glf(0.15 - Math.SQRT1_2)} ? 0.86 : 0.72);
  // underside in its own shade: 0.78 at the crown base, 1 from two thirds up
  float under = mix(0.78, 1.0, smoothstep(${glf(CROWN_BASE)}, 0.75, vZ));
  outColor = vec4(applyLight(crown * band * under, vWorldZ), 1.0);
}`;

/**
 * Unit tree, 1 m tall: an ellipsoid crown from z 0.2 to 1 (radius 0.36) with
 * smooth normals, and a square trunk up to 0.3. Triangles wind CCW seen from
 * outside.
 */
export function treeGeometry() {
  const local: number[] = [];
  const normal: number[] = [];
  const part: number[] = [];
  const push = (p: number[], n: number[], k: number) => {
    local.push(...p);
    normal.push(...n);
    part.push(k);
  };
  // ring 0 = top pole, ring RINGS = bottom pole
  const vert = (ring: number, seg: number) => {
    const phi = (ring / RINGS) * Math.PI;
    const th = (seg / SEG) * 2 * Math.PI;
    const ux = Math.sin(phi) * Math.cos(th), uy = Math.sin(phi) * Math.sin(th), uz = Math.cos(phi);
    const p = [CROWN_R * ux, CROWN_R * uy, CROWN_Z + CROWN_H * uz];
    // ellipsoid normal: gradient of (x/R)² + (y/R)² + (z/H)²
    const n = [ux / CROWN_R, uy / CROWN_R, uz / CROWN_H];
    const len = Math.hypot(n[0], n[1], n[2]);
    return { p, n: n.map((x) => x / len) };
  };
  const tri = (a: ReturnType<typeof vert>, b: ReturnType<typeof vert>, c: ReturnType<typeof vert>) => {
    push(a.p, a.n, 0);
    push(b.p, b.n, 0);
    push(c.p, c.n, 0);
  };
  for (let r = 0; r < RINGS; r++) {
    for (let s = 0; s < SEG; s++) {
      const a = vert(r, s), b = vert(r + 1, s), c = vert(r + 1, s + 1), d = vert(r, s + 1);
      if (r > 0) tri(a, b, d); // the top ring's quad collapses to one triangle
      if (r < RINGS - 1) tri(d, b, c); // likewise the bottom ring's
    }
  }
  const tr = 0.06, th = 0.3;
  for (let s = 0; s < 4; s++) {
    const a0 = (s / 4) * 2 * Math.PI, a1 = ((s + 1) / 4) * 2 * Math.PI, am = (a0 + a1) / 2;
    const n = [Math.cos(am), Math.sin(am), 0];
    const p0 = [tr * Math.cos(a0), tr * Math.sin(a0)], p1 = [tr * Math.cos(a1), tr * Math.sin(a1)];
    push([p0[0], p0[1], 0], n, 1); push([p1[0], p1[1], 0], n, 1); push([p1[0], p1[1], th], n, 1);
    push([p0[0], p0[1], 0], n, 1); push([p1[0], p1[1], th], n, 1); push([p0[0], p0[1], th], n, 1);
  }
  return {
    local: new Float32Array(local),
    normal: new Float32Array(normal),
    part: new Float32Array(part),
    count: part.length,
  };
}

const TREE_UNIFORMS = ['uMatrix', ...LIGHT_UNIFORM_NAMES] as const;

export class TreeProgram {
  private readonly gl: WebGL2RenderingContext;
  private readonly program: WebGLProgram;
  private readonly vao: WebGLVertexArrayObject;
  private readonly buffers: WebGLBuffer[];
  private readonly count: number;
  private readonly instances: number;
  private readonly loc: Record<(typeof TREE_UNIFORMS)[number], WebGLUniformLocation | null>;

  /** offsets: x, y, z per tree (scene metres); scale: tree height in metres. */
  constructor(gl: WebGL2RenderingContext, offsets: Float32Array, scale: number) {
    this.gl = gl;
    this.program = compileProgram(gl, VS, FS);
    const geo = treeGeometry();
    this.instances = offsets.length / 3;
    const scales = new Float32Array(this.instances);
    const tints = new Float32Array(this.instances);
    for (let i = 0; i < this.instances; i++) {
      // ±20 % size variation and three greens, deterministic per index
      scales[i] = scale * (0.8 + 0.4 * ((i * 0.6180339887) % 1));
      tints[i] = Math.floor(((i * 0.7548776662) % 1) * 3);
    }
    this.vao = gl.createVertexArray()!;
    gl.bindVertexArray(this.vao);
    this.buffers = [
      floatAttrib(gl, this.program, 'aLocal', geo.local, 3),
      floatAttrib(gl, this.program, 'aNormal', geo.normal, 3),
      floatAttrib(gl, this.program, 'aPart', geo.part, 1),
      floatAttrib(gl, this.program, 'aOffset', offsets, 3, 1),
      floatAttrib(gl, this.program, 'aScale', scales, 1, 1),
      floatAttrib(gl, this.program, 'aTint', tints, 1, 1),
    ];
    gl.bindVertexArray(null);
    this.count = geo.count;
    this.loc = uniformLocations(gl, this.program, TREE_UNIFORMS);
  }

  draw(matrix: Float32Array, light: SceneLight): void {
    if (this.instances === 0) return;
    const gl = this.gl;
    gl.useProgram(this.program);
    gl.uniformMatrix4fv(this.loc.uMatrix, false, matrix);
    setLightUniforms(gl, this.loc, light);
    gl.bindVertexArray(this.vao);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, this.count, this.instances);
    gl.bindVertexArray(null);
  }

  dispose(): void {
    const gl = this.gl;
    for (const b of this.buffers) gl.deleteBuffer(b);
    gl.deleteVertexArray(this.vao);
    gl.deleteProgram(this.program);
  }
}
