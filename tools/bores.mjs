import fs from 'node:fs';
import { pack, project, unproject } from './pack.mjs';
import { unpack, heightOf } from '../src/land-grid.js';
import { Bore, SIZE } from '../src/tunnel/bore.js';
import { HAND } from '../src/tunnel/bores.js';
import { findBores } from '../src/tunnel/find.js';

globalThis.self ??= globalThis;
const { Streets } = await import('../src/streets.js'), { SLAB, overhang, stray } = await import('../src/tunnel/overhang.js');
const source = process.argv[2]; if (!source) throw new Error('Usage: node tools/bores.mjs osm.json');
const root = new URL('../', import.meta.url), S = new Streets(pack('streets'), {});
const grid = await unpack(JSON.parse(fs.readFileSync(new URL('public/data/land.json', root)))), ground = (x, z) => heightOf(grid, x, z);

const LONG = 420, SLIM = 7, PATH = 1.6;
/** MOST: metres a ramp takes where there is room; LEAST: the steepest one; JOIN: an open stretch shorter than this between two covers stays down there as well; DEEP: how far under the street a road lies at most that was dug from above (LiDAR of the ICGC: 5 to 9 m on Ronda de Dalt); MEET: how far an end may lie from the node of a street; CAR: the last rank that cars use; FAR_END: how far an end may lie from the street that runs on from it. */
const MOST = 76, LEAST = 42, JOIN = 92, DEEP = 8.5, MEET = 4, CAR = 7, SHORTEST = 9, FAR_END = 16;
/** From the middle to the wall and how much of that the raised edge takes, by lanes. */
const WIDTH = { 1: [2.7, .2], 2: [3.9, .3], 3: [5.2, .4], 4: [6.6, .4] };
const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), metres = L => L.slice(1).reduce((s, p, i) => s + gap(p, L[i]), 0);
const near = ([x, z], L) => { let best = { d: Infinity, s: 0 }, s = 0; for (let i = 1; i < L.length; i++) { const [a, b] = L[i - 1], dx = L[i][0] - a, dz = L[i][1] - b, l = Math.hypot(dx, dz) || 1e-6, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (l * l))), d = Math.hypot(x - a - dx * t, z - b - dz * t); if (d < best.d) best = { d, s: s + t * l }; s += l; } return best; };

const ways = JSON.parse(fs.readFileSync(source)).elements.filter(e => e.type === 'way' && e.tags?.tunnel && !['no', 'building_passage'].includes(e.tags.tunnel) && e.tags.highway !== 'service');
const made = HAND.map(o => o.way.map(([lon, lat]) => project(lat, lon)));
const arcs = [], out = new Map(), into = new Map(), put = (M, k, v) => { if (!M.has(k)) M.set(k, []); M.get(k).push(v); };
const add = q => { q.m = metres(q.line); arcs.push(q); put(out, q.from, q); put(into, q.to, q); return q; };
const lineOf = (e, turned) => { const p = S.pts.of(e), L = []; for (let i = 0; i < p.length; i += 2) L.push([p[i], p[i + 1]]); return turned ? L.reverse() : L; };
for (let e = 0; e < S.n; e++) if (S.rank[e] <= CAR) { add({ from: S.a[e], to: S.b[e], e, line: lineOf(e) }); if (!S.one[e]) add({ from: S.b[e], to: S.a[e], e, turned: true, line: lineOf(e, true) }); }
const cells = new Map(), cell = (x, z) => `${Math.floor(x / 20)},${Math.floor(z / 20)}`; for (const v of new Set([...out.keys(), ...into.keys()])) put(cells, cell(S.nodes[v * 2], S.nodes[v * 2 + 1]), v);
const meets = ([x, z]) => { let best = null, bd = MEET; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const v of cells.get(cell(x + i * 20, z + j * 20)) ?? []) { const d = gap([x, z], [S.nodes[v * 2], S.nodes[v * 2 + 1]]); if (d < bd) { bd = d; best = v; } } return best; };
const open = v => typeof v === 'number', link = q => /_link/.test(q.kind || ''), bearing = (L, end) => { const p = end ? L.at(-2) : L[0], q = end ? L.at(-1) : L[1]; return Math.atan2(q[0] - p[0], p[1] - q[1]); }, turn = (p, q) => { const d = Math.abs(bearing(p.line, true) - bearing(q.line, false)) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; };
const uses = new Map(); for (const w of ways) for (const n of w.nodes) uses.set(n, (uses.get(n) || 0) + 1);
for (const w of ways) {
  const line = w.geometry.map(p => project(p.lat, p.lon)), nodes = [...w.nodes]; if (w.tags.oneway === '-1') { line.reverse(); nodes.reverse(); }
  if (line.every(p => made.some(L => near(p, L).d < 7))) continue;
  const one = ['yes', '1', 'true', '-1'].includes(w.tags.oneway) || /motorway|_link/.test(w.tags.highway) && w.tags.oneway !== 'no', lanes = Math.max(1, Math.min(4, +(w.tags.lanes ?? (/_link/.test(w.tags.highway) ? 1 : 2))));
  for (const end of [0, 1]) {
    const p = end ? line.at(-1) : line[0]; if (uses.get(end ? nodes.at(-1) : nodes[0]) > 1 || meets(p) !== null) continue;
    const q = { line }, L = arcs.filter(o => !o.under && gap(end ? o.line[0] : o.line.at(-1), p) < FAR_END && (end ? turn(q, o) : turn(o, q)) < .5).sort((a, b) => gap(end ? a.line[0] : a.line.at(-1), p) - gap(end ? b.line[0] : b.line.at(-1), p))[0]; if (L) end ? line.push(L.line[0]) : line.unshift(L.line.at(-1));
  }
  const marks = nodes.map((n, i) => i === 0 || i === nodes.length - 1 || uses.get(n) > 1 ? i : -1).filter(i => i >= 0), more = line.length - nodes.length, lead = more && meets(line[0]) !== null && gap(line[0], project(w.geometry[w.tags.oneway === '-1' ? w.geometry.length - 1 : 0].lat, w.geometry[w.tags.oneway === '-1' ? w.geometry.length - 1 : 0].lon)) > .01 ? 1 : 0; const place = (i, k) => k === 0 ? 0 : k === marks.length - 1 ? line.length - 1 : i + lead, at = (i, k) => meets(line[place(i, k)]) ?? 'o' + nodes[i];
  for (let k = 1; k < marks.length; k++) add({ from: at(marks[k - 1], k - 1), to: at(marks[k], k), under: true, one, lanes, name: w.tags.name || w.tags['tunnel:name'] || '', kind: w.tags.highway, limit: +w.tags.maxspeed || 0, id: w.id, line: line.slice(place(marks[k - 1], k - 1), place(marks[k], k) + 1) });
}
const back = q => arcs.some(o => o !== q && o.e === q.e && q.e !== undefined && o.from === q.to && o.to === q.from);

const taken = new Set(), follow = (q, step) => { const L = (step > 0 ? out.get(q.to) : into.get(q.from))?.filter(o => o.under && !taken.has(o) && link(o) === link(q) && o.one === q.one) ?? [], score = o => (o.name === q.name ? 0 : 1) + (step > 0 ? turn(q, o) : turn(o, q)); return L.sort((a, b) => score(a) - score(b))[0]; };
const runs = [], collect = seeds => { for (const q of seeds) { if (taken.has(q)) continue; const L = [q]; taken.add(q); for (let n; !open(L.at(-1).to) && (n = follow(L.at(-1), 1));) { taken.add(n); L.push(n); } for (let n; !open(L[0].from) && (n = follow(L[0], -1));) { taken.add(n); L.unshift(n); } runs.push({ arcs: L, from: L[0].from, to: L.at(-1).to, one: q.one, slip: link(q), lanes: Math.max(...L.map(o => o.lanes)), name: L.find(o => o.name)?.name || '' }); } };
const under = arcs.filter(q => q.under); collect(under.filter(q => !link(q)).sort((a, b) => b.m - a.m)); collect(under.filter(link).sort((a, b) => b.m - a.m));
const lineFrom = L => L.flatMap((q, i) => i ? q.line.slice(1) : q.line);
/** Streets other than q itself that begin or end at v: then it is a junction. */
const plain = (v, one) => { const a = new Set((into.get(v) ?? []).map(q => q.e ?? 'u' + q.id)), b = new Set((out.get(v) ?? []).map(q => q.e ?? 'u' + q.id)); return one ? a.size === 1 && b.size === 1 : new Set([...a, ...b]).size === 2; };
/** The street before (step -1) or behind (step 1) a place, the one that runs on straightest. */
const street = (v, step, q) => (step < 0 ? into.get(v) : out.get(v))?.filter(o => !o.under && (!q || (step < 0 ? turn(o, q) : turn(q, o)) < (q.under ? .9 : .5))).sort((a, b) => step < 0 ? turn(a, q) - turn(b, q) : turn(q, a) - turn(q, b))[0];

