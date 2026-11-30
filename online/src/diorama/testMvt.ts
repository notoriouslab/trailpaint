/**
 * Minimal Mapbox Vector Tile encoder for tests (030 T1): square polygons,
 * polylines and points (033) in tile coordinates 0..4096, with string,
 * boolean or number properties.
 */
import Pbf from 'pbf';

type Prop = string | boolean | number;

export type TestFeature =
  | { kind: string; box: [number, number, number, number]; props?: Record<string, Prop> }
  | { kind: string; line: Array<[number, number]>; props?: Record<string, Prop> }
  | { kind: string; point: [number, number]; props?: Record<string, Prop> };

const zigzag = (n: number) => (n << 1) ^ (n >> 31);
const command = (id: number, count: number) => (count << 3) | id;

function geometry(f: TestFeature): number[] {
  if ('point' in f) return [command(1, 1), zigzag(f.point[0]), zigzag(f.point[1])];
  if ('box' in f) {
    const [x0, y0, x1, y1] = f.box;
    return [
      command(1, 1), zigzag(x0), zigzag(y0),
      command(2, 3), zigzag(x1 - x0), 0, 0, zigzag(y1 - y0), zigzag(x0 - x1), 0,
      command(7, 1),
    ];
  }
  const out = [command(1, 1), zigzag(f.line[0][0]), zigzag(f.line[0][1]), command(2, f.line.length - 1)];
  for (let i = 1; i < f.line.length; i++) {
    out.push(zigzag(f.line[i][0] - f.line[i - 1][0]), zigzag(f.line[i][1] - f.line[i - 1][1]));
  }
  return out;
}

export function encodeTile(layers: Record<string, TestFeature[]>): ArrayBuffer {
  const pbf = new Pbf();
  for (const [name, feats] of Object.entries(layers)) {
    const keys: string[] = [];
    const values: Prop[] = [];
    const index = <T,>(list: T[], v: T) => {
      const i = list.indexOf(v);
      return i >= 0 ? i : list.push(v) - 1;
    };
    const tags = feats.map((f) => {
      const t: number[] = [];
      for (const [k, v] of Object.entries({ kind: f.kind, ...f.props })) t.push(index(keys, k), index(values, v));
      return t;
    });
    pbf.writeMessage(3, (_: unknown, p: Pbf) => {
      p.writeVarintField(15, 2);
      p.writeStringField(1, name);
      feats.forEach((f, i) => {
        p.writeMessage(2, (_f: unknown, q: Pbf) => {
          q.writePackedVarint(2, tags[i]);
          q.writeVarintField(3, 'box' in f ? 3 : 'point' in f ? 1 : 2); // 3 polygon, 2 linestring, 1 point
          q.writePackedVarint(4, geometry(f));
        }, null);
      });
      for (const k of keys) p.writeStringField(3, k);
      for (const v of values) {
        p.writeMessage(4, (_v: unknown, q: Pbf) => {
          if (typeof v === 'boolean') q.writeBooleanField(7, v);
          else if (typeof v === 'number') q.writeDoubleField(3, v);
          else q.writeStringField(1, v);
        }, null);
      }
      p.writeVarintField(5, 4096);
    }, null);
  }
  const bytes = pbf.finish();
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}
