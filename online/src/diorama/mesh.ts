/**
 * 029 D7/D8 — the terrain block as a triangle mesh.
 *
 * Scene axes: x east, y north, z up, metres; the block is centred on x = y = 0.
 * Height grid row j runs north to south and column i west to east, so vertex
 * (i, j) sits at x = −side/2 + i·cell, y = side/2 − j·cell with
 * cell = side / (grid − 1), and z = h × exag.
 *
 * Vertex layout (grid² + 8·grid + 4):
 *   [0, grid²)            surface, row-major
 *   then 4 walls N, E, S, W, each: grid top vertices, then grid bottom vertices
 *   then 4 bottom-face vertices
 * Walls copy the surface edge so they can carry their own horizontal normals.
 * All triangles wind counter-clockwise seen from outside the block.
 */
export interface TerrainMesh {
  positions: Float32Array;
  normals: Float32Array;
  indices: Uint32Array;
}

export function buildTerrainMesh(
  heights: Float32Array,
  grid: number,
  sideMeters: number,
  exag: number,
  baseZ: number,
): TerrainMesh {
  const G = grid;
  const cell = sideMeters / (G - 1);
  const half = sideMeters / 2;
  const nVerts = G * G + 8 * G + 4;
  const positions = new Float32Array(nVerts * 3);
  const normals = new Float32Array(nVerts * 3);
  const indices = new Uint32Array(((G - 1) * (G - 1) * 2 + 4 * (G - 1) * 2 + 2) * 3);
  const zAt = (i: number, j: number) => heights[j * G + i] * exag;
  const xAt = (i: number) => -half + i * cell;
  const yAt = (j: number) => half - j * cell;

  let v = 0;
  const put = (x: number, y: number, z: number, nx: number, ny: number, nz: number) => {
    positions[v * 3] = x;
    positions[v * 3 + 1] = y;
    positions[v * 3 + 2] = z;
    normals[v * 3] = nx;
    normals[v * 3 + 1] = ny;
    normals[v * 3 + 2] = nz;
    return v++;
  };

  // surface: normal from the exaggerated slope; one-sided differences on the edges
  for (let j = 0; j < G; j++) {
    for (let i = 0; i < G; i++) {
      const i0 = Math.max(0, i - 1), i1 = Math.min(G - 1, i + 1);
      const j0 = Math.max(0, j - 1), j1 = Math.min(G - 1, j + 1);
      const dzdx = (zAt(i1, j) - zAt(i0, j)) / ((i1 - i0) * cell);
      const dzdy = (zAt(i, j0) - zAt(i, j1)) / ((j1 - j0) * cell); // north = −j
      const len = Math.hypot(dzdx, dzdy, 1);
      put(xAt(i), yAt(j), zAt(i, j), -dzdx / len, -dzdy / len, 1 / len);
    }
  }

  let t = 0;
  const tri = (a: number, b: number, c: number) => {
    indices[t++] = a;
    indices[t++] = b;
    indices[t++] = c;
  };

  // surface quads: (i,j) NW, (i+1,j) NE, (i,j+1) SW, (i+1,j+1) SE
  for (let j = 0; j < G - 1; j++) {
    for (let i = 0; i < G - 1; i++) {
      const nw = j * G + i, ne = nw + 1, sw = nw + G, se = sw + 1;
      tri(nw, sw, ne);
      tri(ne, sw, se);
    }
  }

  // walls: each runs along an edge so that "left to right seen from outside"
  // is the order of `edge`; top row first, then bottom row
  const walls: Array<{ edge: Array<[number, number]>; n: [number, number] }> = [
    { edge: range(G).map((k) => [G - 1 - k, 0]), n: [0, 1] }, // north, seen from the north: east → west
    { edge: range(G).map((k) => [G - 1, G - 1 - k]), n: [1, 0] }, // east: south → north
    { edge: range(G).map((k) => [k, G - 1]), n: [0, -1] }, // south: west → east
    { edge: range(G).map((k) => [0, k]), n: [-1, 0] }, // west: north → south
  ];
  for (const { edge, n } of walls) {
    const top = v;
    for (const [i, j] of edge) put(xAt(i), yAt(j), zAt(i, j), n[0], n[1], 0);
    const bottom = v;
    for (const [i, j] of edge) put(xAt(i), yAt(j), baseZ, n[0], n[1], 0);
    for (let k = 0; k < G - 1; k++) {
      // seen from outside: top-left, bottom-left, top-right, bottom-right
      tri(top + k, bottom + k, top + k + 1);
      tri(top + k + 1, bottom + k, bottom + k + 1);
    }
  }

  // bottom face, seen from below
  const b0 = put(-half, half, baseZ, 0, 0, -1);
  const b1 = put(half, half, baseZ, 0, 0, -1);
  const b2 = put(half, -half, baseZ, 0, 0, -1);
  const b3 = put(-half, -half, baseZ, 0, 0, -1);
  tri(b0, b1, b2);
  tri(b0, b2, b3);

  return { positions, normals, indices };
}

function range(n: number): number[] {
  return Array.from({ length: n }, (_, k) => k);
}

/** Vertex kinds in meshAux(). */
export const KIND_SURFACE = 0;
export const KIND_WALL = 1;
export const KIND_BOTTOM = 2;

/**
 * Per-vertex (kind, a, b) matching buildTerrainMesh's layout:
 * surface (0, u, v) with u east and v south; wall (1, t, 0) with t = 1 on the
 * top edge and 0 at the base (strata lines); bottom (2, 0, 0).
 */
export function meshAux(grid: number): Float32Array {
  const G = grid;
  const out = new Float32Array((G * G + 8 * G + 4) * 3);
  let k = 0;
  for (let j = 0; j < G; j++) {
    for (let i = 0; i < G; i++) {
      out[k++] = KIND_SURFACE;
      out[k++] = i / (G - 1);
      out[k++] = j / (G - 1);
    }
  }
  for (let w = 0; w < 4; w++) {
    for (const t of [1, 0]) {
      for (let q = 0; q < G; q++) {
        out[k++] = KIND_WALL;
        out[k++] = t;
        out[k++] = 0;
      }
    }
  }
  for (let q = 0; q < 4; q++) {
    out[k++] = KIND_BOTTOM;
    out[k++] = 0;
    out[k++] = 0;
  }
  return out;
}