/** The slip roads that leave a great road or join it at v, between its pieces p and q: [{ v, q, kind }]; null if another kind of street meets it there. */
function slips(v, p, q) {
  const L = []; for (const [M, kind] of [[into, 'into'], [out, 'from']]) for (const o of M.get(v) ?? []) { if (o === p || o === q || o.under && link(o)) continue; if (o.under || !S.one[o.e] || S.w[o.e] > SLIM || (kind === 'into' ? turn(o, q) : turn(p, o)) > .6) return null; L.push({ v, q: o, kind }); }
  return L;
}
/** Makes one bore of r and the next cover of its road, if an open stretch shorter than limit lies between them and nothing but slip roads meets it there, or not even those (sides: false). only: the one cover that may follow. */
function joined(r, limit, only, sides = false) {
  if (!open(r.to) || r.gone) return false; let v = r.to, m = 0; const L = [], met = [];
  while (m < limit) {
    const q = street(v, 1, L.at(-1) ?? r.arcs.at(-1)), next = m > 0 && runs.find(o => o !== r && !o.gone && o.from === v && o.slip === r.slip && o.one === r.one);
    if (next && (only && next !== only || open(next.to) && !street(next.to, 1, next.arcs.at(-1)) || limit > JOIN && !open(next.to))) return false;
    if (next) { if (sides) met.push(...slips(v, L.at(-1), next.arcs[0]) ?? []); r.sides = [...r.sides ?? [], ...met, ...next.sides ?? []]; r.arcs.push(...L, ...next.arcs); r.to = next.to; r.lanes = Math.max(r.lanes, next.lanes); return next.gone = true; }
    const here = q && sides ? slips(v, L.at(-1) ?? r.arcs.at(-1), q) : []; if (!q || !plain(v, r.one) && v !== r.to && !(sides && here)) return false; met.push(...here ?? []); L.push(q); m += q.m; v = q.to;
  }
  return false;
}
for (const r of runs) while (joined(r, JOIN));
/** Roads that stay in their cutting from one cover to the next over up to SUNK metres, their slip roads too (LiDAR: 4 to 13 m under the street all along). The others come up in the city too. */
const SUNKEN = /^Ronda de Dalt$/, SUNK = 660;
for (const r of runs) if (!r.slip && SUNKEN.test(r.name)) while (joined(r, SUNK, null, true));
for (const r of runs) if (!r.gone) r.sides = r.sides?.filter(({ v, q, kind }) => { const t = runs.find(t => t.slip && !t.gone && (kind === 'into' ? t.to === q.from : t.from === q.to)); if (!t) return true; kind === 'into' ? (t.arcs.push(q), t.to = v) : (t.arcs.unshift(q), t.from = v); return false; });

/** GREAT: the roads that come first. Their ramps are long and round, for fast cars. BORED: those that go through a hill, as deep as it takes. */
const BORED = /^(Túnel de Vallvidrera|Carretera de Miramar)/, GREAT = /^(Ronda|Gran Via|Avinguda|Passeig|Carretera|Túnel de Vallvidrera)/, done = [], skipped = [], name = r => r.name || 'Túnel', whole = r => r.arcs.reduce((s, q) => s + q.m, 0);
const skip = (r, why) => skipped.push([name(r), Math.round(whole(r)), why, r.arcs[r.arcs.length >> 1].line[0].map(Math.round).join()]);
const round = v => +v.toFixed(1);
for (const v of new Set(runs.filter(r => !r.gone && r.slip && open(r.from)).map(r => into.get(r.from)?.find(q => !q.under)?.from))) {
  const ahead = [...out.get(v) ?? []], [p, other] = into.get(v) ?? []; if (ahead.length !== 2 || other || !p || ahead.some(q => q.under || S.w[q.e] > SLIM)) continue;
  const L = ahead.sort((a, b) => turn(p, a) - turn(p, b)).map(q => [runs.find(r => !r.gone && r.slip && r.from === q.to), q]); if (L.some(([r]) => !r)) continue;
  for (const [r, q] of L) { r.arcs.unshift(q); r.from = v; r.lead = q.m; } L[1][0].twin = L[0][0];
}
/** Where two slip roads share a street that leads nowhere else: at a crossing the one going down begins on its right half, and the one coming up ends on the other. SHARE: metres from the middle of the street to the middle of each. */
const CROSSINGS = [{ where: 'Ronda del Mig at Rambla del Brasil', at: [-3465, 849] }], SHARE = 2.2;
for (const { where, at } of CROSSINGS) {
  const v = meets(at), one = new Set(); if (v === null) { console.warn(`No crossing for ${where}. Have the streets there changed?`); continue; }
  for (const down of [true, false]) {
    const next = (w, M) => (M.get(w) ?? []).filter(q => !q.under && !one.has(q.e)), far = [[v, []]]; let found = null; for (const [w, L] of far) { const r = L.length && runs.find(r => !r.gone && r.slip && (down ? r.from : r.to) === w); if (r) { found = [r, L]; break; } if (L.length < 3 && L.reduce((s, q) => s + q.m, 0) < 90) for (const q of next(w, down ? out : into)) if (!L.some(p => p.e === q.e)) far.push([down ? q.to : q.from, down ? [...L, q] : [q, ...L]]); }
    if (!found) continue; const [r, L] = found, long = L.reduce((s, q) => s + q.m, 0), own = down ? L.at(-1).m : L[0].m; let s = 0; const moved = L.map(q => { const from = s; s += q.m; let m = from; const line = q.line.map((p, i, K) => { if (i) m += gap(K[i - 1], p); const a = K[Math.max(0, i - 1)], b = K[Math.min(K.length - 1, i + 1)], l = gap(a, b) || 1, k = SHARE * Math.min(1, (down ? long - m : m) / own); return [p[0] - (b[1] - a[1]) / l * k, p[1] + (b[0] - a[0]) / l * k]; }); return { ...q, line }; });
    for (let i = 1; i < moved.length; i++) { const a = moved[i - 1].line, b = moved[i].line, mid = a.at(-1).map((c, k) => (c + b[0][k]) / 2); a[a.length - 1] = mid; b[0] = mid; }
    if (down) { r.arcs.unshift(...moved); r.from = v; } else { r.arcs.push(...moved); r.to = v; } r.crossing = down ? [1, 0] : [0, 1]; r.lead = long;
  }
}
/** Half of the open stretch to the next tunnel of the same road, which needs a ramp there too. */
const between = (v, step, q) => { let d = 0, e = q; while (d < 2 * MOST + 10) { const n = street(v, step, e); if (!n) return Infinity; d += n.m; v = step < 0 ? n.from : n.to; e = n; if (runs.some(r => !r.gone && !r.slip && (step < 0 ? r.to : r.from) === v)) return d / 2 - 3; } return Infinity; };
function entry(r, main, kind) {
  const first = r.arcs[0], last = r.arcs.at(-1), [half, kerb] = WIDTH[r.lanes]; let line = lineFrom(r.arcs); const o = { half, kerb, lanes: r.lanes, one: r.one, ...(!r.slip && GREAT.test(name(r)) ? { round: 30 } : {}), ...(BORED.test(name(r)) ? {} : { deep: DEEP }), over: new Set(r.arcs.map(q => q.e).filter(e => e !== undefined)) };
  const reach = (v, step, q) => { const RAMP = Math.min(MOST, between(v, step, q)); let e = street(v, step, q), d = 0; const extra = []; while (e && d + e.m < RAMP + 4) { const far = step < 0 ? e.from : e.to; if (!plain(far, r.one)) break; const n = street(far, step, e); if (!n) break; extra.push(e); d += e.m; e = n; } if (!e) return null; const room = d + e.m - 2, ramp = Math.min(RAMP, Math.max(room, Math.min(d + 1, RAMP))); return { e, extra, d, keep: round(Math.max(0, d + e.m - ramp)), more: round(Math.max(0, LEAST - Math.min(ramp, d + e.m)) + d) }; };
  if (r.crossing) { Object.assign(o, { half: 1.9, kerb: .1, crossing: r.crossing }); if (kind === 'from') o.late = round(r.lead); else o.early = round(r.lead); } else if (kind !== 'from') { const q = reach(r.from, -1, first); if (!q) return null; for (const e of q.extra) o.over.add(e.e); line = [...q.extra.reverse().flatMap(e => e.line.slice(0, -1)), ...line]; o.start = q.keep; o.early = round(q.more + (r.lead ?? 0)); o.down = q.e; }
  if (kind !== 'into' && !r.crossing) { const q = reach(r.to, 1, last); if (!q) return null; for (const e of q.extra) o.over.add(e.e); line = [...line, ...q.extra.flatMap(e => e.line.slice(1))]; o.stop = q.keep; o.late = q.more; o.up = q.e; }
  if (main) { const clear = main.half + half + .5, L = kind === 'from' ? line : [...line].reverse(), M = lineFrom([{ line: main.line }]); let k = 0; const fine = L.slice(1).flatMap((p, i) => { const n = Math.ceil(gap(p, L[i]) / 2); return Array.from({ length: n }, (_, j) => [L[i][0] + (p[0] - L[i][0]) * j / n, L[i][1] + (p[1] - L[i][1]) * j / n]); }).concat([L.at(-1)]); while (k < fine.length && near(fine[k], M).d < clear) k++; if (k > fine.length - 4) return beside({ ...o, line }, kind); const own = fine.slice(k); line = kind === 'from' ? own : own.reverse(); }
  return { ...o, line };
}

