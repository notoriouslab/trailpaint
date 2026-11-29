/**
 * 029 D8/D9 — the terrain block: banded Lambert on paper / wood / water
 * colours from the land mask, contour lines from true heights, strata lines
 * on the side walls and an ink line round the top edge.
 */
import { BAND_EDGES, RELIEF_INK, SHADE_FLAT } from '../../core/terrain/relief';
import { BAND_BRIGHTNESS, sunVector } from '../lighting';
import type { TerrainMesh } from '../mesh';
import { compileProgram, floatAttrib, glf, glVec3, uniformLocations } from './glUtils';

const PAPER = '#f4ecd8';
const WOOD = '#c9d6a3';
const WATER = '#a9c8d4';
const WALL = '#b89a74';

const VS = `#version 300 es
in vec3 aPos;
in vec3 aNormal;
in vec3 aAux;
uniform mat4 uMatrix;
uniform float uExag;
out vec3 vNormal;
out vec3 vAux;
out float vH;
void main() {
  vNormal = aNormal;
  vAux = aAux;
  vH = aPos.z / uExag;
  gl_Position = uMatrix * vec4(aPos, 1.0);
}`;

// highp: contour fract() of heights in metres breaks at mediump on phones
const FS = `#version 300 es
precision highp float;
in vec3 vNormal;
in vec3 vAux;
in float vH;
uniform sampler2D uMask;
uniform float uContourMinor;
uniform float uContourMajor;
out vec4 outColor;

// the sun never moves: a constant, not a uniform
const vec3 SUN = ${glVec3(sunVector())};
const vec3 PAPER = ${glVec3(PAPER)};
const vec3 WOOD = ${glVec3(WOOD)};
const vec3 WATER = ${glVec3(WATER)};
const vec3 WALL = ${glVec3(WALL)};
const vec3 INK = ${glVec3(RELIEF_INK)};

// 1 on a 1 px wide line where x crosses an integer, 0 elsewhere. The
// derivative w = fwidth(x) is taken by the caller outside any branch:
// derivatives inside non-uniform control flow are undefined on some GPUs.
float lineAt(float x, float w) {
  if (w <= 0.0) return 0.0;
  return 1.0 - clamp(abs(fract(x + 0.5) - 0.5) / w, 0.0, 1.0);
}

float band(float shade) {
  float d = shade - ${glf(SHADE_FLAT)};
  if (d >= ${glf(BAND_EDGES[0])}) return ${glf(BAND_BRIGHTNESS[0])};
  if (d >= ${glf(BAND_EDGES[1])}) return ${glf(BAND_BRIGHTNESS[1])};
  if (d >= ${glf(BAND_EDGES[2])}) return ${glf(BAND_BRIGHTNESS[2])};
  return ${glf(BAND_BRIGHTNESS[3])};
}

void main() {
  vec3 n = normalize(vNormal);
  float kind = vAux.x;
  vec2 uv = vAux.yz;
  float t = vAux.y;
  // all derivatives up front, before any branch
  float fMinor = vH / uContourMinor;
  float fMajor = vH / uContourMajor;
  float wMinor = fwidth(fMinor);
  float wMajor = fwidth(fMajor);
  float edge = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
  float fe = fwidth(edge);
  float strata = t * 10.0;
  float wStrata = fwidth(strata);
  float ft = fwidth(t);
  vec3 col;
  if (kind < 0.5) {
    vec4 m = texture(uMask, uv);
    vec3 base = m.r > 0.5 ? WATER : (m.g > 0.5 ? WOOD : PAPER);
    col = base * band(clamp(dot(n, SUN), 0.0, 1.0));
    float ink = 0.0;
    if (vH > 0.5) {
      // same thinning as the 2D layer: minor lines only where at least 6 px apart, major 3 px
      float minorA = wMinor < 1.0 / 6.0 ? lineAt(fMinor, wMinor) * 0.12 : 0.0;
      float majorA = wMajor < 1.0 / 3.0 ? lineAt(fMajor, wMajor) * 0.30 : 0.0;
      ink = max(minorA, majorA);
    }
    if (fe > 0.0) ink = max(ink, (1.0 - clamp(edge / fe, 0.0, 1.0)) * 0.85);
    col = mix(col, INK, ink);
  } else if (kind < 1.5) {
    float light = 0.82 + 0.18 * clamp(dot(n, SUN) + 0.3, 0.0, 1.0);
    col = mix(WALL, WALL * 0.78, lineAt(strata, wStrata) * 0.7) * light;
    if (ft > 0.0) col = mix(col, INK, (1.0 - clamp((1.0 - t) / ft, 0.0, 1.0)) * 0.85);
  } else {
    col = WALL * 0.6;
  }
  outColor = vec4(col, 1.0);
}`;

const TERRAIN_UNIFORMS = ['uMatrix', 'uExag', 'uMask', 'uContourMinor', 'uContourMajor'] as const;
type TerrainUniform = (typeof TERRAIN_UNIFORMS)[number];

export interface TerrainUniforms {
  matrix: Float32Array;
  exag: number;
  contourMinor: number;
  contourMajor: number;
}

export class TerrainProgram {
  private readonly gl: WebGL2RenderingContext;
  private readonly program: WebGLProgram;
  private readonly vao: WebGLVertexArrayObject;
  private readonly buffers: WebGLBuffer[] = [];
  private readonly texture: WebGLTexture;
  private readonly count: number;
  private readonly loc: Record<TerrainUniform, WebGLUniformLocation | null>;

  constructor(gl: WebGL2RenderingContext, mesh: TerrainMesh, aux: Float32Array, mask: Uint8ClampedArray | null, maskSize: number) {
    this.gl = gl;
    this.program = compileProgram(gl, VS, FS);
    this.vao = gl.createVertexArray()!;
    gl.bindVertexArray(this.vao);
    this.buffers.push(
      floatAttrib(gl, this.program, 'aPos', mesh.positions, 3),
      floatAttrib(gl, this.program, 'aNormal', mesh.normals, 3),
      floatAttrib(gl, this.program, 'aAux', aux, 3),
    );
    const ibuf = gl.createBuffer()!;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
    this.buffers.push(ibuf);
    gl.bindVertexArray(null);
    this.count = mesh.indices.length;

    // land mask: row 0 = north (v = 0), as rasterizeMask writes it
    this.texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    const size = mask ? maskSize : 1;
    const data = mask ? new Uint8Array(mask.buffer, mask.byteOffset, mask.byteLength) : new Uint8Array([0, 0, 0, 255]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    this.loc = uniformLocations(gl, this.program, TERRAIN_UNIFORMS);
  }

  draw(u: TerrainUniforms): void {
    const gl = this.gl;
    gl.useProgram(this.program);
    gl.uniformMatrix4fv(this.loc.uMatrix, false, u.matrix);
    gl.uniform1f(this.loc.uExag, u.exag);
    gl.uniform1f(this.loc.uContourMinor, u.contourMinor);
    gl.uniform1f(this.loc.uContourMajor, u.contourMajor);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.uniform1i(this.loc.uMask, 0);
    gl.bindVertexArray(this.vao);
    gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_INT, 0);
    gl.bindVertexArray(null);
  }

  dispose(): void {
    const gl = this.gl;
    for (const b of this.buffers) gl.deleteBuffer(b);
    gl.deleteTexture(this.texture);
    gl.deleteVertexArray(this.vao);
    gl.deleteProgram(this.program);
  }
}
