/**
 * 029 D8/D9 — the terrain block: banded Lambert on paper / wood / water
 * colours from the land mask, contour lines from true heights, strata lines
 * on the side walls and an ink line round the top edge.
 * 030 D2/D3 — rivers and roads from the line texture, an ink shoreline and
 * hand-drawn ripples on open water.
 */
import { BAND_EDGES, RELIEF_INK } from '../../core/terrain/relief';
import { BAND_BRIGHTNESS } from '../lighting';
import type { TerrainMesh } from '../mesh';
import { compileProgram, floatAttrib, glf, glVec3, uniformLocations } from './glUtils';
import { LIGHT_GLSL, LIGHT_UNIFORM_NAMES, setLightUniforms, type SceneLight } from './light';

const PAPER = '#f4ecd8';
const WOOD = '#c9d6a3';
const WATER = '#a9c8d4';
const WALL = '#b89a74';
const ROAD = '#8a7d6b';
const RIVER = '#7fa6b8';
// 033 D6: rail ink, darker than roads
const RAIL = '#3b3632';

const VS = `#version 300 es
in vec3 aPos;
in vec3 aNormal;
in vec3 aAux;
uniform mat4 uMatrix;
uniform float uExag;
out vec3 vNormal;
out vec3 vAux;
out float vH;
out float vZ;
void main() {
  vNormal = aNormal;
  vAux = aAux;
  vH = aPos.z / uExag;
  vZ = aPos.z;
  gl_Position = uMatrix * vec4(aPos, 1.0);
}`;

// highp: contour fract() of heights in metres breaks at mediump on phones
export const TERRAIN_FS = `#version 300 es
precision highp float;
in vec3 vNormal;
in vec3 vAux;
in float vH;
in float vZ;
uniform sampler2D uMask;
uniform sampler2D uLines;
uniform float uContourMinor;
uniform float uContourMajor;
out vec4 outColor;
${LIGHT_GLSL}
const vec3 PAPER = ${glVec3(PAPER)};
const vec3 WOOD = ${glVec3(WOOD)};
const vec3 WATER = ${glVec3(WATER)};
const vec3 WALL = ${glVec3(WALL)};
const vec3 INK = ${glVec3(RELIEF_INK)};
const vec3 ROAD = ${glVec3(ROAD)};
const vec3 RIVER = ${glVec3(RIVER)};
const vec3 RAIL = ${glVec3(RAIL)};

// 1 on a 1 px wide line where x crosses an integer, 0 elsewhere. The
// derivative w = fwidth(x) is taken by the caller outside any branch:
// derivatives inside non-uniform control flow are undefined on some GPUs.
float lineAt(float x, float w) {
  if (w <= 0.0) return 0.0;
  return 1.0 - clamp(abs(fract(x + 0.5) - 0.5) / w, 0.0, 1.0);
}

// shade is the unclamped dot(n, sun): backlit slopes stay negative, so a
// low sun still reaches the darkest band (031 D4)
float band(float shade) {
  float d = shade - uShadeFlat;
  if (d >= ${glf(BAND_EDGES[0])}) return ${glf(BAND_BRIGHTNESS[0])};
  if (d >= ${glf(BAND_EDGES[1])}) return ${glf(BAND_BRIGHTNESS[1])};
  if (d >= ${glf(BAND_EDGES[2])}) return ${glf(BAND_BRIGHTNESS[2])};
  return ${glf(BAND_BRIGHTNESS[3])};
}

float hash(vec2 c, vec2 k, float s) {
  return fract(sin(dot(c, k)) * s);
}

// short wavy stroke in some 80 × 80 cells of open water (030 D3)
float ripple(vec2 uv, float w) {
  vec2 cell = floor(uv * 80.0);
  vec2 f = fract(uv * 80.0);
  if (hash(cell, vec2(12.9898, 78.233), 43758.5453) >= 0.35) return 0.0;
  float cx = 0.25 + 0.5 * hash(cell, vec2(39.3468, 11.1357), 24634.6345);
  float cy = 0.25 + 0.5 * hash(cell, vec2(73.156, 52.235), 13758.5453);
  if (abs(f.x - cx) >= 0.25 || w <= 0.0) return 0.0;
  float y = cy + 0.08 * sin((f.x - cx) * 6.2832);
  return 1.0 - clamp(abs(f.y - y) / w, 0.0, 1.0);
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
  // mipmapped and filtered lookups, like derivatives, stay outside branches
  vec4 m = texture(uMask, uv);
  vec3 lines = texture(uLines, uv).rgb;
  float fw = fwidth(m.r);
  float wRipple = fwidth(uv.y * 80.0);
  vec3 col;
  if (kind < 0.5) {
    vec3 base = m.r > 0.5 ? WATER : (m.g > 0.5 ? WOOD : PAPER);
    col = base * band(dot(n, uSun));
    float ink = 0.0;
    if (vH > 0.5) {
      // same thinning as the 2D layer: minor lines only where at least 6 px apart, major 3 px
      float minorA = wMinor < 1.0 / 6.0 ? lineAt(fMinor, wMinor) * 0.12 : 0.0;
      float majorA = wMajor < 1.0 / 3.0 ? lineAt(fMajor, wMajor) * 0.30 : 0.0;
      ink = max(minorA, majorA);
    }
    col = mix(col, INK, ink);
    if (m.r > 0.9) col = mix(col, RIVER, ripple(uv, wRipple) * 0.5);
    col = mix(col, RIVER, lines.g * 0.8);
    col = mix(col, ROAD, lines.r * 0.55);
    col = mix(col, RAIL, lines.b * 0.75);
    // shoreline: where the filtered water mask crosses one half
    float shore = fw > 0.0 ? 1.0 - clamp(abs(m.r - 0.5) / fw, 0.0, 1.0) : 0.0;
    ink = shore * 0.6;
    if (fe > 0.0) ink = max(ink, (1.0 - clamp(edge / fe, 0.0, 1.0)) * 0.85);
    col = applyLight(mix(col, INK, ink), vZ);
  } else if (kind < 1.5) {
    float light = 0.82 + 0.18 * clamp(dot(n, uSun) + 0.3, 0.0, 1.0);
    col = mix(WALL, WALL * 0.78, lineAt(strata, wStrata) * 0.7) * light;
    if (ft > 0.0) col = mix(col, INK, (1.0 - clamp((1.0 - t) / ft, 0.0, 1.0)) * 0.85);
    col *= uTint; // walls: tint only, the mist lies on the ground
  } else {
    col = WALL * 0.6 * uTint;
  }
  outColor = vec4(col, 1.0);
}`;