/** LONGEST: metres of a slip road that runs beside the main one. Its tunnel ends before both roads are apart, so it parts from it in the open and climbs all along the street behind. */
const LONGEST = 160, beside = (o, kind) => { const [keep, e] = kind === 'from' ? ['stop', o.up] : ['start', o.down]; return { ...o, [keep]: round(Math.max(4, e.m - LONGEST)), loose: kind }; };
/** Where slip road b parts from its main bore: { M, leaves, side, rim, nose }. */
const parting = b => b.forks[0] ?? {};
const make = (o, from, into) => new Bore({ id: '', name: '', ...o }, o.down ? o.down.line : [], o.line, o.up ? o.up.line : [], ground, from, into);
const steep = b => { let m = 0; for (let s = 1; s < b.long - 1; s += 2) m = Math.max(m, Math.abs(b.slope(s))); return m; };
/** Covers that are not worth a ramp, by street: a few metres under a house, where trees and parked cars stand over the ramps, and one in the harbour that would lie under water. There the street stays on the ground. */
const FLOODED = ["Moll d'Espanya"], FEW = ['Carrer de Joan Oliver', 'Carrer de Coll'];
const lay = r => {
  if ([...FLOODED, ...FEW].includes(name(r))) { skip(r, FEW.includes(name(r)) ? 'stays on the ground' : 'would be under water'); return; }
  if (!open(r.from) || !open(r.to)) { skip(r, 'an end leads nowhere'); return; }
  const m = whole(r), o = m < SHORTEST ? null : entry(r); if (!o) { skip(r, 'no street before or behind it'); return; }
  try { o.bore = make(o); } catch (e) { skip(r, e.message); return; }
  done.push(Object.assign(o, { r, name: name(r), m })); return o;
};

const crosses = (a, b, c, d) => { const side = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b); };
const holds = ([x, z], h) => { let s = 0; for (let i = 0; i < 4; i++) { const [a, b] = h[i], [u, w] = h[(i + 1) % 4], v = Math.sign((u - a) * (z - b) - (w - b) * (x - a)); if (!v) continue; if (!s) s = v; else if (v !== s) return false; } return true; };
/** Metres of ramp k (0 down, 1 up) of bore b that lie in the way of cars of other streets; great: how much a metre of a great road counts; mine: the streets that belong to it. */
function blocked(b, k, mine, great = 1) {
  const i = b.ends.length < 2 ? 0 : k, [from, to] = b.ends[i], L = b.steps(from, to); let n = 0;
  for (let j = 1; j < L.length; j++) {
    const beneath = ground(...b.at(L[j])) - b.floor(L[j]) > SIZE.clear + SLAB, yaw = b.yaw(L[j]), o = b.half + SIZE.wall, h = [b.at(L[j - 1], -o), b.at(L[j - 1], o), b.at(L[j], o), b.at(L[j], -o)], x = (h[0][0] + h[2][0]) / 2, z = (h[0][1] + h[2][1]) / 2;
    for (const g of S.grid.near(x, z, o + 9)) { const [e, x1, z1, x2, z2] = S.segs[g]; if (mine.has(e) || S.rank[e] > 8) continue; const l = Math.hypot(x2 - x1, z2 - z1); if (beneath && Math.abs((x2 - x1) * Math.sin(yaw) - (z2 - z1) * Math.cos(yaw)) > .8 * l && Math.abs((x1 - x) * (z2 - z1) - (z1 - z) * (x2 - x1)) > CLEAR_OF * l) continue; const w = Math.max(.6, Math.min(S.one[e] ? SINGLE : Infinity, S.w[e] / 2 - 1.1)), nx = -(z2 - z1) / l * w, nz = (x2 - x1) / l * w; if ([-1, 0, 1].some(q => { const p = [x1 + nx * q, z1 + nz * q], r = [x2 + nx * q, z2 + nz * q]; return holds(p, h) || holds(r, h) || h.some((c, m) => crosses(c, h[(m + 1) % 4], p, r)); })) { n += (L[j] - L[j - 1]) * (S.rank[e] <= 3 ? great : 1); break; } }
  }
  return n;
}
const own = o => new Set([o, o.from, o.into].filter(Boolean).flatMap(q => [q.down?.e, q.up?.e, ...q.over]));
/** How long the open cutting at end k of o is. */
const cutting = (o, k) => o.bore.ends[o.bore.ends.length < 2 ? 0 : k].reduce((a, b) => b - a);
/** The mouth of o at end k moved by so many metres towards its middle, with a ramp of that length. The roof begins where it does in the city as long as there is room for the ramp before it; the rest is an open cutting. */
const moved = (o, k, move, ramp) => { const [keep, more] = k ? ['stop', 'late'] : ['start', 'early'], length = cutting(o, k) - move, dip = o.dip ? [...o.dip] : [0, 1].map(i => o.bore.ends.length < 2 ? ramp : cutting(o, i)); dip[k] = ramp; return { [keep]: round(o[keep] + move), [more]: round(o[more] + Math.max(0, ramp - length)), dip: dip.map(round) }; };
/** Has b no room for a ramp, or next to no roof? */
const stunted = b => !parting(b).leaves && b.a < 5 || (!b.main || parting(b).leaves) && b.b > b.long - 5 || b.b - b.a < 6;
/** The narrowest bend of its last metres at end k, as a radius. */
const sharp = (b, k) => { let r = Infinity; for (let s = 6; s < 110; s += 3) { const m = k ? b.long - s : s, d = b.yaw(m + 6) - b.yaw(m - 6); r = Math.min(r, 12 / Math.max(1e-4, Math.abs(Math.atan2(Math.sin(d), Math.cos(d))))); } return r; };
/** SINGLE: metres to either side of the middle that the cars of a one-way street need, for they drive in the middle. CLEAR_OF: how far the middle of a street that runs along must lie from that of the cutting below it, so that an opening is left; SWIFT: the narrowest bend for fast cars. */
const SINGLE = 1.5, CLEAR_OF = 3, SWIFT = 80;
/** A slip road opens the wall of its main bore, so each try gets a main bore of its own. */
const remake = (o, more) => make({ ...o, ...more }, o.from && remake(o.from, {}), o.into && remake(o.into, {}));
function settle(o, k) {
  const keep = k ? 'stop' : 'start', mine = own(o), great = GREAT.test(o.name ?? name(o.r)) && !o.from && !o.into ? 1 : 6, was = blocked(o.bore, k, mine, great); if (!was) return 0;
  let best = { cost: was * 4, n: was };

  const e = (k ? o.up : o.down), mate = done.find(q => q !== o && (k ? q.down : q.up)?.e === e.e), least = mate ? e.m - mate[k ? 'start' : 'stop'] + 6 : 0;
  const length = Math.min(cutting(o, k), MOST);
  for (const half of [...new Set([o.half, Math.min(o.half, 4.7), Math.min(o.half, 4.1), Math.min(o.half, 3.5)])]) for (const aside of o.from || o.into ? [0] : [0, -1, 1, -2, 2, -3, 3, -4, 4]) for (const ramp of [length, 52, 44]) for (let move = -Math.min(o[keep], 150); move <= 64; move += 6) {
    const q = { half, ...moved(o, k, move, ramp) }; if (q[keep] < least || q[keep] > e.m - 1) continue;
    if (aside || o.aside) { q.aside = [...(o.aside ?? [0, 0])]; q.aside[k] = aside; }
    let b; try { b = remake(o, q); } catch { continue; } if (stunted(b) || steep(b) > .17 || aside && o.round && sharp(b, k) < SWIFT) continue;
    const n = blocked(b, k, mine, great), cost = n * 4 + Math.abs(move) * (move > 0 ? .35 : .05) + Math.abs(aside) * 2.5 + (o.half - half) * 14 + (length - ramp) * .05;
    if (cost < best.cost) best = { cost, n, q, b };
  }
  if (best.q) { Object.assign(o, best.q); o.bore = best.b; } return best.n;
}
const great = () => runs.filter(r => !r.gone && !r.slip && GREAT.test(name(r)));
const cramped = r => { const o = entry(r); if (!o) return []; let b; try { b = make(o); } catch { return []; } return [0, 1].map(k => blocked(b, k, own(o)) > 0); };
for (let again = true; again;) { again = false; for (const r of great()) { const [down, up] = cramped(r); if (up && joined(r, LONG) || down && great().some(q => q !== r && joined(q, LONG, r))) { again = true; break; } } }
for (const r of great()) lay(r);
for (const o of done) o.left = settle(o, 0) + settle(o, 1);


