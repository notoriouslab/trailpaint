import { describe, it, expect } from 'vitest';
import { buildTerrainMesh, type TerrainMesh } from './mesh';

const G = 8;
const SIDE = 700; // cell = side / (G − 1) = 100 m

function heights(fn: (i: number, j: number) => number): Float32Array {
  const h = new Float32Array(G * G);
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) h[j * G + i] = fn(i, j);
  return h;
}

const vec = (a: Float32Array, k: number) => [a[k * 3], a[k * 3 + 1], a[k * 3 + 2]];

/** z component of the face normal (b − a) × (c − a). */
function faceNormal(m: TerrainMesh, t: number): number[] {
  const [a, b, c] = [0, 1, 2].map((q) => vec(m.positions, m.indices[t * 3 + q]));
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
}

const surfaceTris = (G - 1) * (G - 1) * 2;
const wallTris = 4 * (G - 1) * 2;

describe('buildTerrainMesh (D7, D8)', () => {
  const flat = buildTerrainMesh(heights(() => 50), G, SIDE, 2, -100);

  it('has grid² + 8 × grid + 4 vertices and in-range indices', () => {
    expect(flat.positions.length / 3).toBe(G * G + 8 * G + 4);
    expect(flat.normals.length).toBe(flat.positions.length);
    const n = flat.positions.length / 3;
    for (const i of flat.indices) expect(i).toBeLessThan(n);
    expect(flat.indices.length / 3).toBe(surfaceTris + wallTris + 2);
  });

  it('puts row 0 north (+y), column 0 west (−x), z = h × exag', () => {
    // vertex 0 = north-west corner
    expect(vec(flat.positions, 0)).toEqual([-SIDE / 2, SIDE / 2, 100]);
    // last surface vertex = south-east corner
    expect(vec(flat.positions, G * G - 1)).toEqual([SIDE / 2, -SIDE / 2, 100]);
  });

  it('winds every surface triangle counter-clockwise seen from above', () => {
    for (let t = 0; t < surfaceTris; t++) expect(faceNormal(flat, t)[2]).toBeGreaterThan(0);
  });

  it('faces every wall triangle outward and the bottom down', () => {
    for (let t = surfaceTris; t < surfaceTris + wallTris; t++) {
      const n = faceNormal(flat, t);
      const k = flat.indices[t * 3];
      const [x, y] = vec(flat.positions, k);
      // outward = pointing away from the block centre
      expect(n[0] * x + n[1] * y).toBeGreaterThan(0);
      expect(Math.abs(n[2])).toBeLessThan(1e-6);
    }
    for (let t = surfaceTris + wallTris; t < surfaceTris + wallTris + 2; t++) {
      expect(faceNormal(flat, t)[2]).toBeLessThan(0);
    }
  });

  it('gives walls horizontal outward normals (north wall y > 0)', () => {
    const base = G * G;
    for (let k = base; k < base + 8 * G; k++) {
      const [nx, ny, nz] = vec(flat.normals, k);
      const [x, y] = vec(flat.positions, k);
      expect(nz).toBe(0);
      expect(nx * x + ny * y).toBeGreaterThan(0);
    }
    // the first wall block is the north wall
    expect(vec(flat.normals, base)).toEqual([0, 1, 0]);
  });

  it('wall bottoms sit at baseZ', () => {
    const zs = new Set<number>();
    for (let k = G * G; k < G * G + 8 * G + 4; k++) zs.add(flat.positions[k * 3 + 2]);
    expect(zs.has(-100)).toBe(true);
    expect(Math.min(...zs)).toBe(-100);
  });

  it('tilts the normal west on an east-rising slope (no mirroring)', () => {
    const m = buildTerrainMesh(heights((i) => i * 10), G, SIDE, 1, -100);
    const [nx, ny, nz] = vec(m.normals, 3 * G + 3);
    expect(nx).toBeLessThan(0);
    expect(ny).toBeCloseTo(0);
    expect(nz).toBeGreaterThan(0);
  });

  it('tilts the normal south on a north-rising slope', () => {
    // row j grows southward, so north-rising = height falls with j
    const m = buildTerrainMesh(heights((_i, j) => (G - j) * 10), G, SIDE, 1, -100);
    expect(vec(m.normals, 3 * G + 3)[1]).toBeLessThan(0);
  });

  it('steepens normals with exaggeration (z component smaller at 4×)', () => {
    const h = heights((i) => i * 30);
    const n1 = vec(buildTerrainMesh(h, G, SIDE, 1, -100).normals, 3 * G + 3)[2];
    const n4 = vec(buildTerrainMesh(h, G, SIDE, 4, -100).normals, 3 * G + 3)[2];
    expect(n4).toBeLessThan(n1);
  });

  it('uses one-sided differences on the edges (no NaN, same slope)', () => {
    const m = buildTerrainMesh(heights((i) => i * 10), G, SIDE, 1, -100);
    const edge = vec(m.normals, 0);
    const inner = vec(m.normals, 3 * G + 3);
    for (let q = 0; q < 3; q++) expect(edge[q]).toBeCloseTo(inner[q], 6);
  });
});