const TERRAIN_UNIFORMS = ['uMatrix', 'uExag', 'uMask', 'uLines', 'uContourMinor', 'uContourMajor', ...LIGHT_UNIFORM_NAMES] as const;
type TerrainUniform = (typeof TERRAIN_UNIFORMS)[number];

export interface TerrainUniforms {
  matrix: Float32Array;
  exag: number;
  contourMinor: number;
  contourMajor: number;
  light: SceneLight;
}

export class TerrainProgram {
  private readonly gl: WebGL2RenderingContext;
  private readonly program: WebGLProgram;
  private readonly vao: WebGLVertexArrayObject;
  private readonly buffers: WebGLBuffer[] = [];
  private readonly texture: WebGLTexture;
  private readonly lineTexture: WebGLTexture;
  private readonly count: number;
  private readonly loc: Record<TerrainUniform, WebGLUniformLocation | null>;

  constructor(
    gl: WebGL2RenderingContext,
    mesh: TerrainMesh,
    aux: Float32Array,
    mask: Uint8ClampedArray | null,
    maskSize: number,
    lines: Uint8Array | null,
    lineSize: number,
  ) {
    this.gl = gl;
    this.program = compileProgram(gl, VS, TERRAIN_FS);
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
    // linear: the shoreline is drawn where the filtered water value crosses 0.5;
    // colours still pick wood / water with a > 0.5 threshold
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    // roads (R), rivers (G) and rail (B, 033 D6), same orientation as the mask; mipmapped so
    // thin lines do not shimmer when the whole block is on screen
    this.lineTexture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.lineTexture);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    const ls = lines ? lineSize : 1;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, ls, ls, 0, gl.RGB, gl.UNSIGNED_BYTE, lines ?? new Uint8Array([0, 0, 0]));
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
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
    setLightUniforms(gl, this.loc, u.light);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.uniform1i(this.loc.uMask, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.lineTexture);
    gl.uniform1i(this.loc.uLines, 1);
    gl.bindVertexArray(this.vao);
    gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_INT, 0);
    gl.bindVertexArray(null);
  }

  dispose(): void {
    const gl = this.gl;
    for (const b of this.buffers) gl.deleteBuffer(b);
    gl.deleteTexture(this.texture);
    gl.deleteTexture(this.lineTexture);
    gl.deleteVertexArray(this.vao);
    gl.deleteProgram(this.program);
  }
}