const BESIDE = .65, OVER = 5.3, TAPER = 34;
const rebuild = o => { o.bore = remake(o, {}); };
const fixed = HAND.map(o => o.id), { bores: hand } = findBores(S, ground, HAND);
/** Where bore a comes too close to b at one height: the places along a, with how much is missing and the way out of it. */
function tight(a, b) {
  if (a.box[0] > b.box[2] || b.box[0] > a.box[2] || a.box[1] > b.box[3] || b.box[1] > a.box[3]) return [];
  const need = a.half + b.half + BESIDE, L = [];
  for (let s = 0; s <= a.long; s += 2) { const q = a.at(s), f = b.find(...q, need); if (!f || f.s < 0 || f.s > b.long || Math.abs(a.floor(s) - b.floor(f.s)) > OVER) continue; const d = Math.abs(a.yaw(s) - b.yaw(f.s)) % Math.PI, skew = Math.min(d, Math.PI - d); L.push({ s, f, lack: need - Math.abs(f.off), skew, side: f.off }); }
  return L;
}
const everyone = () => [...done.filter(o => !o.from && !o.into).map(o => ({ o, b: o.bore })), ...hand.map(b => ({ b }))];
function room() {
for (let round_ = 0; round_ < 5; round_++) {
  const all = everyone(), push = new Map(); let n = 0;
  for (const A of all) for (const B of all) {
    if (A === B || !A.o) continue; const L = tight(A.b, B.b).filter(q => q.skew < .7 && q.s > A.b.a - A.o.early + 8 && q.s < A.b.b + A.o.late - 8); if (L.length < 3) continue; n++;
    const side = Math.sign(L.reduce((s, q) => s + Math.sign(q.side) * Math.min(1, Math.abs(q.side)), 0)) || 1, along = Math.cos(A.b.yaw(L[0].s) - B.b.yaw(L[0].f.s)) > 0 ? 1 : -1, M = push.get(A.o) ?? push.set(A.o, new Map()).get(A.o);
    for (const q of L) { const lack = B.b.half + A.b.half + BESIDE - q.side * side, v = lack * (B.o ? .55 : 1.05) * side * along; if (Math.abs(v) > Math.abs(M.get(q.s) ?? 0)) M.set(q.s, v); }
  }
  for (const [o, M] of push) {
    const b = o.aside ? remake(o, { aside: undefined }) : o.bore, fine = [], from = o.from ? 0 : b.a - o.early, to = b.b + o.late; for (let s = from; s < to; s += 4) fine.push(s); fine.push(to);
    const shift = s => { let v = 0; for (const [q, w] of M) { const k = Math.abs(w) * Math.max(0, 1 - Math.max(0, Math.abs(q - s) - 4) / TAPER); if (k > Math.abs(v)) v = Math.sign(w) * k; } return v * Math.min(1, (s - from) / 12, (to - s) / 12); };
    o.line = fine.map(s => b.at(s, shift(s))); const near_ = [...M].filter(([s]) => s < from + 14 || s > to - 14).reduce((m, [, w]) => Math.max(m, Math.abs(w)), 0); if (near_ > .2) { const k = o.slim ? 'slim' : 'half'; o[k] = Math.max(3.1, round(o[k] - near_ * .5)); } rebuild(o);
  }
  if (!n) break;
}
for (let round_ = 0; round_ < 3; round_++) { const all = everyone(); let n = 0; for (const [i, A] of all.entries()) for (const B of all.slice(i + 1)) { const L = tight(A.b, B.b).filter(q => q.skew >= .7); if (!L.length) continue; n++; const at = L[L.length >> 1], room = (b, s) => Math.min(s, b.long - s), low = B.o && (!A.o || room(B.b, at.f.s) > room(A.b, at.s)) ? B : A, top = low === A ? B : A; if (!low.o) continue; const mid = L[L.length >> 1], [x, z] = A.b.at(mid.s), f = top.b.find(x, z, 30); (low.o.under ??= []).push({ x: Math.round(x), z: Math.round(z), wide: Math.ceil(top.b.half / Math.sin(Math.max(.5, mid.skew)) + low.b.half + 2), low: round(top.b.floor(f.s) - .7) }); rebuild(low.o); } if (!n) break; }
}
/** Where the road of o lies between two covers, as [from, to] along its bore. */
const bared = o => { const L = []; for (let i = 0; i < o.r.arcs.length; i++) { if (o.r.arcs[i].under) continue; const first = o.r.arcs[i].line[0]; while (i + 1 < o.r.arcs.length && !o.r.arcs[i + 1].under) i++; L.push([first, o.r.arcs[i].line.at(-1)].map(v => o.bore.find(...v, 16)?.s)); } return L; };
/** The bores that are one road together, slip roads included: they never get in each other's way. */
const nets = o => o.from || o.into ? [o.from, o.into].filter(Boolean).flatMap(nets) : [o.chain ?? o], akin = (o, q) => nets(o).some(n => nets(q).includes(n));
/** The piece of a line from a to b metres. */
const piece = (line, a, b) => { const L = []; let s = 0; for (let i = 0; i < line.length; i++) { const d = i ? gap(line[i - 1], line[i]) : 0; for (const t of [a, b]) if (i && t > s && t < s + d) { const k = (t - s) / d, p = line[i - 1].map((v, j) => v + (line[i][j] - v) * k); if (!L.length || gap(L.at(-1), p) > .01) L.push(p); } s += d; if (s >= a && s <= b && (!L.length || gap(L.at(-1), line[i]) > .01)) L.push(line[i]); } return L; };
const place = v => [S.nodes[v * 2], S.nodes[v * 2 + 1]], forked = [];
/** Cuts o where slip roads leave or join it below the ground: each piece goes on into the next one at the height that the whole road has there, and every slip road parts from the piece that begins or ends at its place. */
function split(o) {
  const V = [...new Set(o.r.sides.map(q => q.v))].map(v => ({ v, s: o.bore.find(...place(v), 16).s, l: near(place(v), o.line).s })).sort((a, b) => a.s - b.s), lying = bared(o), long = metres(o.line), chain = {}, pieces = [];
  for (let j = 0; j <= V.length; j++) {
    const p = V[j - 1], q = V[j], arcs = o.r.arcs, i0 = p ? arcs.findIndex(a => a.to === p.v) + 1 : 0, i1 = q ? arcs.findIndex(a => a.to === q.v) + 1 : arcs.length, mine = arcs.slice(i0, i1), one = { half: p && q ? o.half : Math.min(o.half, o.slim), kerb: o.kerb, lanes: o.lanes, one: o.one, round: o.round, deep: o.deep, under: o.under, over: new Set(mine.map(a => a.e).filter(e => e !== undefined)), line: piece(o.line, p?.l ?? 0, q?.l ?? long), low: [p, q].map(w => w ? +o.bore.floor(w.s).toFixed(2) : null), chain, r: { ...o.r, arcs: mine, sides: [] }, name: o.name, m: mine.reduce((s, a) => s + a.m, 0) };
    if (p) { one.after = pieces.at(-1); one.early = round(lying.find(([a, b]) => p.s >= a - 1 && p.s <= b + 1)[1] - p.s); } else Object.assign(one, { start: o.start, early: o.early, down: o.down });
    if (q) one.late = round(q.s - lying.find(([a, b]) => q.s >= a - 1 && q.s <= b + 1)[0]); else Object.assign(one, { stop: o.stop, late: o.late, up: o.up });
    for (const e of o.over) if (!arcs.some(a => a.e === e)) (!p && near(S.pts.of(e).slice(0, 2), one.line).d < 30 || !q && near(S.pts.of(e).slice(0, 2), one.line).d < 30) && one.over.add(e);
    if (o.aside) one.aside = [p ? 0 : o.aside[0], q ? 0 : o.aside[1]]; if (o.dip) one.dip = [p ? 999 : o.dip[0], q ? 999 : o.dip[1]]; if (o.cut) one.cut = [p ? 0 : o.cut[0], q ? 0 : o.cut[1]]; one.bore = make(one); pieces.push(one);
  }
  for (const { v, q, kind } of o.r.sides) forked.push({ q, kind, v, main: pieces[V.findIndex(w => w.v === v) + (kind === 'from' ? 1 : 0)] }); return pieces;
}
for (const o of done) if (o.r.sides?.length) { o.slim = o.half; [o.half, o.kerb] = WIDTH[o.r.lanes]; rebuild(o); }
room();
for (const o of done.slice()) if (o.r.sides?.length) done.splice(done.indexOf(o), 1, ...split(o));
/** Side by side and still too close: both get narrower. */
for (let n = 0; n < 4; n++) for (const [i, o] of done.entries()) for (const b of [...done.slice(i + 1).map(q => q.bore), ...hand]) { const q = done.find(q => q.bore === b), lack = q && akin(q, o) ? 0 : Math.max(0, ...tight(o.bore, b).filter(p => p.skew < .7).map(p => p.lack - BESIDE + .1)); if (lack > .05 && lack < 5) for (const c of q ? [o, q] : [o]) { c.half = Math.max(3.1, round(c.half - lack / (q ? 2 : 1) - .05)); rebuild(c); } }
/** Two ramps side by side that are as narrow as they can be move apart, if the streets beside them leave room. */
for (let n = 0; n < 3; n++) for (const o of done) for (const q of done) {
  const p = q === o ? null : tight(o.bore, q.bore).filter(p => p.skew < .7).sort((a, b) => b.lack - a.lack)[0]; if (!p || p.lack < BESIDE + .1 || p.s > o.bore.a && p.s < o.bore.b) continue;
  const k = p.s < o.bore.a ? 0 : 1, way = Math.sign(p.f.off) * (Math.cos(o.bore.yaw(p.s) - q.bore.yaw(p.f.s)) > 0 ? 1 : -1), aside = [...(o.aside ?? [0, 0])]; aside[k] = round(Math.max(-4, Math.min(4, aside[k] + way * (p.lack - BESIDE + .15) * (n ? 1 : .55))));
  const b = remake(o, { aside }); if (blocked(b, k, own(o)) <= 12) { o.aside = aside; o.bore = b; }
}
for (const o of done) for (const q of done) { const hit = akin(q, o) ? null : tight(o.bore, q.bore).sort((a, b) => b.lack - a.lack)[0]; if (!hit || hit.lack < .4 + BESIDE || hit.skew < .7) continue; const k = hit.s < o.bore.long / 2 ? 0 : 1, [keep, more] = k ? ['stop', 'late'] : ['start', 'early']; for (let move = 6; move < 90; move += 6) { const w = { under: undefined, [keep]: round(o[keep] + move), [more]: round(o[more] + move) }; let b; try { b = remake(o, w); } catch { break; } if (b.b - b.a < 12 || steep(b) > .18) break; if (done.every(p => p === o || !tight(b, p.bore).some(h => h.lack > .4 + BESIDE))) { Object.assign(o, w); o.bore = b; break; } } }
/** What keeps a tunnel from being built where it is, if anything does. */
const misfit = o => { if (o.left > 12) return `${Math.round(o.left)} m of its ramp lie in another street`; if (steep(o.bore) > .18) return 'too steep'; for (const q of [...done.filter(q => q !== o).map(q => ({ id: `${q.name} ${Math.round(q.m)}`, b: q.bore })), ...hand.map(b => ({ id: b.id, b }))]) { const p = tight(o.bore, q.b).sort((a, b) => b.lack - a.lack)[0]; if (p?.lack > .4 + BESIDE) return `${round(p.lack)} m short beside ${q.id}`; } return ''; };
/** A slip road that begins or ends at a place of a great road that lies open between two covers: 'from' or 'into' it, else ''. So is one that shares its mouth with a main road; one that shares it with another slip road is none. */
const forks = r => { if (!r.slip || !open(r.from) || !open(r.to)) return ''; const same = k => runs.filter(q => q !== r && !q.gone && q[k] === r[k]); for (const [k, kind] of [['from', 'from'], ['to', 'into']]) { const L = same(k); if (L.length) return L.some(q => q.slip) ? '' : kind; } const on = p => done.some(o => !o.from && !o.into && GREAT.test(name(o.r)) && near(p, lineFrom(o.r.arcs)).d < 3), a = on(r.arcs[0].line[0]), b = on(r.arcs.at(-1).line.at(-1)); return a === b ? '' : a ? 'from' : 'into'; };
/** One that shares its mouth with a slip road of a great road: it parts from that one below the ground. */
const offshoot = r => r.slip && open(r.from) && open(r.to) ? [['from', 'from'], ['to', 'into']].find(([k]) => runs.some(q => q !== r && !q.gone && q.slip && q[k] === r[k] && open(q.from) !== open(q.to)))?.[1] ?? '' : '';
for (const r of runs) if (!r.gone && !GREAT.test(name(r)) && (!r.slip || open(r.from) && open(r.to)) && !forks(r) && !offshoot(r)) { const o = lay(r); if (!o) continue; o.left = settle(o, 0) + settle(o, 1); if (misfit(o)) { done.pop(); skip(o.r, `does not fit beside the streets and tunnels there: ${misfit(o)}`); } }

