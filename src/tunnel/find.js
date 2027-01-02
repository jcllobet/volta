import { project } from '../city.js';
import { BORES, LINKS } from './bores.js';
import { Bore, related } from './bore.js';
import { overhang } from './overhang.js';

/** How far from the end of its line the street of a bore may begin; where it goes on into the next bore, its line may have moved aside further. */
const NEAR = 3, FAR = 9;
const course = L => Math.atan2(L[1][0] - L[0][0], L[0][1] - L[1][1]), bend = (a, b) => { const d = Math.abs(a - b) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; };
/** Makes one road of the street before the bore, the bore itself (street e, new and beyond S.n, so that nothing that counts the streets of the map finds it) and the street behind it. Their lines are those of the bore, for its corners are rounder than the map's. down, up: those two streets, null for one that it has not; turned: which of the two is drawn against the direction of the bore, if that is for both; from, to: the nodes where it begins and ends; like: the street it takes its name from. A slip road that parts from its main bore where that one begins, or joins it where it ends, is no more than its own street. */
function join(S, b, { down, up, turned = [], from, to, like }, e) {
  const { main } = b, leaves = b.forks[0]?.leaves, own = S.lines, lay = (i, p, back) => own.set(i, back ? backwards(p) : p), alone = from === to, flat = (a, c) => b.steps(a, c).flatMap(s => b.at(s, b.lead(s))), on = (v, other) => Math.max(0, Math.min(b.long, b.find(S.nodes[v * 2], S.nodes[v * 2 + 1], b.half + 6)?.s ?? other)), s0 = alone && leaves ? 0 : on(from, 0), s1 = alone && !leaves ? b.long : on(to, b.long), first = b.before.flat(), last = b.after.flat();
  b.edge = alone ? down ?? up : e; b.down = down; b.up = up; b.nodes = [[from, s0], [to, s1]];
  if (down !== null) lay(down, [...first.slice(0, -2), ...flat(0, alone ? b.long : s0)], turned[0]); if (up !== null) lay(up, [...flat(alone ? 0 : s1, b.long), ...last.slice(2)], turned[1]);
  for (const i of [down, up]) if (i !== null) { measure(S, i); if (!S.bores.has(i)) S.bores.set(i, b); else if (S.bores.get(i) !== b && !main) S.twice.set(i, b); }
  if (alone) return; own.set(e, flat(s0, s1)); measure(S, e); S.bores.set(e, b);
  S.a[e] = from; S.b[e] = to; S.one[e] = b.both ? 0 : 1; S.w[e] = 2 * b.drive; for (const k of ['name', 'rank', 'speed']) S[k][e] = S[k][like]; if (b.speed) S.speed[e] = b.speed; for (const v of [from, to]) S.through.set(v, [...S.through.get(v) || [], e]);
}
/** The way of a bus from slip road A, which runs into a main bore, to slip road B, which leaves the same one: a street e of its own, from before the one to behind the other. Nothing is built for it. */
function link(S, A, B, buses, e) {
  const M = A.main, place = (b, v) => b.find(S.nodes[v * 2], S.nodes[v * 2 + 1]).s, from = S.a[A.edge], to = S.b[B.edge], mid = M.at((M.find(...A.at(A.forks.at(-1).nose), 60).s + M.find(...B.at(B.forks[0].nose), 60).s) / 2), line = (b, p, q) => b.steps(p, q).flatMap(s => b.at(s, b.lead(s)));
  S.lines.set(e, [...line(A, place(A, from), A.find(...mid, 60).s), ...line(B, B.find(...mid, 60).s + 2, place(B, to))]); measure(S, e); S.a[e] = from; S.b[e] = to; for (const k of ['one', 'w', 'name', 'rank', 'speed']) S[k][e] = S[k][A.edge]; S.bores.set(e, A); S.links.push({ down: A.down, up: B.up, edge: e, buses, link: true, bores: [A, M, B] });
}
/** A line x, z, x, z ... from its other end. */
const backwards = p => { const q = []; for (let k = p.length - 2; k >= 0; k -= 2) q.push(p[k], p[k + 1]); return q; };
const measure = (S, i) => { const p = S.lines.get(i); let m = 0; for (let k = 2; k < p.length; k += 2) m += Math.hypot(p[k] - p[k - 2], p[k + 1] - p[k - 1]); S.len[i] = m; };
/** whole: the streets at a node as on the map, for the bus lines count along them (src/transit/bus/way.js). */
const close = (S, e) => { for (const v of [S.a[e], S.b[e]]) { if (!S.whole.has(v)) S.whole.set(v, S.adj[v]); S.adj[v] = S.adj[v].filter(q => q !== e); } };

/** Does street e, which begins on the ramp up of b beside the main one, stay on its road until the ramp has ended? Then both share the ramp. */
function beside(S, b, e) { for (let s = 0; s < S.len[e]; s += 2) { const q = S.at(e, s, {}), f = b.find(q.x, q.z, 30); if (!f || f.s > b.long) return true; if (Math.abs(f.off) > b.drive - 1.1) return false; } return false; }

