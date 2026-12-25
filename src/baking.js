// Works out the street of one cell in the real game: parked cars, everything with meta.place, trees and plants. tools/bake.mjs calls it; the ride never loads it.
import { CELL, packTrees, packPlants } from './pack.js';
import { CAT } from './models/index.js';
import { KINDS } from './clutter/index.js';
import { Placer } from './placing.js';
import { Props } from './props.js';
import { project } from './data.js';
import { cellOf } from './pack.js';
let extras = null; const sizes = id => CAT[id]?.meta.place || KINDS[id]?.place, LIST = [...Object.values(CAT).map(m => m.meta), ...Object.values(KINDS)].filter(m => m?.place?.size).sort((a, b) => (a.place.order ?? 50) - (b.place.order ?? 50) || (a.id < b.id ? -1 : 1));
/** done: the cells whose street counts as worked out; the cell itself is not among them. Returns the text of its file. */
export async function bake(G, cx, cz, done) {
  const { cells: C, props, streets: S } = G, x = (cx + .5) * CELL, z = (cz + .5) * CELL, t0 = performance.now(); extras ??= await fetch('./data/extras.json').then(r => r.json()); C.reach = 1; C.steady = true; C.clear(); C.baked = new Set(done); await C.whole(x, z, 1); const t1 = performance.now(), c = C.live.get(cx + '_' + cz), around = [...C.live.values()].filter(q => q.state === 'ready').sort((a, b) => a.cx - b.cx || a.cz - b.cz);
  const X = Object.fromEntries(Object.entries(extras).map(([k, L]) => [k, L.filter(q => { const [a, b] = project(q[0], q[1]); return cellOf(a) === cx && cellOf(b) === cz; })])), P = new Placer(props, c, around); props.X = X; const L = props.layout(c, X, G.ground.road.edges.get(c.key) || []); P.ready(L, around.flatMap(q => G.ground.road.nodes.get(q.key) || []), sizes); L.things = {}; L.rows = P.rows(); const t2 = performance.now();
  for (const m of LIST) L.things[m.id] = P.place(m.id, m.place); const t3 = performance.now(), all = {}; for (const q of around) { const M = q === c ? L : q.L; for (const k in M) if (Array.isArray(M[k])) (all[k] ??= []).push(...M[k]); } for (const k of ['cafe_set', 'pub_front']) all[k] = L[k] || []; // tubs and box trees go with the cell's own tables
  c.around = around; const g = props.green.layout(c, around.flatMap(q => q.K.tree), all), plants = g.plants.filter(q => cellOf(q[1]) === cx && cellOf(q[2]) === cz); c.around = null;
  return { text: JSON.stringify({ layout: Props.pack(L, cx, cz), green: { trees: packTrees(g.trees), plants: packPlants(plants, cx, cz) } }), ms: [t1 - t0, t2 - t1, t3 - t2, performance.now() - t3].map(Math.round), n: [L.rows.length, Object.values(L.things).reduce((a, l) => a + l.length, 0), g.trees.length, plants.length] };
}