for (const o of done) if (o.after && o.after.half !== o.half) { const [wide, k] = o.after.half > o.half ? [o.after, 1] : [o, 0]; wide.narrow ??= [wide.half, wide.half]; wide.narrow[k] = Math.min(o.half, o.after.half); }
for (const o of done) if (o.narrow) rebuild(o);
const mains = done.slice();
/** Builds o, which parts from its main bore beside it: in the open, or, where that one has a roof, under its own until both are apart. */
function part(o) {
  const from = o.loose === 'from', main = o.from || o.into, M = main.bore, [keep, more, e] = from ? ['stop', 'late', o.up] : ['start', 'early', o.down]; let best = null;
  for (const half of [o.half, 2.4, 2.1]) for (let long = LONGEST; long >= 76; long -= 7) {
    const q = { ...o, half, [keep]: round(Math.max(4, e.m - Math.max(30, long - o[more]))) }; let b; try { b = remake(q, {}); } catch { continue; }
    const s = M.find(...b.at(parting(b).nose), 30).s, open_ = s < M.a || s > M.b || bared(main).some(([p, q]) => s > p && s < q), past = from ? parting(b).nose + 4 - b.b : b.a - parting(b).nose + 4; if (!open_ && past > 0) { q[more] = round(q[more] - past); b = remake(q, {}); }
    const mine = new Set([...own(q), ...done.flatMap(w => akin(w, q) ? [...w.over] : [])]), over = []; for (let s = Math.ceil(from ? parting(b).rim : 1), end = from ? b.long : parting(b).rim; s < end; s++) if (crossing(b, s, mine) && ground(...b.at(s)) - b.floor(s) > 1) { const w = over.at(-1); w && s - w[1] < 4 ? w[1] = s : over.push([s, s]); }
    if (over.length) { const [lo, hi] = from ? [parting(b).rim, over.at(-1)[1] + .5] : [over[0][0] - .5, parting(b).rim]; if (from) q.late = round(q.late - (hi - b.b)); else q.early = round(q.early - (b.a - lo)); q.open = [...over, [Infinity]].map(([p], i) => [i ? over[i - 1][1] + .5 : lo, Math.min(p - .5, hi)].map(round)).filter(([p, e]) => e - p > 3); b = remake(q, {}); }
    const n = blocked(b, from ? 1 : 0, own(q)), cost = n * 4 + (o.half - half) * 14 + (LONGEST - long) * .05 + Math.max(0, steep(b) - .1) * 400; if (!best || cost < best.cost) best = { cost, q, b };
  }
  if (!best) throw new Error('never leaves the main bore'); Object.assign(o, best.q); o.bore = best.b;
}
for (const { q, kind, v, main } of forked) {
  const from = kind === 'from', p = place(v), n = from ? q.line[1] : q.line.at(-2), d = gap(n, p) || 1, extra = []; let end = q, far = q.m; while (far < LONGEST + 10) { const w = from ? end.to : end.from, next = plain(w, true) && street(w, from ? 1 : -1, end); if (!next || S.w[next.e] > SLIM) break; extra.push(end); end = next; far += next.m; }
  const o = { half: WIDTH[1][0], kerb: WIDTH[1][1], lanes: 1, one: true, deep: DEEP, over: new Set(extra.map(a => a.e)), line: from ? [p.map((c, k) => c - (n[k] - c) * 6 / d), ...extra.length ? lineFrom(extra) : [p]] : [...extra.length ? lineFrom(extra.toReversed()) : [p], p.map((c, k) => c - (n[k] - c) * 6 / d)], loose: kind, [kind]: main, ...(from ? { up: end, stop: 0, late: round(extra.reduce((s, a) => s + a.m, 0)) } : { down: end, start: 0, early: round(extra.reduce((s, a) => s + a.m, 0)) }), r: { arcs: [q], slip: true, one: true, name: main.name, from: v, to: v }, name: main.name, m: q.m };
  try { part(o); done.push(o); } catch (e) { skip(o.r, e.message); }
}
/** MERGE: metres that a fork takes. */
const MERGE = 58;
/** Keeps slip road o apart from its own main bore until r has joined it at f; if r comes in between both, o moves over for it. */
function makeWay(o, r, f, kind) {
  const L = lineFrom(r.arcs), far = kind === 'into' ? L.length - 1 : 0, way = kind === 'into' ? 1 : -1, step = kind === 'into' ? -1 : 1; let i = far, m = 0; while (L[i + step] && m < 30) { m += gap(L[i], L[i + step]); i += step; } const from = Math.sign(o.bore.find(...L[i], 60)?.off ?? 0), between = from === -parting(o.bore).side, wide = WIDTH[1][0] + o.half + .4; let need = f + way * MERGE;
  if (between) { o.shift = [[f - way * 45, 0], [f - way * 12, wide * parting(o.bore).side], [f + way * 16, wide * parting(o.bore).side], [f + way * 52, 0]].map(q => q.map(round)).sort((p, q) => p[0] - q[0]); r.taper = 22; need = f + way * 56; }
  o.hold = round(Math.max(0, way * (need - parting(o.bore).nose))); rebuild(o);
}
/** Makes r a slip road that leaves (kind: 'from') or joins ('into') the nearest of those bores. false: none of them is there. */
function hang(r, kind, among) {
  const fork = kind === 'from' ? r.arcs[0].line[0] : r.arcs.at(-1).line.at(-1); let [d, main] = among.map(o => { const L = lineFrom(o.r.arcs); return [near(fork, L).d + (gap(fork, kind === 'from' ? L.at(-1) : L[0]) < 1 ? 1 : 0), o]; }).sort((a, b) => a[0] - b[0])[0] ?? [Infinity]; if (d > 3) return false;
  while (main.from || main.into) { const f = main.bore.find(...fork, 20)?.s, over = f === undefined ? 0 : main.from ? parting(main.bore).nose + MERGE - f : f + MERGE - parting(main.bore).nose; if (over <= 0 || !!main.from !== (kind === 'from')) break; if (over < MERGE + 5) { makeWay(main, r, f, kind); break; } main = main.from || main.into; }
  const o = entry(r, main, kind); if (!o) { skip(r, 'no street before or behind it'); return true; }
  for (const t of runs) if (t.twin === r) o.over.add(t.arcs[0].e); if (r.taper) o.taper = r.taper; o[kind] = main; try { o.bore = remake(o, {}); if (o.loose) part(o); done.push(Object.assign(o, { r, name: name(r), m: whole(r) })); } catch (e) { skip(r, e.message); } return true;
}
const second = []; for (const r of runs) { if (r.gone || !r.slip) continue; const kind = forks(r) || (open(r.from) === open(r.to) ? '' : open(r.to) ? 'from' : 'into'); if (kind ? !hang(r, kind, mains) : offshoot(r)) second.push([r, kind || offshoot(r)]); }
/** CROSSING: sine of the angle from which on two tunnels cross and do not run side by side; OVERHEAD: metres from the road of one to the road of another above it. */
const CROSSING = .5, OVERHEAD = SIZE.clear + 1.3;
/** Lets slip road o pass below the tunnels it crosses, or over those that lie deep enough for that. */
function cross(o) {
  for (const { w, b } of [...done.filter(w => w !== o).map(w => ({ w, b: w.bore })), ...hand.map(b => ({ b }))]) {
    const L = tight(o.bore, b).filter(q => q.skew > CROSSING && o.bore.cover(q.s) > 0 && (!w || !akin(w, o) || (o.from ? q.s - parting(o.bore).nose : parting(o.bore).nose - q.s) > 40)); if (!L.length) continue; const q = L[L.length >> 1], [x, z] = o.bore.at(q.s).map(round), wide = Math.ceil(b.half / Math.sin(q.skew) + o.half + 3), y = b.floor(q.f.s), free = Math.min(...L.map(q => ground(...o.bore.at(q.s)))) - SIZE.clear - SIZE.lid - SIZE.spare;
    if (free > y + OVERHEAD) (o.above ??= []).push({ x, z, wide, high: round(y + OVERHEAD) }); else { (o.under ??= []).push({ x, z, wide, low: round(y - .7) }); o.deep = round(Math.max(o.deep ?? 0, ground(x, z) - y + SIZE.clear + 2)); }
  }
  if (o.under || o.above) o.bore = remake(o, {});
}
/** Finds room for the ramp of a slip road between the streets beside it. */
const fit = o => { o.left = !o.bore.mouths.length || o.crossing ? 0 : o.loose ? blocked(o.bore, o.from ? 1 : 0, own(o)) : settle(o, o.from ? 1 : 0); };
for (const o of done) if (o.from || o.into) fit(o);
for (const o of done) { const t = runs.find(t => t.twin === o.r && !t.gone); if (!t || !o.down) continue; let best = null; for (const half of [WIDTH[1][0], 2.4, 2.1]) for (let start = 4; start < o.down.m - 20; start += 4) { const q = { ...o, start, early: round(o.r.lead), half, dip: [round(o.down.m - start + Math.min(t.lead, o.r.lead) - 4), 999] }, b = remake(q, {}), left = blocked(b, 0, own(o)), cost = left * 3 + Math.max(0, steep(b) - .1) * 600 + (WIDTH[1][0] - half) * 8; if (!best || cost < best.cost) best = { cost, q, b, left }; } Object.assign(o, best.q); o.bore = best.b; o.left = best.left; }
for (const [r, kind] of second) {
  const first = r.twin ? done.find(o => o.r === r.twin) : null; if (!hang(r, kind, done.filter(o => (o.from || o.into) && o !== first))) { skip(r, 'leaves another slip road'); continue; } const o = done.at(-1); if (o.r !== r) continue; if (!first) fit(o); cross(o);
  const from = kind === 'from' ? o.from : first, into = kind === 'into' ? o.into : mains.find(q => q.r.to === r.to); if (!from || !into) continue;
  const { up, stop, late, down, start, early, ...rest } = o, both = { ...rest, from, into, early: 0, late: 0, left: 0 }; void [up, stop, late, down, start, early];
  try { both.bore = remake(both, {}); const { nose } = parting(both.bore), mouth = both.bore.find(...r.arcs.find(q => q.under).line[0], 12)?.s; if (mouth > nose + 3) { both.open = [[round(nose), round(mouth)]]; both.dip = [round(mouth), 999]; both.bore = remake(both, {}); } done.splice(-1, 1, both); } catch (e) { done.pop(); skip(r, e.message); }
}
for (const r of runs.filter(r => !r.gone && r.slip && !open(r.from) && !open(r.to))) skip(r, 'from one tunnel into another');

