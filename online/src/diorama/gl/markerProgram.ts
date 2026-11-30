/**
 * 032 — spot poles: one instanced draw of the pole mesh per frame, blended
 * (translucent base and pole) after the opaque scene, without depth writes.
 */
import { compileProgram, floatAttrib, glVec3, uniformLocations } from './glUtils';
import { LIGHT_GLSL, LIGHT_UNIFORM_NAMES, setLightUniforms, type SceneLight } from './light';
import { markerMesh } from './markerMesh';

export interface MarkerInstance {
  /** Foot of the pole, scene metres. */
  p: readonly [number, number, number];
  /** Pole height, scene metres. */
  size: number;
  /** 0 = full colour, 1 = paper (era fade). */
  fade: number;
}

/** Floats per instance: x, y, z, size, fade. */
const INST = 5;

const VS = `#version 300 es
in vec3 aPos;
in vec3 aNormal;
in vec4 aColor;
in vec3 aAt;
in float aSize;
in float aFade;
uniform mat4 uMatrix;
out vec3 vNormal;
out vec4 vColor;
out float vFade;
out float vZ;
void main() {
  vec3 world = aAt + aPos * aSize;
  vNormal = aNormal;
  vColor = aColor;
  vFade = aFade;
  vZ = world.z;
  gl_Position = uMatrix * vec4(world, 1.0);
}`;

export const MARKER_FS = `#version 300 es
precision highp float;
in vec3 vNormal;
in vec4 vColor;
in float vFade;
in float vZ;
${LIGHT_GLSL}
const vec3 PAPER = ${glVec3('#f3ead8')};
out vec4 outColor;
void main() {
  float d = dot(normalize(vNormal), uSun);
  float band = d >= uShadeFlat - 0.05 ? 1.0 : (d > 0.0 ? 0.86 : 0.72);
  vec3 col = mix(vColor.rgb * band, PAPER, vFade);
  outColor = vec4(applyLight(col, vZ), vColor.a * (1.0 - 0.5 * vFade));
}`;

export function packInstances(list: readonly MarkerInstance[]): Float32Array {
  const data = new Float32Array(list.length * INST);
  list.forEach((m, k) => data.set([m.p[0], m.p[1], m.p[2], m.size, m.fade], k * INST));
  return data;
}

const MARKER_UNIFORMS = ['uMatrix', ...LIGHT_UNIFORM_NAMES] as const;
const INST_ATTRIBS: Array<[string, number, number]> = [['aAt', 3, 0], ['aSize', 1, 3], ['aFade', 1, 4]];

export class MarkerProgram {
  private readonly gl: WebGL2RenderingContext;
  private readonly program: WebGLProgram;
  private readonly vao: WebGLVertexArrayObject;
  private readonly buffers: WebGLBuffer[];
  private readonly instBuf: WebGLBuffer;
  private readonly count: number;
  private readonly loc: Record<(typeof MARKER_UNIFORMS)[number], WebGLUniformLocation | null>;
  private instances = 0;
  private written: readonly MarkerInstance[] | null = null;

  constructor(gl: WebGL2RenderingContext) {
    this.gl = gl;
    this.program = compileProgram(gl, VS, MARKER_FS);
    const mesh = markerMesh();
    this.count = mesh.pos.length / 3;
    this.vao = gl.createVertexArray()!;
    gl.bindVertexArray(this.vao);
    this.buffers = [
      floatAttrib(gl, this.program, 'aPos', mesh.pos, 3),
      floatAttrib(gl, this.program, 'aNormal', mesh.normal, 3),
      floatAttrib(gl, this.program, 'aColor', mesh.color, 4),
    ];
    this.instBuf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instBuf);
    for (const [name, size, off] of INST_ATTRIBS) {
      const loc = gl.getAttribLocation(this.program, name);
      if (loc < 0) continue;
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, INST * 4, off * 4);
      gl.vertexAttribDivisor(loc, 1);
    }
    gl.bindVertexArray(null);
    this.loc = uniformLocations(gl, this.program, MARKER_UNIFORMS);
  }

  /** `list` is compared by reference: a new list is uploaded before drawing. */
  draw(matrix: Float32Array, light: SceneLight, list: readonly MarkerInstance[]): void {
    const gl = this.gl;
    if (list !== this.written) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.instBuf);
      gl.bufferData(gl.ARRAY_BUFFER, packInstances(list), gl.DYNAMIC_DRAW);
      this.instances = list.length;
      this.written = list;
    }
    if (this.instances === 0) return;
    gl.useProgram(this.program);
    gl.uniformMatrix4fv(this.loc.uMatrix, false, matrix);
    setLightUniforms(gl, this.loc, light);
    // translucent: blend over what is drawn, keep the depth buffer for the routes
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.bindVertexArray(this.vao);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, this.count, this.instances);
    gl.bindVertexArray(null);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }

  dispose(): void {
    const gl = this.gl;
    for (const b of this.buffers) gl.deleteBuffer(b);
    gl.deleteBuffer(this.instBuf);
    gl.deleteVertexArray(this.vao);
    gl.deleteProgram(this.program);
  }
}
