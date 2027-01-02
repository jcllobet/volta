import { LANE, START, END, station, offset, world, section, sections } from './plan.js';

export function network(pack) {
  const lines = pack.lines('edge'), nodes = pack.get('nodes'), edges = pack.get('edges');
  const id = pack.head.names.indexOf('La Rambla') + 1;
  if (!id) return { lines, nodes, edges };
  const changes = new Map(), moved = new Map(), E = edges.slice();
  for (let e = 0; e < lines.n; e++) {
    const k = e * 8;
    if (edges[k + 2] !== id && edges[k + 2] !== 0) continue;
    const p = lines.of(e), a = station(p[0], p[1]), b = station(p.at(-2), p.at(-1));
    if (edges[k + 2] !== id) {
      if (Math.abs(a - 790) < 2 && Math.abs(b - 790) < 2 && Math.abs(offset(p[0], p[1])) < 12) E[k + 3] = 8;
      continue;
    }
    if (Math.min(a, b) > END || Math.max(a, b) < START || Math.abs(b - a) < 1) continue;
    const side = edges[k + 3] === 8 ? 0 : Math.sign(a - b), q = [];
    const stops = sections.map(v => v.s).filter(s => s > Math.min(a, b) + .1 && s < Math.max(a, b) - .1);
    if (a > b) stops.reverse();
    for (const s of [a, ...stops, b]) {
      const { centre, half } = section(s);
      if (s < START || s > END) q.push(...(s === a ? p.slice(0, 2) : p.slice(-2)));
      else q.push(...world(s, centre + side * (half + LANE / 2)));
    }
    changes.set(e, q);
    moved.set(E[k], q.slice(0, 2)); moved.set(E[k + 1], q.slice(-2));
    if (side) { E[k + 5] = LANE * 10; E[k + 7] = 20; }
  }
  if (!changes.size) return { lines, nodes, edges };
  const N = nodes.slice();
  for (const [v, point] of moved) N.set(point, 2 * v);
  const at = lines.at.slice();
  for (let e = 0; e < lines.n; e++) at[e + 1] = at[e] + (changes.get(e)?.length / 2 || lines.at[e + 1] - lines.at[e]);
  const xy = new Float32Array(at.at(-1) * 2);
  const result = { n: lines.n, at, xy, of: e => xy.subarray(at[e] * 2, at[e + 1] * 2) };
  for (let e = 0; e < lines.n; e++) {
    const out = result.of(e);
    out.set(changes.get(e) || lines.of(e));
    const start = moved.get(E[e * 8]), end = moved.get(E[e * 8 + 1]);
    if (start) out.set(start); if (end) out.set(end, out.length - 2);
  }
  return { lines: result, nodes: N, edges: E };
}