const crowded = (o, b) => Math.max(0, ...[...done.filter(q => !akin(q, o)).map(q => q.bore), ...hand].flatMap(c => tight(b, c).map(p => p.lack)));
for (const o of done) for (const k of [0, 1]) {
  if (o.bore.ends.length < 2 && k !== (o.from ? 1 : 0) || o.low?.[k] != null || o.loose || o.crossing || !o.bore.mouths.length) continue; const mine = own(o); let n = blocked(o.bore, k, mine); if (!n) continue;
  const keep = k ? 'stop' : 'start', ramp = o.dip?.[k] ?? cutting(o, k), lack = crowded(o, o.bore) + .05, slope = Math.max(.17, steep(o.bore)), moves = Array.from({ length: 46 }, (_, i) => (i + 2 >> 1) * 4 * (i % 2 ? -1 : 1)), e = k ? o.up : o.down, cuts = [0, 12, 20, 28].map(c => c && { cut: k ? [o.cut?.[0] ?? 0, c] : [c, o.cut?.[1] ?? 0] }), mate = done.find(q => q !== o && (k ? q.down : q.up)?.e === e.e), least = mate ? e.m - mate[k ? 'start' : 'stop'] + 6 : 0; let best = null;
  for (const cut of cuts) if (n) for (const move of moves) { if (o[keep] + move < least || o[keep] + move > e.m - 1) continue; const w = { ...moved(o, k, move, ramp), ...cut }; let b; try { b = remake(o, w); } catch { continue; } if (stunted(b) || steep(b) > slope) continue; const m = blocked(b, k, mine); if (m < n && crowded(o, b) <= lack) { n = m; best = { w, b }; if (!n) break; } }
  if (best) { Object.assign(o, best.w); o.bore = best.b; o.left = Math.min(o.left ?? 0, n); }
}