/** Puts the bores into the street network: each hangs between the street that ends at its mouth and the one that begins behind it. S: streets with n, a, b, one, nodes and pts. -> { bores, shut: the streets that lead only into them }. A bore whose streets are not on the map is left out. */
export function findBores(S, ground, list = BORES, links = LINKS) {
  const bores = [], shut = new Set(), P = S.pts, of = P.of.bind(P), node = v => [S.nodes[v * 2], S.nodes[v * 2 + 1]], line = e => { const p = S.pts.of(e), L = []; for (let k = 0; k < p.length; k += 2) L.push([p[k], p[k + 1]]); return L; };
  S.whole = new Map(); S.bores = new Map(); S.through = new Map(); S.twice = new Map(); const own = S.lines = new Map(); P.of = i => own.get(i) || of(i);
  /** The street that ends (end: true) or begins at x, z and runs the way the bore does there; both: it may have both directions, and be drawn the other way round. */
  const street = ([x, z], way, end, both, reach = NEAR) => {
    let best = null, bd = Infinity;
    for (let e = 0; e < S.n; e++) for (const turned of both && !S.one[e] ? [false, true] : [false]) {
      if (!both && !S.one[e]) continue; const v = (turned ? !end : end) ? S.b[e] : S.a[e], d = Math.hypot(S.nodes[v * 2] - x, S.nodes[v * 2 + 1] - z); if (d >= reach) continue;
      const L = turned ? line(e).reverse() : line(e), score = d + 4 * bend(course(end ? L.slice(-2) : L), course(way)); if (score < bd) { bd = score; best = { e, turned }; }
    }
    return best;
  };
  /** The node where a bore goes on into the next one: a street of the map begins or ends there, for the city has an opening. */
  const seamAt = (p, way) => { const a = street(p, way, false, false, FAR), b = a ? null : street(p, way, true, false, FAR); return a ? S.a[a.e] : b ? S.b[b.e] : undefined; };
  /** The crossing nearest to p. */
  const crossingAt = ([x, z]) => { let best, bd = FAR; for (const i of S.grid.near(x, z, FAR)) for (const v of [S.a[S.segs[i][0]], S.b[S.segs[i][0]]]) { const d = Math.hypot(S.nodes[v * 2] - x, S.nodes[v * 2 + 1] - z); if (d < bd && S.adj[v].length > 1) { bd = d; best = v; } } return best; };
  for (const o of list) {
    const way = o.way.map(([lon, lat]) => project(lat, lon)), of = id => id ? bores.find(b => b.id === id) : null, from = of(o.from), into = of(o.into), main = from || into; if (from === undefined || into === undefined) continue;
    const before = o.after ? bores.find(b => b.id === o.after) : null, on = o.low?.[1] != null, down = o.from || o.after || o.crossing?.[0] ? null : street(way[0], way, true, o.both), up = o.into || on || o.crossing?.[1] ? null : street(way.at(-1), way.slice(-2), false, o.both), seam = on ? seamAt(way.at(-1), way.slice(-2)) : undefined;
    const corner = o.crossing ? crossingAt(way.at(o.crossing[0] ? 0 : -1)) : undefined; if (!down && !(o.from || before || corner !== undefined) || !up && !o.into && seam === undefined && corner === undefined) { console.warn('tunnel: no street leads to ' + o.id); continue; }
    for (const q of [down, up]) if (q) shut.add(q.e); const lay = q => !q ? [] : q.turned ? line(q.e).reverse() : line(q.e), b = new Bore(o, lay(down), way, lay(up), ground, from, into), e = S.n + bores.length; bores.push(b); if (before) { b.earlier = before.roots; b.roots.push(...before.roots); }
    join(S, b, { down: down?.e ?? null, up: up?.e ?? null, turned: [down?.turned, up?.turned], from: from ? S.a[from.edge] : before ? S.b[before.edge] : corner !== undefined ? corner : (down.turned ? S.a : S.b)[down.e], to: into ? S.b[into.edge] : seam ?? corner ?? (up.turned ? S.b : S.a)[up.e], like: down?.e ?? (main ?? before).edge }, e);
    for (const [x, z] of o.over || []) for (const i of S.grid.near(x, z, 8)) { const q = S.segs[i][0], m = shut.has(q) ? null : S.at(q, S.len[q] / 2, {}); if (m && q < S.n && Math.hypot(m.x - x, m.z - z) < 1.5) { shut.add(q); close(S, q); } }
  }
  for (const b of bores) b.kin = bores.filter(o => related(b, o));
  S.links = []; for (const o of links) { const [A, B] = [o.into, o.from].map(id => bores.find(b => b.id === id)); if (A && B) link(S, A, B, o.buses, S.n + bores.length + S.links.length); }
  for (const b of bores) if (b.up !== null) for (const e of S.adj[b.nodes[1][0]]) if (!S.bores.has(e) && S.a[e] === b.nodes[1][0] && beside(S, b, e)) { S.bores.set(e, b); shut.add(e); }
  /* a stub of a street that hung only on a mouth goes nowhere now, and nobody turns into it from the ramp */
  for (const b of bores) for (const [v, s] of b.nodes) if (b.floor(s) < ground(...node(v)) - .25) S.adj[v] = S.adj[v].filter(e => S.bores.has(e) || !shut.add(e));
  for (const b of bores) if (!b.looks.length) overhang(S, b, shut);
  return { bores, shut };
}
