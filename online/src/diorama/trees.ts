/**
 * 029 D9 — tree positions: a jittered grid over the block, kept where the
 * mask says wood and not water. Spacing comes from the count cap (desktop
 * 3500, phone 1700). No trees above 20 km (032 QA, was 10 km): smaller ones
 * would be under a pixel.
 */
const MAX_TREE_SIDE_METERS = 20_000;

/** mulberry32: small seeded PRNG, so a story gets the same forest every time. */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function placeTrees(
  mask: Uint8ClampedArray,
  size: number,
  sideMeters: number,
  maxCount: number,
  seed: number,
): Array<[number, number]> {
  if (sideMeters > MAX_TREE_SIDE_METERS) return [];
  const n = Math.floor(Math.sqrt(maxCount)); // n² ≤ maxCount
  const rand = rng(seed);
  const out: Array<[number, number]> = [];
  for (let gy = 0; gy < n; gy++) {
    for (let gx = 0; gx < n; gx++) {
      const u = (gx + rand()) / n;
      const v = (gy + rand()) / n;
      const px = Math.min(size - 1, Math.floor(u * size));
      const py = Math.min(size - 1, Math.floor(v * size));
      const i = (py * size + px) * 4;
      if (mask[i + 1] > 0 && mask[i] === 0) out.push([u, v]);
    }
  }
  return out;
}