const weight = o => o.bore.long + (/^(Ronda|Gran Via|Avinguda|Passeig|Carretera)/.test(o.name) && !o.from && !o.into ? 1e4 : 0), drop = (o, why) => { for (const q of [o, ...done.filter(q => q.from === o || q.into === o || !o.chain && (q.after === o || o.after === q))]) if (done.includes(q)) { done.splice(done.indexOf(q), 1); skip(q.r, q === o ? why : 'its main bore is left out'); } };
for (const o of done.filter(o => o.left > 12 && weight(o) < 1e4)) drop(o, `${Math.round(o.left)} m of its ramp lie in another street`);
for (const o of done.filter(o => !o.from && !o.into && !o.chain && o.bore.b - o.bore.a < 6)) drop(o, 'no room for its ramps');
for (const o of done.filter(o => steep(o.bore) > .2)) drop(o, `too steep: ${steep(o.bore).toFixed(2)}`);
for (const o of done.slice()) for (const q of [...done.map(o => ({ o, b: o.bore })), ...hand.map(b => ({ b }))]) { if (!done.includes(o) || q.o && !done.includes(q.o) || q.o && (akin(q.o, o) || q.o.after === o || o.after === q.o)) continue; const worst = tight(o.bore, q.b).sort((a, b) => b.lack - a.lack)[0]; if (worst?.lack > .4 + BESIDE) drop(q.o && weight(q.o) < weight(o) ? q.o : o, `runs into ${q.o ? q.o.name + ' ' + Math.round(q.o.m) : q.b.id}: ${round(worst.lack)} m short at ${Math.round(worst.s)} of ${Math.round(o.bore.long)}, its ${Math.round(worst.f.s)} of ${Math.round(q.b.long)}, skew ${round(worst.skew)}, ${o.bore.at(worst.s).map(Math.round)}`); }

/** Metres of earth that the roof of b lacks at most, and where; spare: how many there have to be besides; near(s): which places count. */
const bare = (b, spare, near = () => true) => { let lack = 0, at = 0; for (const s of b.steps(...b.built)) if (near(s) && b.cover(s) >= 0) for (const k of [-1, 0, 1]) { const m = SIZE.clear + SIZE.lid + spare - ground(...b.at(s, k * b.half)) + b.floor(s); if (m > lack) { lack = m; at = s; } } return { lack, at }; }, roofed = b => !bare(b, .02).lack;
for (const o of done) for (const main of [o.from, o.into]) {
  if (!main) continue; const { nose } = o.bore.forks.find(f => f.leaves === (main === o.from)), { lack, at } = bare(o.bore, .08, s => Math.abs(s - nose) < 30); if (!lack || lack > 1) continue; const M = main.bore, { s } = M.find(...o.bore.at(at), 30), [x, z] = M.at(s).map(round), e = s < M.a ? 0 : s > M.b ? 1 : -1, k = e >= 0 && M.low[e] !== null ? -1 : e;
  if (k < 0) main.under = [...main.under || [], { x, z, wide: 16, low: round(M.floor(s) - lack + SIZE.clear + SIZE.lid + SIZE.spare + (main.round > SIZE.round ? .35 : 0)) }]; else { main.dip ??= [M.a, M.long - M.b].map(round); main.dip[k] = round(Math.min(main.dip[k], (k ? M.long - s : s) - 2)); }
  rebuild(main); for (const q of done) if (q.from === main || q.into === main) rebuild(q);
}
for (const o of done.slice()) if (!roofed(o.bore)) { const { lack, at } = bare(o.bore, .02); drop(o, `too little earth above it: ${lack.toFixed(2)} m short at ${Math.round(at)} of ${Math.round(o.bore.long)}, its own part ${o.bore.built.map(Math.round).join('-')}`); }

/** LEAVE: metres of sky that an opening needs across; SHORTEST_SKY: and along; SHORTEST_ROOF: a roof between two openings that is shorter carries no street. */
const LEAVE = 2.2, SHORTEST_SKY = 12, SHORTEST_ROOF = 4, spent = new Set(done.flatMap(o => [...own(o)]));
/** Where between two covers the road of o lies open in the city, as [from, to] along its bore: without the streets that cross there. */
function skies(o) {
  const b = o.bore, L = []; if (o.from || o.into || o.deep === undefined) return L;
  for (const [p, q] of bared(o)) {
    let run = null;
    for (let s = p; s <= q; s++) { if (!crossing(b, s)) run ? run[1] = s : L.push(run = [s, s]); else run = null; }
  }
  return L;
}
/** Does a street of the map, or a path, lead across b at s? */
function crossing(b, s, mine = spent) {
  const [x, z] = b.at(s), yaw = b.yaw(s), dx = Math.sin(yaw), dz = -Math.cos(yaw), wall = b.half + SIZE.wall;
  for (const i of S.grid.near(x, z, wall + 12)) {
    const [e, x1, z1, x2, z2] = S.segs[i], l = Math.hypot(x2 - x1, z2 - z1) || 1, c = ((x2 - x1) * dx + (z2 - z1) * dz) / l; if (mine.has(e) || Math.abs(c) > .8 || stray(S, e)) continue;
    for (let t = 0; t <= l; t++) { const u = x1 + (x2 - x1) * t / l - x, w = z1 + (z2 - z1) * t / l - z, off = -u * dz + w * dx; if (Math.abs(off) < wall && Math.abs(u * dx + w * dz) < (S.w[e] / 2 + PATH) / Math.sqrt(1 - c * c)) return true; }
  }
  return false;
}
/** The bore of the other direction beside o at s and the place there, or null. */
const facing = (o, s) => { for (const m of mains) { if (m === o || !done.includes(m)) continue; const f = m.bore.find(...o.bore.at(s, -o.bore.half), m.bore.half + 8); if (f && f.s >= 0 && f.s <= m.bore.long && Math.cos(m.bore.yaw(f.s) - o.bore.yaw(s)) < -.8) return { m, t: f.s }; } return null; };
const raw = new Map(done.map(o => [o, skies(o)])), sky = new Map(), wide = (b, s) => { const q = b.sky(s); return q ? q[1] - q[0] - 2 * SIZE.wall : 0; }, seam = (o, s) => o.low?.[0] != null && s < .6 || o.low?.[1] != null && s > o.bore.long - .6;
for (const [o, R] of raw) {
  const L = []; for (const [p, q] of R) { let run = null; for (let s = p; s <= q + .99; s++) { const t = Math.min(s, q), f = facing(o, t); if (f && !raw.get(f.m).some(([a, b]) => f.t >= a - .6 && f.t <= b + .6)) { run = null; continue; } if (run) run[1] = t; else L.push(run = [t, t]); if (f) run.mate = true; } }
  sky.set(o, L.filter(q => q[1] - q[0] >= SHORTEST_SKY || q.some(s => seam(o, s))));
}
/** Lets the other direction open or close exactly across from s, if it does so within 4 m. */
const level = (o, s) => { const f = facing(o, s), ends = f && sky.get(f.m).flatMap(w => [0, 1].map(i => ({ w, i, d: Math.abs(w[i] - f.t) }))).sort((a, b) => a.d - b.d)[0]; if (ends?.d < 4 && !seam(f.m, ends.w[ends.i])) ends.w[ends.i] = f.t; };
for (const [o, L] of sky) { const ahead = s => mains.indexOf(facing(o, s)?.m) > mains.indexOf(o); for (const q of L) for (const k of [0, 1]) if (!seam(o, q[k]) && ahead(q[k])) level(o, q[k]); }
const ROOFED = 1; for (const [o, L] of sky) for (const k of [0, 1]) if (o.low?.[k] != null && !L.some(q => seam(o, q[k]))) level(o, k ? o.bore.long - ROOFED : ROOFED);
for (const o of done) {
  if (o.from || o.into) { rebuild(o); if (o.open?.length) { overhang(S, o.bore, spent); const rows = o.bore.cuts.flatMap(c => c.rows); o.open = o.open.filter(([p, q]) => rows.every(r => r.s < p || r.s > q || wide(o.bore, r.s) > .5)); rebuild(o); } continue; }
  const L = sky.get(o).reduce((L, q) => { const p = L.at(-1); if (p && q[0] - p[1] < SHORTEST_ROOF) { p[1] = q[1]; p.mate ||= q.mate; } else L.push(q); return L; }, []).map(q => Object.assign(q.map(round), { mate: q.mate })); if (o.low?.[0] != null) { const q = L[0]?.[0] < 1 ? L.shift() : null; o.early = q?.[1] ?? ROOFED; } if (o.low?.[1] != null) { const q = L.at(-1)?.[1] > o.bore.long - 1 ? L.pop() : null; o.late = q ? round(o.bore.long - q[0]) : ROOFED; }
  o.open = L; rebuild(o); overhang(S, o.bore, spent); o.open = L.filter((q, i) => { const c = o.bore.cuts[o.bore.ends.length + i], least = Math.min(...c.rows.map(r => wide(o.bore, r.s))); q.least = least; return least > (q.mate ? .5 : LEAVE); }); rebuild(o);
}

