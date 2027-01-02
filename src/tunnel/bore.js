
/** A slip road keeps to the lane beside it, and for TAPER metres before it leaves the main bore it moves over and makes that one wider; BLEND: so far behind the fork both roads still lie at one height; PUSH: how far it moves away from a main one that is too near. */
const TAPER = 60, BLEND = 10, PUSH = 1.2;
/** A ramp that is moved aside (o.aside) is so within SWAY metres of the street, or SWEEP on a fast road (o.round), and back on its line FADE metres under the roof. */
const SWAY = 20, FADE = 50, SWEEP = 48;
/** Half the painted band between the two directions of a bore for both. */
export const BAND = .5;
/** Where one bore goes on into the next: steps over which its height comes to the one agreed on, metres that it still knows of the other one, metres over which it becomes as narrow as that. */
const EASE = 12, OVER = 10, SLIM = 60;
/** SLOPE: metres over which the steps beside a trench begin and end; PIECE: points of the line in one of a bore's `boxes`. */
const SLOPE = 20, PIECE = 12;
export const SIZE = { half: 3.3, wall: .3, clear: 4.1, lid: .45, spare: .2, level: 4, round: 6, rail: .95, step: 2 };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, soft = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

/** Points [x, z] a step apart along a line whose corners are cut twice. */
function even(line, step) {
  let p = line.filter((q, i) => !i || Math.hypot(q[0] - line[i - 1][0], q[1] - line[i - 1][1]) > .5);
  for (let n = 0; n < 3; n++) p = [p[0], ...p.slice(1).flatMap((b, i) => { const a = p[i], m = k => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; return [m(.25), m(.75)]; }), p.at(-1)];
  const far = [0]; for (let i = 1; i < p.length; i++) far.push(far[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const long = far.at(-1), n = Math.round(long / step), out = []; for (let i = 0, k = 0; i <= n; i++) { const s = long * i / n; while (k < p.length - 2 && far[k + 1] < s) k++; const t = (s - far[k]) / (far[k + 1] - far[k] || 1); out.push([p[k][0] + (p[k + 1][0] - p[k][0]) * t, p[k][1] + (p[k + 1][1] - p[k][1]) * t]); }
  return { p: out, step: long / n, long };
}
/** The shortest line from h[first] to h[last] that stays between low and high, drawn into h: it bends only where one of them is in its way. */
function stretch(h, low, high, first, last) {
  for (let a = first; a < last;) {
    let up = Infinity, down = -Infinity, over = a, under = a, next = last, y = h[last];
    for (let i = a + 1; i <= last; i++) {
      const l = ((i === last ? h[last] : low[i]) - h[a]) / (i - a), u = ((i === last ? h[last] : high[i]) - h[a]) / (i - a);
      if (l > up) { next = over; y = high[over]; break; } if (u < down) { next = under; y = low[under]; break; }
      if (l >= down) { down = l; under = i; } if (u <= up) { up = u; over = i; }
    }
    for (let i = a + 1; i <= next; i++) h[i] = h[a] + (y - h[a]) * (i - a) / (next - a); a = next;
  }
}
/** The box round some points, m metres wider on every side: [x0, z0, x1, z1]. */
const boxOf = (P, m) => { let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity; for (const [x, z] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return [x0 - m, z0 - m, x1 + m, z1 + m]; };
const lengthOf = l => l.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - l[i][0], q[1] - l[i][1]), 0);
/** The line without its first a and last b metres. */
function trim(line, a, b) {
  const cut = (l, m) => { l = l.map(q => [...q]); while (m > 0 && l.length > 2) { const d = Math.hypot(l[1][0] - l[0][0], l[1][1] - l[0][1]); if (d > m) break; m -= d; l.shift(); } const d = Math.hypot(l[1][0] - l[0][0], l[1][1] - l[0][1]) || 1, k = Math.min(1, Math.max(0, m) / d); l[0] = [l[0][0] + (l[1][0] - l[0][0]) * k, l[0][1] + (l[1][1] - l[0][1]) * k]; return l; };
  return cut(cut(line, a).reverse(), b).reverse();
}
/** Can things in the two meet? They can in a bore and its slip roads, in two slip roads of one bore, and where one bore goes on into the next. */
export const related = (a, b) => !!a && !!b && a.roots.some(r => b.roots.includes(r));
export class Bore {
  /** o: an entry of BORES; down, way, up: lines [[x, z], ...] of the street before it, of itself and of the street behind it, in the direction of traffic; ground(x, z): the height of the land. from, into: the bores that a slip road leaves and runs into (o.from, o.into), if any. Its line runs on through those to their mouths, but only what lies outside them is built; down or up is then empty. */
  constructor(o, down, way, up, ground, from = null, into = null) {
    this.id = o.id; this.name = o.name; this.speed = o.speed; this.looks = o.looks || []; this.lining = o.lining; this.beside = o.beside; this.bare = !!o.bare; this.half = o.half ?? SIZE.half; this.kerb = o.kerb ?? 0; this.drive = this.half - this.kerb; this.level = [o.level ?? SIZE.level].flat(); this.lanes = o.lanes ?? 2; this.both = !!o.both; this.lamps = o.lamps; const [y0 = null, y1 = null] = o.low || []; this.low = [from ? from.low[0] : y0, into ? into.low[1] : y1]; this.narrow = (o.narrow || [this.half, this.half]).map(w => w / this.half); this.buses = o.buses || []; this.ground = ground; this.round = o.round ?? SIZE.round; const taper = [o.taper].flat(); /* where it parts from another bore, M: first the one it leaves, then the one it runs into */ this.forks = [from && { M: from, leaves: true, taper: taper[0] }, into && { M: into, leaves: false, taper: taper.at(-1) }].filter(Boolean); this.main = from || into; this.roots = [this, ...this.forks.flatMap(f => f.M.#course(f.leaves))]; this.earlier = []; this.kin = [this]; this.gaps = []; const start = o.start ?? 0, stop = o.stop ?? 0; if (from) down = []; if (into) up = [];
    if (o.cut) { down = down.length ? trim(down, 0, o.cut[0]) : down; way = trim(way, ...o.cut); up = up.length ? trim(up, o.cut[1], 0) : up; }
    const all = this.forks.reduce((L, f) => this.#beside(L, f, o.hold), [...down, ...way, ...up]), long = lengthOf(all); this.before = trim(all, 0, long - start); this.after = trim(all, long - stop, 0); const E = even(trim(all, start, stop), SIZE.step); this.p = E.p; this.step = E.step; this.long = E.long; const n = this.p.length;
    this.a = from ? 0 : lengthOf(down) - start + o.early; this.b = into ? this.long : this.long - (lengthOf(up) - stop) - o.late;
    if (o.aside) { const sway = this.round > SIZE.round ? SWEEP : SWAY, P = this.p.map((q, i) => { const s = i * this.step, k = o.aside[0] * soft(s / sway) * soft((this.a + FADE - s) / FADE) + o.aside[1] * soft((this.long - s) / sway) * soft((s - this.b + FADE) / FADE), a = this.p[Math.max(0, i - 1)], b = this.p[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - (b[1] - a[1]) / l * k, q[1] + (b[0] - a[0]) / l * k]; }); this.p = P; }
    if (o.shift) { const by = s => { const L = o.shift, k = L.findIndex(q => q[0] > s); if (k < 1) return (k ? L.at(-1) : L[0])[1]; const [a, v] = L[k - 1], [b, w] = L[k]; return v + (w - v) * soft((s - a) / (b - a)); }; this.p = this.p.map((q, i) => { const a = this.p[Math.max(0, i - 1)], b = this.p[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = by(i * this.step); return [q[0] - (b[1] - a[1]) / l * k, q[1] + (b[0] - a[0]) / l * k]; }); }
    this.d = this.p.map((q, i) => { const a = this.p[Math.max(0, i - 1)], b = this.p[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
    this.box = boxOf(this.p, 6);
    for (const f of this.forks) { this.#fork(f); f.shared = this.#above(f); for (const [p, q] of f.shared) if (f.leaves && p < this.b && q > this.b) this.b = p; else if (!f.leaves && p < this.a && q > this.a) this.a = q; } this.shared = this.forks.flatMap(f => f.shared);
    this.deep = o.deep ?? this.main?.deep ?? Infinity; this.road = this.#lay(o); this.open = o.open || []; this.trench = o.trench; const wide = this.forks.flatMap(f => f.shared.map(([p, q]) => f.leaves ? [Math.max(p, f.rim), Math.min(q, this.b)] : [Math.max(p, this.a), Math.min(q, f.rim)])).filter(([p, q]) => q - p > .5); this.cuts = [...this.ends, ...[...this.open, ...wide].sort((p, q) => p[0] - q[0]).reduce((L, [p, q]) => { if (L.length && p < L.at(-1)[1] + .5) L.at(-1)[1] = Math.max(L.at(-1)[1], q); else L.push([p, q]); return L; }, [])].map(([from, to]) => ({ from, to, rows: this.steps(from, to).concat(this.forks.map(f => f.nose).filter(s => s > from && s < to)).sort((p, q) => p - q).map(s => ({ s, l: -this.half - SIZE.wall, r: this.half + SIZE.wall + this.bank(s) })) }));
  }
  /** The bores through which its line runs on to its beginning (leaves) or its end, with those that went on into it. */
  #course(leaves) { return [this, ...this.earlier, ...this.forks.find(f => f.leaves === leaves)?.M.#course(leaves) ?? []]; }
  /** The line of a slip road: its own part, as far as that lies clear of the main bore, and before or behind it the one they share. Where the street beside the main one is too near for two walls it moves a little away. */
  #beside(own, f, hold = 0) {
    const { M, leaves } = f, clear = M.half + this.half + .3, off = q => M.find(...q, 30), L = leaves ? own : own.toReversed(), fine = L.slice(1).flatMap((b, i) => { const a = L[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); return Array.from({ length: n }, (_, k) => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }).concat([L.at(-1)]);
    const first = Math.abs(off(L[0])?.off ?? clear) >= clear ? 0 : fine.findIndex(q => Math.abs(off(q)?.off ?? clear) >= clear - PUSH); if (first < 0) throw new Error('never leaves the main bore');
    const rest = first ? fine.slice(first) : L, q = off(rest[0]), side = f.side = Math.sign(q.off), lane = side * Math.max(0, M.half - this.half - .05), apart = (p, i) => { const at = off(p), by = at && at.s > 0 && at.s < M.long ? Math.max(0, clear - at.off * side) * soft((rest.length - 1 - i) / 25) : 0; return by ? M.at(at.s, at.off + side * by) : p; }; f.clear = rest[0]; f.aside = this.lanes > 1 ? 0 : side * M.drive * (1 - 1 / M.lanes) - lane;
    const out = [], on = q.s + (leaves ? -hold : hold), taper = f.taper ?? Math.max(20, Math.min(TAPER, leaves ? on : M.long - on)), to = first ? side * Math.max(clear, q.off * side) : q.off; for (let s = leaves ? 0 : M.long; leaves ? s < q.s - 2 : s > q.s + 2; s += leaves ? 4 : -4) { const t = (on - s) * (leaves ? 1 : -1) < 0 ? 1 : clamp(1 - Math.abs(on - s) / taper, 0, 1); out.push(M.at(s, lane + (to - lane) * t * t * (3 - 2 * t))); }
    out.push(...first ? rest.map(apart) : rest); return leaves ? out : out.reverse();
  }
  /** Finds where its outer and its inner wall part from the main bore (rim, nose), and opens the wall of that one between them. */
  #fork(f) {
    const { M, leaves, side } = f, dir = leaves ? 1 : -1, end = leaves ? this.long : 0, past = (s, k) => { const q = M.find(...this.at(s, k * this.half), 60); return !q || q.off * side > M.half; };
    const clear = this.find(...f.clear, 60).s, leave = k => { let s = clear; while (!past(s, k) && (end - s) * dir > 0) s += dir; while (past(s, k) && s > 0 && s < this.long) s -= dir; let a = s, b = s + dir; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (past(m, k)) b = m; else a = m; } return b; };
    [f.rim, f.nose] = [side, -side].map(k => clamp(leave(k), 0, this.long)); this.a = Math.min(this.a, this.long); const on = (s, k) => M.find(...this.at(s, k * this.half), 60).s, [a, b] = [on(f.rim, side), on(f.nose, -side)].sort((p, q) => p - q);
    M.gaps.push({ k: side, a, b, fork: true }); for (const c of M.cuts) for (const s of [a, b]) if (s > c.from && s < c.to && !c.rows.some(q => Math.abs(q.s - s) < .01)) c.rows.splice(c.rows.findIndex(q => q.s > s), 0, { ...c.rows[0], s }); for (const [k, s] of [[side, f.rim], [-side, f.nose]]) this.gaps.push(leaves ? { k, a: -Infinity, b: s } : { k, a: s, b: Infinity });
  }
  /** Where the main bore lies open as long as both are one road, its ramps included, as places along this one. */
  #above({ M, leaves, nose }) { const on = s => this.find(...M.at(s), 60)?.s ?? (leaves ? s : s - M.long + this.long); return [...M.cuts.map(q => [q.from, q.to]), ...M.forks.find(f => f.leaves === leaves)?.shared ?? []].map(q => q.map(on)).map(([p, q]) => leaves ? [p, Math.min(q, nose)] : [Math.max(p, nose), q]).filter(([p, q]) => q > p); }
  /** The bore at the end of all forks: itself, if it is no slip road. */
  get trunk() { return this.main?.trunk ?? this; }
  /** How far it still belongs to the main bore there: 1 before the fork, 0 a little behind it. */
  joined(s) { return Math.max(0, ...this.forks.map(f => this.#near(f, s))); }
  #near({ leaves, nose }, s) { return clamp(1 - (leaves ? s - nose : nose - s) / BLEND, 0, 1); }
  /** How far beside its line one drives: in the main bore in the middle of the lane there, which comes nearer to the line where that one ends narrower. */
  lead(s) { return this.forks.reduce((m, { M, aside, leaves, rim }) => m + aside * clamp((leaves ? rim - s : s - rim) / 20, 0, 1) * (M.narrow[leaves ? 0 : 1] < 1 ? soft((leaves ? s : this.long - s) / SLIM) : 1), 0); }
  /** Where it parts from the bore that it leaves, and from the one that it runs into; undefined without one. */
  get #rims() { return [true, false].map(leaves => this.forks.find(f => f.leaves === leaves)?.rim); }
  /** Its own part under the roof: [from, to]. Nothing if it parts from the main bore in the open. */
  get built() { const [from, into] = this.#rims; return [from ?? Math.min(this.a, into ?? Infinity), into ?? Math.max(this.b, from ?? -Infinity)]; }
  /** Its ramps. A slip road has one, and that is its own only from the fork on; none if it has a fork at both ends. */
  get ends() { const [from, into] = this.#rims, [a, b] = this.built; return [...from === undefined ? [[0, a]] : [], ...into === undefined ? [[b, this.long]] : []].filter(([p, q]) => !this.main || q - p > .01); }
  /** From where to where across it its road is its own: beside the fork the rest is that of the main bore. */
  span(s, half = this.half) {
    const at = this.forks.find(f => f.leaves ? s < f.nose : s > f.nose); if (!at) return [-half, half]; const { M, side } = at, f = k => { const q = M.find(...this.at(s, k * half), 60); return q.off * side - M.half; }, i = f(-side), o = f(side), t = clamp(-i / (o - i || 1), 0, 1), off = -side * half * (1 - 2 * t);
    return side > 0 ? [off, half] : [-half, off];
  }
  /** Pieces of S, a list of places along it, where the wall on side k stands; with open: where it does not; gaps: only those count. */
  runs(k, S, open = false, gaps = this.gaps) {
    const cuts = gaps.filter(g => g.k === k).sort((p, q) => p.a - q.a), first = S[0], last = S.at(-1), out = [], put = (a, b) => { a = Math.max(a, first); b = Math.min(b, last); if (b - a > .01) out.push([a, ...S.filter(s => s > a + .01 && s < b - .01), b]); }; let at = -Infinity;
    for (const g of cuts) { if (open) put(g.a, g.b); else put(at, g.a); at = g.b; } if (!open) put(at, Infinity); return out;
  }
  #lay(o) {
    const from = this.forks.find(f => f.leaves), into = this.forks.find(f => !f.leaves), n = this.p.length, out = 8, land = Array.from({ length: n + 2 * out }, (_, i) => this.ground(...this.along((i - out) * this.step))), first = from ? out + Math.ceil(from.nose / this.step) : this.low[0] !== null ? out : out + Math.round(this.level[0] / this.step), last = into ? out + Math.floor(into.nose / this.step) : this.low[1] !== null ? n - 1 + out : n - 1 + out - Math.round((this.level[1] ?? SIZE.level) / this.step), shared = h => { for (const { M, leaves } of this.forks) for (let i = leaves ? 0 : last; i <= (leaves ? first : h.length - 1); i++) h[i] = M.floor(clamp(M.find(...this.along((i - out) * this.step), 60)?.s ?? (leaves ? 0 : M.long), 0, M.long)); return h; }, low = this.low[0] !== null ? -Infinity : from ? o.dip?.[0] ?? -Infinity : Math.min(this.a, o.dip?.[0] ?? Infinity), up = into || this.low[1] !== null ? Infinity : Math.max(this.b, this.long - (o.dip?.[1] ?? Infinity)), top = land.map((_, i) => { const s = (i - out) * this.step; if (s < low - this.step || s > up + this.step) return Infinity; const [x, z] = this.along(s), deep = Math.min(Infinity, ...(o.under || []).map(u => Math.hypot(x - u.x, z - u.z) < u.wide ? u.low : Infinity)); return Math.min(deep, ...[-1, -.5, 0, .5, 1].map(k => this.ground(...this.at(s, k * (this.half + SIZE.wall))))) - SIZE.clear - SIZE.lid - SIZE.spare - (this.round > SIZE.round ? .35 : 0); });
    const [y0, y1] = this.low, far = n - 1 + out, sunk = h => { for (let i = 0; i < h.length; i++) if (y0 !== null && i <= out) h[i] = y0; else if (y1 !== null && i >= far) h[i] = y1; return h; };
    const over = i => { const [x, z] = this.along((i - out) * this.step); return Math.max(-Infinity, ...(o.above || []).map(u => Math.hypot(x - u.x, z - u.z) < u.wide ? u.high : -Infinity)); };
    let h = shared(sunk(land.slice())); stretch(h, land.map((y, i) => Math.max(Math.min(y - this.deep, top[i] - .5), over(i))), top, first, last);
    for (let r = 0; r < this.round; r++) h = h.map((v, i, a) => i && i < a.length - 1 ? (a[i - 1] + 2 * v + a[i + 1]) / 4 : v);
    for (const [y, end, way] of [[y0, out, 1], [y1, far, -1]]) if (y !== null) { const d = y - h[end]; for (let i = 0; i <= EASE; i++) h[end + way * i] += d * (1 - soft(i / EASE)); }
    return shared(h).slice(out, out + n);
  }
  /** As at(), but straight on beyond both ends. */
  along(s) { const e = s < 0 ? 0 : s > this.long ? this.long : s, [x, z] = this.at(e), [dx, dz] = this.d[e === this.long ? this.d.length - 1 : 0]; return [x + dx * (s - e), z + dz * (s - e)]; }
  /** How much of its width is left at s: it narrows over its last SLIM metres where the next bore is narrower, and everything across it with it. */
  squeeze(s) { const [w0, w1] = this.narrow; return w0 === 1 && w1 === 1 ? 1 : Math.min(w0 + (1 - w0) * soft(s / SLIM), w1 + (1 - w1) * soft((this.long - s) / SLIM)); }
  /** The place s metres along and off metres to the right. */
  at(s, off = 0) { if (off) off *= this.squeeze(s); const u = clamp(s / this.step, 0, this.p.length - 1), i = Math.min(this.p.length - 2, Math.floor(u)), t = u - i, m = k => this.p[i][k] + (this.p[i + 1][k] - this.p[i][k]) * t, dx = this.d[i][0] + (this.d[i + 1][0] - this.d[i][0]) * t, dz = this.d[i][1] + (this.d[i + 1][1] - this.d[i][1]) * t; return [m(0) - dz * off, m(1) + dx * off]; }
  /** Its bearing there, as a yaw. */
  yaw(s) { const [dx, dz] = this.d[clamp(Math.round(s / this.step), 0, this.d.length - 1)]; return Math.atan2(dx, -dz); }
  #boxes;
  /** Boxes round short pieces of it, walls included: a long one that runs aslant has half the town in its `box`. */
  get boxes() { return this.#boxes ??= Array.from({ length: Math.ceil((this.p.length - 1) / PIECE) }, (_, i) => boxOf(this.p.slice(i * PIECE, (i + 1) * PIECE + 1), this.half + SIZE.wall)); }
  /** Where x, z lies: { s, off }, or null if that is not on or near the line. s runs on before 0 and past the end. */
  find(x, z, reach = this.half + 2) {
    const [x0, z0, x1, z1] = this.box; if (x < x0 - 12 || z < z0 - 12 || x > x1 + 12 || z > z1 + 12) return null; let s = 0, cross = 0, len2 = 1, bd = Infinity; const P = this.p, n = P.length;
    for (let i = 0; i < n - 1; i++) { const [ax, az] = P[i], dx = P[i + 1][0] - ax, dz = P[i + 1][1] - az, L = dx * dx + dz * dz; let t = ((x - ax) * dx + (z - az) * dz) / L; if (i) t = Math.max(0, t); if (i < n - 2) t = Math.min(1, t); const ex = x - ax - dx * t, ez = z - az - dz * t, d = ex * ex + ez * ez; if (d < bd) { bd = d; s = (i + t) * this.step; cross = dx * ez - dz * ex; len2 = L; } }
    const off = cross / Math.sqrt(len2) / this.squeeze(s); return Math.abs(off) <= reach ? { s, off } : null;
  }
  /** How far x, z lies from its line: exact to a few metres far off. */
  away(x, z) { const [x0, z0, x1, z1] = this.box, out = Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1)); if (out > 1500) return out; let d = Infinity; for (let i = 0; i < this.p.length; i += 12) d = Math.min(d, Math.hypot(this.p[i][0] - x, this.p[i][1] - z)); return d; }
  /** Is s on its road, or on that of the next bore where it goes on into one without coming up? */
  holds(s) { return s >= (this.low[0] === null ? 0 : -OVER) && s <= this.long + (this.low[1] === null ? 0 : OVER); }
  /** Is s more than m metres from the street at its mouths? */
  sunk(s, m) { return (this.low[0] !== null || s > m) && (this.low[1] !== null || s < this.long - m); }
  /** The places where it reaches the street. */
  get mouths() { return this.ends.flatMap(([p, q]) => p ? this.low[1] === null ? [q] : [] : this.low[0] === null ? [p] : []); }
  /** Height of the road s metres along. */
  floor(s) { if (s < 0 && this.low[0] !== null) return this.road[0] + (this.road[1] - this.road[0]) * s / this.step; if (s > this.long && this.low[1] !== null) return this.road.at(-1) + (this.road.at(-1) - this.road.at(-2)) * (s - this.long) / this.step; const u = clamp(s / this.step, 0, this.road.length - 1), i = Math.min(this.road.length - 2, Math.floor(u)); return this.road[i] + (this.road[i + 1] - this.road[i]) * (u - i); }
  /** The same off metres to the right: level, but at both ends as the street lies there. */
  height(s, off) { const j = this.joined(s), y = j < 1 ? this.#own(s, off) : 0; if (!j) return y; const { M } = this.forks.find(f => this.#near(f, s) === j), f = M.find(...this.at(s, off), 60); return y + (M.height(f.s, f.off) - y) * j; }
  #own(s, off) { const e = Math.min(this.low[0] === null ? s : Infinity, this.low[1] === null ? this.long - s : Infinity) / 6; if (e >= 1) return this.floor(s); const k = 1 - Math.max(0, e), u = clamp(s, 0, this.long); return this.floor(s) + (this.ground(...this.at(u, off)) - this.floor(s)) * k * k * (3 - 2 * k); }
  /** From the road to the top of the slab over it. */
  get headroom() { return SIZE.clear + SIZE.lid; }
  slope(s, r = 1.4) { return (this.floor(s + r) - this.floor(s - r)) / (2 * r); }
  /** What has a roof: [from, to], one piece behind the other. */
  get roofs() { let at = this.a; const out = []; for (const [from, to] of [...this.open, ...this.shared].sort((p, q) => p[0] - q[0])) { if (to <= at || from >= this.b) continue; if (from > at + .5) out.push([at, from]); at = to; } if (at < this.b - .5) out.push([at, this.b]); return out; }
  /** Metres from s to the nearer end of the roof over it; without one over it, as many below 0 to the nearest. */
  cover(s) { let most = -Infinity; for (const [p, q] of this.roofs) most = Math.max(most, Math.min(s - p, q - s)); return most; }
  roofed(s) { return this.cover(s) > 0; }
  /** The place nearest to s with a roof over it. */
  roof(s) { let at = s, far = Infinity; for (const [p, q] of this.roofs) { const t = clamp(s, p, q), d = Math.abs(t - s); if (d < far) { far = d; at = t; } } return at; }
  /** Where the sky shows s metres along: [from, to] in metres to the right of its line, parapets included; null under a roof. */
  sky(s) { const c = this.cuts.find(c => s >= c.from && s <= c.to); if (!c) return null; const i = Math.max(1, c.rows.findIndex(q => q.s >= s)), p = c.rows[i - 1], q = c.rows[i], t = clamp((s - p.s) / (q.s - p.s || 1), 0, 1); return [p.l + (q.l - p.l) * t, p.r + (q.r - p.r) * t]; }
  /** How many metres the right side of a trench leans back at s, in steps of stone: trench.bank, and less over the last SLOPE of them towards the places trench.ease metres from either roof. */
  bank(s) { const { bank = 0, ease } = this.trench ?? {}, g = bank ? this.open.find(([p, q]) => s > p && s < q) : null; return g ? bank * soft((s - g[0] - ease[0]) / SLOPE) * soft((g[1] - ease[1] - s) / SLOPE) : 0; }
  /** All s where something is built: the steps of the line from a to b, with a and b themselves. */
  steps(a, b) { const L = [a]; for (let i = Math.ceil(a / this.step + .01); i * this.step < b - .01; i++) L.push(i * this.step); L.push(b); return L; }
  /** The open cuttings as four-cornered pieces of the map, edge to edge: [[x, z] x 4]. */
  holes() { return this.cuts.flatMap(({ rows }) => rows.slice(1).map((q, i) => { const p = rows[i]; return [this.at(p.s, p.l), this.at(p.s, p.r), this.at(q.s, q.r), this.at(q.s, q.l)]; })); }
  /** All of it whose road lies lower than y, in such pieces. */
  below(y) { const L = this.steps(0, this.long), w = this.half + SIZE.wall, far = s => this.at(s, w + this.bank(s)); return L.slice(1).flatMap((s, i) => this.floor((L[i] + s) / 2) < y ? [[this.at(L[i], -w), far(L[i]), far(s), this.at(s, -w)]] : []); }
  /** Its side walls for whatever drives in it, as [x, z, x, z, height of the road there]. */
  walls(off) { return [-1, 1].flatMap(k => this.runs(k, this.steps(0, this.long)).flatMap(L => L.slice(1).map((s, i) => [...this.at(L[i], k * off), ...this.at(s, k * off), this.floor(s)]))); }
  /** Both side walls as [x, z, x, z], from a to b, off metres from the middle. */
  sides(off, a = 0, b = this.long) { const L = this.steps(a, b); return [-off, off].flatMap(k => L.slice(1).map((s, i) => [...this.at(L[i], k), ...this.at(s, k)])); }
}
