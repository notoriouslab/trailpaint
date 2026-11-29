/**
 * 031 D3 — buildings: one instanced unit box per building, cream walls and
 * roof in banded light with a 1 px ink line along every edge.
 */
import { RELIEF_INK } from '../../core/terrain/relief';
import { compileProgram, floatAttrib, glVec3, uniformLocations } from './glUtils';
import { LIGHT_GLSL, LIGHT_UNIFORM_NAMES, setLightUniforms, type SceneLight } from './light';

/** Floats per building in Scene.buildings: cx, cy, zBase, w, d, angle, h. */
export const BUILDING_STRIDE = 7;

const VS = `#version 300 es
in vec3 aLocal;
in vec3 aNormal;
in vec2 aFace;
in vec3 aCenter;
in vec3 aSize;
in float aAngle;
uniform mat4 uMatrix;
out vec3 vNormal;
out vec2 vFace;
out float vZ;
void main() {
  float c = cos(aAngle), s = sin(aAngle);
  vec2 p = aLocal.xy * aSize.xy;
  vec3 world = vec3(aCenter.xy + vec2(p.x * c - p.y * s, p.x * s + p.y * c), aCenter.z + aLocal.z * aSize.z);
  vNormal = vec3(aNormal.x * c - aNormal.y * s, aNormal.x * s + aNormal.y * c, aNormal.z);
  vFace = aFace;
  vZ = world.z;
  gl_Position = uMatrix * vec4(world, 1.0);
}`;

export const BUILDING_FS = `#version 300 es
precision highp float;
in vec3 vNormal;
in vec2 vFace;
in float vZ;
${LIGHT_GLSL}
const vec3 WALL = ${glVec3('#efe6d2')};
const vec3 INK = ${glVec3(RELIEF_INK)};
out vec4 outColor;
void main() {
  // derivatives first: none may sit inside a branch
  float edge = min(min(vFace.x, 1.0 - vFace.x), min(vFace.y, 1.0 - vFace.y));
  float fe = fwidth(edge);
  float d = dot(normalize(vNormal), uSun);
  float band = d >= uShadeFlat - 0.05 ? 1.0 : (d > 0.0 ? 0.86 : 0.72);
  vec3 col = WALL * band;
  float ink = fe > 0.0 ? (1.0 - clamp(edge / fe, 0.0, 1.0)) * 0.7 : 0.0;
  col = mix(col, INK, ink);
  outColor = vec4(applyLight(col, vZ), 1.0);
}`;

/**
 * Unit box: x, y in −0.5..0.5, z in 0..1; four walls and a roof (no floor),
 * 30 vertices, CCW seen from outside. aFace is the 0..1 position on the face.
 */
export function boxGeometry() {
  const local: number[] = [];
  const normal: number[] = [];
  const face: number[] = [];
  const quad = (corners: number[][], n: number[]) => {
    // corners in CCW order seen from outside: (0,0) (1,0) (1,1) (0,1) on the face
    const uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
    for (const k of [0, 1, 2, 0, 2, 3]) {
      local.push(...corners[k]);
      normal.push(...n);
      face.push(...uv[k]);
    }
  };
  const h = 0.5;
  quad([[-h, -h, 0], [h, -h, 0], [h, -h, 1], [-h, -h, 1]], [0, -1, 0]); // south
  quad([[h, -h, 0], [h, h, 0], [h, h, 1], [h, -h, 1]], [1, 0, 0]); // east
  quad([[h, h, 0], [-h, h, 0], [-h, h, 1], [h, h, 1]], [0, 1, 0]); // north
  quad([[-h, h, 0], [-h, -h, 0], [-h, -h, 1], [-h, h, 1]], [-1, 0, 0]); // west
  quad([[-h, -h, 1], [h, -h, 1], [h, h, 1], [-h, h, 1]], [0, 0, 1]); // roof
  return { local: new Float32Array(local), normal: new Float32Array(normal), face: new Float32Array(face), count: local.length / 3 };
}

const BUILDING_UNIFORMS = ['uMatrix', ...LIGHT_UNIFORM_NAMES] as const;

export class BuildingProgram {
  private readonly gl: WebGL2RenderingContext;
  private readonly program: WebGLProgram;
  private readonly vao: WebGLVertexArrayObject;
  private readonly buffers: WebGLBuffer[];
  private readonly count: number;
  private readonly instances: number;
  private readonly loc: Record<(typeof BUILDING_UNIFORMS)[number], WebGLUniformLocation | null>;

  /** buildings: BUILDING_STRIDE floats each, scene metres. */
  constructor(gl: WebGL2RenderingContext, buildings: Float32Array) {
    this.gl = gl;
    this.program = compileProgram(gl, VS, BUILDING_FS);
    const geo = boxGeometry();
    this.instances = buildings.length / BUILDING_STRIDE;
    const center = new Float32Array(this.instances * 3);
    const size = new Float32Array(this.instances * 3);
    const angle = new Float32Array(this.instances);
    for (let i = 0; i < this.instances; i++) {
      const o = i * BUILDING_STRIDE;
      center.set([buildings[o], buildings[o + 1], buildings[o + 2]], i * 3);
      size.set([buildings[o + 3], buildings[o + 4], buildings[o + 6]], i * 3);
      angle[i] = buildings[o + 5];
    }
    this.vao = gl.createVertexArray()!;
    gl.bindVertexArray(this.vao);
    this.buffers = [
      floatAttrib(gl, this.program, 'aLocal', geo.local, 3),
      floatAttrib(gl, this.program, 'aNormal', geo.normal, 3),
      floatAttrib(gl, this.program, 'aFace', geo.face, 2),
      floatAttrib(gl, this.program, 'aCenter', center, 3, 1),
      floatAttrib(gl, this.program, 'aSize', size, 3, 1),
      floatAttrib(gl, this.program, 'aAngle', angle, 1, 1),
    ];
    gl.bindVertexArray(null);
    this.count = geo.count;
    this.loc = uniformLocations(gl, this.program, BUILDING_UNIFORMS);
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