/** The line without the points that lie within 12 cm of it anyway. */
const thin = L => { if (L.length < 3) return L; const a = L[0], b = L.at(-1); let k = 0, far = .12; for (let i = 1; i < L.length - 1; i++) { const d = near(L[i], [a, b]).d; if (d > far) { far = d; k = i; } } return k ? [...thin(L.slice(0, k + 1)).slice(0, -1), ...thin(L.slice(k))] : [a, b]; };
const places = L => thin(L).map(([x, z]) => { const [lat, lon] = unproject(x, z); return [+lon.toFixed(7), +lat.toFixed(7)]; }), slug = s => s.normalize('NFD').replace(/[^a-zA-Z ]/g, '').trim().toLowerCase().split(/ +/).filter(w => !['de', 'la', 'del', 'les', 'els', 'el', 'carrer', 'tunel', 'l', 'd'].includes(w)).slice(0, 3).join('-') || 'enllac', count = new Map();
for (const o of done) { const main = o.from || o.into; if (main) o.name = main.name; const k = slug(o.name); count.set(k, (count.get(k) || 0) + 1); o.id = `${k}-${count.get(k)}`; }
const plainly = v => typeof v === 'string' ? (v.includes("'") ? JSON.stringify(v) : `'${v}'`) : Array.isArray(v) ? `[${v.map(plainly).join(', ')}]` : v && typeof v === 'object' ? `{ ${Object.entries(v).map(([k, w]) => `${k}: ${plainly(w)}`).join(', ')} }` : String(v);
/** The speed limit of most of the road under the roofs of o, 0 if the map has none; the one it would take over from the street before it (find.js). */
const limit = o => { const M = new Map(); for (const q of o.r.arcs) if (q.limit) M.set(q.limit, (M.get(q.limit) || 0) + q.m); return [...M].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0; }, inherited = o => { const q = o.from || o.after; return q ? limit(q) || inherited(q) : S.speed[street(o.r.arcs[0].from, -1, o.r.arcs[0])?.e]; };
const write = o => { const q = { id: o.id, name: o.name, ...(o.from ? { from: o.from.id } : {}), ...(o.into ? { into: o.into.id } : {}), ...(o.one ? {} : { both: true }), ...(o.after ? { after: o.after.id } : {}), ...(o.crossing ? { crossing: o.crossing } : {}), ...(o.start !== undefined ? { start: o.start } : {}), ...(o.early !== undefined ? { early: o.early } : {}), ...(o.stop !== undefined ? { stop: o.stop } : {}), ...(o.late !== undefined ? { late: o.late } : {}), ...(o.low?.some(y => y !== null) ? { low: o.low } : {}), ...(o.narrow ? { narrow: o.narrow } : {}), half: o.half, kerb: o.kerb, lanes: Math.min(o.lanes, o.half < 3 ? 1 : o.half < 4.6 ? 2 : o.half < 6 ? 3 : 4), ...(limit(o) && limit(o) !== inherited(o) ? { speed: limit(o) } : {}), ...(o.aside ? { aside: o.aside } : {}), ...(o.cut ? { cut: o.cut } : {}), ...(o.round ? { round: o.round } : {}), ...(o.deep ? { deep: o.deep } : {}), ...(o.dip && (o.from && o.into || o.dip.some((d, k) => o.bore.ends[k] && d < o.bore.ends[k][1] - o.bore.ends[k][0] - 1)) ? { dip: o.dip } : {}), ...(o.open?.length ? { open: o.open.map(q => [...q]) } : {}), ...(o.under ? { under: o.under.filter((u, i, L) => L.findIndex(v => v.x === u.x && v.z === u.z) === i) } : {}), ...(o.above ? { above: o.above } : {}), ...(o.hold ? { hold: o.hold } : {}), ...(o.shift ? { shift: o.shift } : {}), ...(o.taper ? { taper: o.taper } : {}), ...(o.over.size ? { over: [...o.over].map(e => { const q = S.at(e, S.len[e] / 2, {}); return [Math.round(q.x), Math.round(q.z)]; }) } : {}), lining: SUNKEN.test(o.name) ? 'white' : 'pale', lamps: o.m > 300 && !SUNKEN.test(o.name) ? 'amber' : undefined, way: places(o.line) }; return `  { ${Object.entries(q).filter(([, v]) => v !== undefined).map(([k, v]) => `${k}: ${plainly(v)}`).join(', ')} },`; };
const run = process.argv[1].endsWith('bores.mjs'), report = process.argv.includes('--report');
if (run && !report) fs.writeFileSync(new URL('src/tunnel/rings.js', root), `// Made by tools/bores.mjs from OpenStreetMap (© OpenStreetMap contributors, ODbL); do not edit.\nexport const RINGS = [\n${done.map(write).join('\n')}\n];\n`);
if (report) {
  const left = done.filter(o => o.left); console.log('ramps still in the way of a street', left.length); for (const o of left) console.log('  ', o.name, Math.round(o.m) + 'm', round(o.left) + ' m', o.from ? 'from' : o.into ? 'into' : '');
  console.log(done.length, 'bores', Math.round(done.reduce((s, o) => s + o.bore.long, 0)), 'm;', skipped.length, 'left out', skipped.reduce((s, q) => s + q[1], 0), 'm');
  for (const o of done) console.log([o.from ? 'from' : o.into ? 'into' : 'main', o.name.slice(0, 24), Math.round(o.m) + 'm', 'built ' + Math.round(o.bore.long), 'ramps ' + o.bore.ends.map(([a, b]) => Math.round(b - a)).join('/'), 'steep ' + steep(o.bore).toFixed(2), 'lanes ' + o.lanes, o.one ? '' : 'both'].join(' | '));
  for (const o of done) if (o.open?.length) console.log('open', o.id, o.open.map(q => `${q[0]}-${q[1]}${q.mate ? ' shared' : ''}${q.least === undefined ? '' : `, ${round(q.least)} m of sky`}`).join('; '));
  for (const s of skipped.sort((a, b) => b[1] - a[1])) console.log('  out:', s.join(' | '));
}
export { S, ground, done, skipped, mains, arcs, runs, near, unproject, root };
