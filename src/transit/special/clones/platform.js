// Platforms put together piece by piece, for stations that are to look like themselves: a station's own file says in look(b) what stands where, b knows how. Takes the place of kit/platform.js (same answer, same `finish`), so halls, trains and signs work as everywhere.
// Along the way of the part: -z is where its first track leads, x to its right, y 0 the platform. "side" is a strip of platform: q.wall 1 (its wall is at the right) or -1.
import * as THREE from 'three'; import { T, point } from '../../timetable.js'; import { Shape, Way, breath } from '../../kit/shape.js'; import { hang, signs, Screen, plainStreet } from '../../kit/signs.js'; import { band, strip, stops } from './signs.js';

const wide = l => l === 'L1' ? 1.62 : /^(L6|L7|S|L8|R|FGC)/.test(l) ? 1.48 : 1.44, gauge = l => l === 'L1' ? 1.674 : 1.435, mm = (a, b) => [Math.min(a, b), Math.max(a, b)];

/** What every station has in the same colours. */
const STUFF = {
  lamp: { kind: 'glow', color: '#fffaf2', glow: 6.5 }, tray: { kind: 'paint', color: '#3a3c3d', gloss: .3 }, black: { kind: 'paint', color: '#0b0b0c', gloss: .3 }, iron: { kind: 'paint', color: '#1c1a18', gloss: .25 }, steel: { kind: 'metal', color: '#b9bcbb', gloss: .78 }, zinc: { kind: 'metal', color: '#8d9091', gloss: .55 }, dull: { kind: 'metal', color: '#6f7172', gloss: .5 },
  rail: { kind: 'rail', color: '#a39b90', gloss: .8 }, rust: { kind: 'plain', color: '#2c1f18' }, pad: { kind: 'plain', color: '#17130f' }, bed: { kind: 'bed', color: '#2e2823' }, slab: { kind: 'bed', color: '#4b443d' }, stones: { kind: 'ballast', color: '#3a342e' }, soot: { kind: 'soot', color: '#1d1c1b', gloss: .3, size: [0, 0] }, under: { kind: 'soot', color: '#0c0b0b', size: [0, 0] },
  edge: { kind: 'stone', color: '#d3c8b2', joint: '#8f8574', gloss: .5, size: [60, 60], gap: .25 }, groove: { kind: 'plain', color: '#2b2824' }, guide: { kind: 'stone', color: '#d3c8b2', joint: '#3a3631', gloss: .5, size: [7.6, 40], gap: 1.6 }, yellow: { kind: 'paint', color: '#eab700', gloss: .5 }, red: { kind: 'paint', color: '#c4121d', gloss: .6 }, white: { kind: 'paint', color: '#e9e7e1', gloss: .5 }, glass: { kind: 'plain', color: '#0c1012', gloss: 1 } };

export const clone = look => (S, part, V, sheet, zone) => {
  const line = V.line, half = (part.length || 90) / 2, fr = S.frame, y = V.A.y - fr.y, mid = V.B ? V.B.side / 2 : 0, rim = wide(line.id), Wd = [].concat(part.platform || 3.4), F = S.floors, lay = part.layout;
  const P = [], c0 = Math.cos(-fr.yaw), s0 = Math.sin(-fr.yaw); for (let s = -half - 30; s <= half + 30.1; s += 4) { const p = point(V.A.W, V.A.m + s, {}), x = p.x + Math.cos(p.yaw) * mid - fr.x, z = p.z + Math.sin(p.yaw) * mid - fr.z; P.push([x * c0 - z * s0, x * s0 + z * c0]); } const way = new Way(P, -half - 30);
  const xA = -mid, tracks = V.B ? [Math.min(xA, mid), Math.max(xA, mid)] : [0], last = tracks[tracks.length - 1], strips = [];
  if (lay === 'island') strips.push({ x0: tracks[0] + rim, x1: last - rim, wall: 0, rims: [-1, 1] }); else { if (lay === 'both' && last - tracks[0] > 2 * rim + 2) strips.push({ x0: tracks[0] + rim, x1: last - rim, wall: 0, rims: [-1, 1] }); if (V.B || lay !== 'single' || part.side !== -1) { const a = last + rim; strips.push({ x0: a, x1: a + (Wd[lay === 'both' ? 2 : 0] || Wd[0]), wall: 1, rims: [-1] }); } if (V.B || lay === 'single' && part.side < 0) { const a = tracks[0] - rim; strips.push({ x0: a - (Wd[lay === 'both' ? 0 : 1] || Wd[0]), x1: a, wall: -1, rims: [1] }); } }
  const X0 = Math.min(tracks[0] - rim - .9, ...strips.map(q => q.x0)), X1 = Math.max(last + rim + .9, ...strips.map(q => q.x1)), h = part.high || 4.4, fin = o => S.finishes.add(typeof o === 'string' ? STUFF[o] : o);
  const out = { S, part, V, way, y, half, tracks, strips, X0, X1, zone, light: null, exits: [], crown: () => h, h, floor: 0, sheet, finishes: {}, holes: [] }, b = new Build(out, { fin, rim, line, xA });
  out.light = b.light([], {}); out.finish = async cut => { b.cut = cut || []; F.in(zone); await look(b, part); F.in(zone); b.walk(); };
  return out;
};

class Build {
  constructor(P, o) { Object.assign(this, o); this.P = P; this.S = P.S; this.half = P.half; this.y = P.y; this.way = P.way; this.lamp = P.light; this.sides = P.strips.filter(q => q.wall); this.cut = []; this.lit = 0; this.facts = P.S.facts; }
  /** The light of what follows. rows: [[x, y, power, warm, z0, z1], ...]; power below nought: a tray over it lets light down only. amb: from everywhere; room: what is mirrored as [ceiling, walls, floor]. */
  light(rows, { amb = .06, room = [.05, .3, .1], high = this.P.h, box, day } = {}) { const { P, half, y } = this, v = q => Array.isArray(q) ? q : [q, q * .98, q * .93]; P.light = this.lamp = { box: box || [P.X0, y, -half, P.X1, y + high, half], tubes: rows.map(([x, yy, p, w = .14, z0 = half - .5, z1 = -half + .5]) => [x, y + yy, z0, x, y + yy, z1, p, w]), amb: v(amb), room: room.map(v), ...(day && { day }) }; return P.light; }
  /** x of a place on a side: r metres in from the rim, or w metres out from the wall. */
  at(q, { r, w }) { const s = q.wall; return r !== undefined ? (s > 0 ? q.x0 + r : q.x1 - r) : (s > 0 ? q.x1 - w : q.x0 + w); }
  /** A room of finishes, one of letters and pictures, one of glass: all along the platform. y is that of the platform. */
  async room(fn, light) { await breath(); const { S, P } = this; S.floors.in(P.zone); return S.room(light || this.lamp, s => s.along(P.way, () => s.at(0, P.y, 0, 0, () => fn(s)))); }
  async letters(fn, o = {}) { await breath(); const { S, P } = this; S.floors.in(P.zone); return S.room({ ...this.lamp, map: P.sheet.map, ...o }, s => s.along(P.way, () => s.at(0, P.y, 0, 0, () => fn(s, P.sheet)))); }

  // ---- ground
  /** Floors. o: { main, edge: width, grooves: [m from the rim], guide: [from, to] in m from the rim, warn: a yellow strip [from, to], rimFin, foot: a gutter along the wall } */
  async floor({ main, edge = .62, grooves = [.36, .47], groove = .035, guide = [1.2, 1.55], warn, edgeFin = 'edge', guideFin = 'guide', dots, lip = .16, face = 'under', lipFin } = {}) {
    const { P, half, fin } = this, f = fin(main), e = fin(edgeFin), g = fin('groove'), gd = fin(guideFin), u = fin(face), bl = fin('black'); P.floor = P.finishes.floor = f; P.finishes.roof ??= f;
    await this.room(s => { for (const q of P.strips) { let [a0, a1] = [q.x0, q.x1]; for (const r of q.rims) { const a = r < 0 ? q.x0 : q.x1, i = -r, lo = (p, v) => mm(a + i * p, a + i * v), [e0, e1] = lo(0, edge); s.floor(e0, -half, e1, half, 0, e); s.box(e0, -lip, -half, e1, 0, half, fin(lipFin || edgeFin), 'YzZ' + (r < 0 ? 'X' : 'x')); for (const v of grooves) s.floor(...pair(lo(v, v + groove), half), .002, g); if (guide) s.floor(...pair(lo(...guide), half), .003, gd); if (warn) s.floor(...pair(lo(...warn), half), .004, fin({ kind: 'tactile', color: '#f0c400', size: [5, 5], gloss: .4 })); if (dots) s.floor(...pair(lo(...dots), half), .004, fin({ kind: 'tactile', color: '#cfc6b2', size: [7, 7], gloss: .3 }));
        if (r < 0) a0 += edge; else a1 -= edge; const w = a + i * .2; s.quad([w, -1.4, r < 0 ? -half : half], [w, -1.4, r < 0 ? half : -half], [w, -lip, r < 0 ? half : -half], [w, -lip, r < 0 ? -half : half], u, { k: [.25, .25, .8, .8] }); s.ceil(...pair(lo(0, .2), half), -lip, bl); }
      s.floor(a0, -half, a1, half, 0, f); } }); }
  /** Beds and rails. bed: slab (concrete, rails on pads) or stones (ballast and sleepers). mids: a raised strip of concrete between the tracks. */
  async track({ bed = 'slab', mids = true, out = .9, pit = 'bed', gap = .6 } = {}) {
    const { P, half, fin, rim } = this, [rl, ru, pd, st, sl, pt] = ['rail', 'rust', 'pad', 'stones', 'slab', pit].map(fin), G = gauge(this.line.id) / 2, L = P.tracks, tie = fin({ kind: 'bed', color: '#4a433b' }), a = P.strips.reduce((m, q) => Math.min(m, q.x0), L[0] - rim - out), z = P.strips.reduce((m, q) => Math.max(m, q.x1), L[L.length - 1] + rim + out);
    await this.room(s => { s.floor(Math.max(a, L[0] - rim - out), -half - 1, Math.min(z, L[L.length - 1] + rim + out), half + 1, -1.36, bed === 'stones' ? st : pt);
      for (const x of L) { if (bed === 'slab') { s.box(x - G - .38, -1.36, -half - 1, x + G + .38, -1.22, half + 1, sl, 'yzZ'); s.floor(x - .3, -half - 1, x + .3, half + 1, -1.218, pt); } for (const g of [-G, G]) { s.box(x + g - .034, -1.12, -half - 1, x + g + .034, -1.05, half + 1, rl, 'yzZ'); s.box(x + g - .07, -1.2, -half - 1, x + g + .07, -1.12, half + 1, ru, 'yzZ'); if (bed === 'slab') for (let z = -half; z < half; z += .75) s.box(x + g - .15, -1.22, z - .09, x + g + .15, -1.15, z + .09, pd, 'y'); } if (bed !== 'slab') for (let z = -half; z < half; z += gap) s.box(x - G - .48, -1.36, z - .11, x + G + .48, -1.19, z + .11, tie, 'y'); }
      if (mids && L.length > 1 && L[1] - L[0] < 5) { const m = (L[0] + L[1]) / 2; s.box(m - .28, -1.36, -half - 1, m + .28, -1.12, half + 1, sl, 'yzZ'); } }); }

  // ---- above
  /** A vault from wall to wall: springs at `spring` over the edge x0..x1, crown at `top`. fn(z0, z1) for stretches with another cover. */
  async vault({ x0 = this.P.X0, x1 = this.P.X1, spring = 2.4, top = 5, pow = 2, f, z0 = -this.half, z1 = this.half, n = 22, keep = true, k = 1 }) {
    const m = (x0 + x1) / 2, r = (x1 - x0) / 2, c = x => spring + (top - spring) * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs((x - m) / r)), pow)), 1 / pow); if (keep) { this.crown = c; this.P.crown = c; } const id = this.fin(f), xs = Array.from({ length: n + 1 }, (_, i) => m - r * Math.cos(Math.PI * i / n));
    await this.room(s => s.sweep(xs.map(x => [x, c(x)]), z1, z0, id, { k })); return c; }
  /** Any line [[x, y], ...] from left to right over her head (or up a wall), drawn along the platform. */
  async skin(line, f, o = {}) { const id = Array.isArray(f) ? f.map(this.fin) : this.fin(f); await this.room(s => s.sweep(line, o.z1 ?? this.half, o.z0 ?? -this.half, id, { k: o.k, flip: o.flip })); }
  async ceiling(h, f, { x0 = this.P.X0, x1 = this.P.X1, z0 = -this.half, z1 = this.half, beams, keep = true, k } = {}) { if (keep) this.crown = this.P.crown = () => h; const id = this.fin(f), bm = beams && this.fin(beams.f); await this.room(s => { s.ceil(x0, z0, x1, z1, h, id, { k }); if (beams) for (let z = z0 + beams.every / 2; z < z1; z += beams.every) s.box(x0, h - beams.h, z - beams.w / 2, x1, h, z + beams.w / 2, bm, 'YxX'); }); }
  /** Long lamps over the platforms: rows of [x, y, width]; tray: how it is held, posts: metres between the rods that hold it. */
  async lamps(rows, { piece = 1.5, gap = .03, tray = 'tray', posts = 3, deep = .07, rod = true, z0 = -this.half + .4, z1 = this.half - .4 } = {}) { const l = this.fin('lamp'), t = this.fin(tray), i = this.fin('iron'); await this.room(s => { for (const [x, y, w = .1, on = piece] of rows) { s.box(x - w / 2 - .02, y + .012, z0, x + w / 2 + .02, y + deep + .012, z1, t); for (let z = z0; z < z1 - .3; z += on + gap) s.box(x - w / 2, y - .012, z, x + w / 2, y + .014, Math.min(z1, z + on), l, 'Y'); if (rod) for (let z = z0 + 1; z < z1; z += posts) { const c = this.crown(x) + .1; if (c > y + .1) s.rod([x, y + deep, z], [x, c, z], .009, i, 5); } } }); }
  /** Things that run along: [[x, y, r, finish], ...] */
  async pipes(L) { await this.room(s => { for (const [x, y, r, f, rings] of L) { const id = this.fin(f || 'iron'); s.rod([x, y, this.half], [x, y, -this.half], r, id, r > .1 ? 18 : 7); if (rings) for (let z = -this.half + rings / 2; z < this.half; z += rings) s.rod([x, y, z - .035], [x, y, z + .035], r + .018, id, 18, r + .018, true); } }); }
  /** Bars across, every so many metres: [x0, x1, y, height, width] */
  async bars(L, every, f = 'zinc', off = 0) { const id = this.fin(f); await this.room(s => { for (let z = -this.half + every / 2 + off; z < this.half; z += every) for (const [a, b, y, h = .06, w = .045] of L) s.box(a, y - h / 2, z - w / 2, b, y + h / 2, z + w / 2, id); }); }
  /** The rail over each track that feeds the trains, on its bars and posts. */
  async wire({ y = 3.95, every = 9, arm = .75, r = .07, f = 'iron', x } = {}) { const id = this.fin(f), dk = this.fin('pad'); await this.room(s => { for (const t of x || this.P.tracks) { s.box(t - r * .55, y - r, -this.half, t + r * .55, y + r, this.half, id, 'zZ'); s.box(t - .02, y - r - .035, -this.half, t + .02, y - r, this.half, dk, 'zZ'); for (let z = -this.half + every / 2; z < this.half; z += every) { s.box(t - arm, y + .14, z - .045, t + arm, y + .22, z + .045, id); for (const d of [-.42, .42]) s.rod([t + d * arm / .75, y + .22, z], [t + d * arm / .75, y + .04, z], .035, id, 8); s.box(t - .05, y + .2, z - .05, t + .05, this.crown(t) + .1, z + .05, id, 'yY'); s.box(t - .16, this.crown(t) - .06, z - .13, t + .16, this.crown(t) + .1, z + .13, id, 'Y'); } } }); }

  // ---- walls
  /** Pieces along the wall of a side, one after the other: [[metres, fn], ...] again and again; fn(e, i) builds one. e: see Bay. from: metres from the end of the platform. */
  async bays(q, L, { from = 0, till = 2 * this.half, off = 0, light, once } = {}) {
    const { P, S } = this, a = new Shape(), t = new Shape(), g = new Shape(), len = till; for (const s of [a, t, g]) { s.way = P.way; s.m = new THREE.Matrix4().makeTranslation(0, P.y, 0); }
    let u = from, i = off; const sum = L.reduce((n, l) => n + l[0], 0), n = Math.max(1, Math.round((len - from) / sum)), k = once ? 1 : (len - from) / (n * sum); for (let r = 0; r < (once ? 1 : n); r++) for (const [w, fn] of L) { const W = w * k; if (u + W > len + .01) break; fn(new Bay(this, q, u, W, a, t, g), i++); u += W; await breath(); }
    S.floors.in(P.zone); const put = (s, o) => { if (s.size) S.room({ ...(light || this.lamp), ...o }, r => Object.assign(r, { p: s.p, n: s.n, u: s.u, f: s.f, k: s.k, t: s.t, i: s.i, q: s.q, a: s.a })); }; put(a); await breath(); put(t, { map: P.sheet.map }); put(g, { clear: true }); }
  /** Upright faces of the whole length: layers [[from, to, finish], ...] at x, facing the way of `to` (1 or -1). */
  async wall(x, L, to, { z0 = -this.half, z1 = this.half, k } = {}) { await this.room(s => { for (const [a, c, f] of L) { const p = to < 0 ? [[x, z0], [x, z1]] : [[x, z1], [x, z0]]; s.wall(p[0], p[1], a, c, this.fin(f), { k }); } }); }
  /** Ends: a wall over each strip with the ways out left open, and the dark over the tracks from `mouth` up. */
  async ends({ f, mouth = 3.6, top = this.P.h + .2, over = 'black', lintel = 2.4, reach = .02, only } = {}) { const { P, half, rim } = this, w = this.fin(f), o = this.fin(over), L = P.tracks; await this.room(s => { for (const e of only || [-1, 1]) { const z = e * half, face = (a, c, y0, y1, id) => { if (c - a < .01 || y1 - y0 < .01) return; if (e < 0) s.wall([a, z], [c, z], y0, y1, id); else s.wall([c, z], [a, z], y0, y1, id); }; for (const q of P.strips) { let x = q.x0; for (const c of [...this.holes(e, q), null]) { const to = c ? c.x0 : q.x1; face(x, to, -1.4, top, w); if (c) { face(c.x0, c.x1, lintel, top, w); x = c.x1; } } } for (const t of L) face(t - rim - reach, t + rim + reach, mouth, top, o); } }); }
  holes(e, q) { return this.cut.filter(c => c.end === e && c.x0 >= q.x0 - .5 && c.x1 <= q.x1 + .5).sort((a, c) => a.x0 - c.x0); }

  // ---- lettering
  /** The coloured band with the name and the black one over it. d: how far it stands off the wall, tilt: how far its top leans in. */
  async band(q, { y = 2.2, h = .34, d = .06, tilt = .05, color = this.line.color, ink = '#fff', len = 8, top = .24, back = 'black', map = 1, lit = .26, logo = 'M', capital = 0 } = {}) {
    const { P, S, half, line } = this, n = Math.round(2 * half / len), w = 2 * half / n, name = S.facts.name, others = (S.station?.lines || []).filter(l => l !== line.id).map(l => T.lines.find(o => o.id === l)).filter(l => l && l.kind !== 'bus'), street = plainStreet(S.facts.entrances?.[0]?.street), street2 = plainStreet(S.facts.entrances?.at(-1)?.street), s0 = q.wall, X = this.at(q, { w: d }), Y = this.at(q, { w: d + tilt }), Z = this.at(q, { w: d + tilt * (1 + top / h) }), bk = this.fin(back);
    await this.letters((s, sh) => { const B = band(sh, line, name, color, ink, logo), A = [strip(sh, line, street, others, 0), strip(sh, line, street2, others, 1)], M = stops(sh, line, lineStops(line), name), face = (r, xa, xb, y0, y1, z, l, k) => { const a = z - l / 2 * s0, c = z + l / 2 * s0; s.quad([xa, y0, a], [xa, y0, c], [xb, y1, c], [xb, y1, a], 0, { k, uv: [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]] }); };
      for (let i = 0; i < n; i++) { const z = -half + (i + .5) * w; face(B, X, Y, y, y + h, z, w, lit); if (!top) continue; face(A[i % 2], Y, Z, y + h, y + h + top, z, w, lit * .8); if (map && i % 3 === 1) { const e = .012 * s0, l = 3.2; face(M, X - e, Z - e, y + .01, y + h + top, z + s0 * (w / 2 - l / 2 - .3), l, lit * 1.2); } } });
    await this.room(s => { const W = this.at(q, { w: 0 }), a = mm(W, X), c = mm(W, Z); s.box(a[0], y - .012, -half, a[1], y, half, bk, 'zZY'); s.box(c[0], y + h + top, -half, c[1], y + h + top + .015, half, bk, 'zZ'); }); }
  /** Hanging signs and the screens with the next trains. */
  async signs({ way = [-.72, .05, .7], screen = [-.42, .4], y = 2.5, x: dx } = {}) {
    const { P, S, half, line, xA } = this, V = P.V, ends = V.all.filter(q => q === V.A || q === V.B).map(q => line.patterns?.find(p => p.way === q.i)?.to || T.tracks[q.i].stops.at(-1)?.stop.name || ''), street = plainStreet(S.facts.entrances?.[0]?.street), bl = this.fin('tray'), pos = q => dx !== undefined && q.wall ? this.at(q, { r: dx }) : (q.x0 + q.x1) / 2;
    await this.letters((s, sh) => { for (const q of P.strips) { const d = q.wall, x = pos(q), to = ends[d >= 0 ? (xA > 0 || !V.B ? 0 : 1) : xA < 0 ? 0 : 1] || ''; for (const f of way) { const z = half * f; hang(s, signs.way(sh, line, to, S.facts.name), x, y + .02, z + .03, 1.9, .27, 0, .35); hang(s, signs.exit(sh, street), x, y + .02, z - .03, 1.9, .27, Math.PI, .35); } } });
    await this.room(s => { for (const q of P.strips) { const x = pos(q); for (const f of way) { const z = half * f; s.box(x - .97, y, z - .028, x + .97, y + .31, z + .028, bl); for (const u of [-.8, .8]) s.rod([x + u, y + .3, z], [x + u, this.crown(x + u) + .1, z], .012, bl, 5); } for (const f of screen) { const z = half * f; s.box(x - .52, y - .08, z - .05, x + .52, y + .34, z + .05, bl); s.rod([x, y + .34, z], [x, this.crown(x) + .1, z], .025, bl, 6); } } });
    for (const q of P.strips) { await breath(); const i = q.wall ? (q.wall > 0) === (xA > 0 || !V.B) ? 0 : 1 : 0, t = V.B ? [V.A, V.B][i] : V.A, scr = new Screen(), x = pos(q); S.floors.in(P.zone); S.room({ ...this.lamp, map: scr.map, glow: 1.3 }, s => s.along(P.way, () => s.at(0, P.y, 0, 0, () => { for (const f of screen) for (const [e, a] of [[.055, 0], [-.055, Math.PI]]) hang(s, [0, 0, 1, 1], x, y - .05, half * f + e, .98, .36, a, .8); }))); const same = V.all.filter(o => o.back === t.back && Math.abs(o.side - t.side) < 2.2); S.screens.push({ scr, line, zone: P.zone, stops: [...new Set(same.map(o => o.stop))], ways: new Set(same.map(o => o.i)), to: ends[i] || '' }); } }

  // ---- what she walks on
  walk() { const { P, half, S } = this, F = S.floors, { way, y } = P;
    for (const q of P.strips) { F.lay(way, q.x0, half, q.x1, -half, y, y, { top: 3.2, sound: 'stone' }); for (const r of q.rims) { const x = r < 0 ? q.x0 + .02 : q.x1 - .02; F.fence(way, [x, half], [x, -half], y - .3, y + 2, { edge: true }); } if (q.wall) { const x = q.wall > 0 ? q.x1 : q.x0; F.fence(way, [x, -half], [x, half], y - .2, y + 4); } for (const e of [-1, 1]) { let x = q.x0; for (const c of [...this.holes(e, q), null]) { F.fence(way, [x, e * half], [c ? c.x0 : q.x1, e * half], y - .2, y + 4); if (c) x = c.x1; } } }
    for (const q of P.strips) for (let i = 0; i < 9; i++) { const w = q.wall ? (q.wall > 0 ? q.x1 - .8 : q.x0 + .8) : (q.x0 + q.x1) / 2, [px, pz] = way.out(w + ((i * 37) % 10 / 10 - .5) * .8, -half + 6 + i * (2 * half - 12) / 8); S.spots.push({ ...S.world(px, y, pz, 0), side: q.wall || 1, part: this.line.id, zone: P.zone }); } }
  /** Something that stands on the platform: shut to her. */
  block(x0, z0, x1, z1, h = 2) { const c = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; for (let i = 0; i < 4; i++) this.S.floors.fence(this.way, c[i], c[(i + 1) % 4], this.y, this.y + h); }
  seat(x, z, yaw, high = .46) { const { S, way, y } = this, [px, pz] = way.out(x, z), o = way.at(-z); S.seats.push({ ...S.world(px, y, pz, yaw + o.yaw), high, zone: this.P.zone }); }
}
const pair = ([a, c], half) => [a, -half, c, half];

/** One piece of a wall, w metres of it, seen from the platform: u runs to the right, d comes out of the wall towards her, y up. */
class Bay {
  constructor(b, q, at, w, a, t, g) { this.b = b; this.q = q; this.w = w; this.a = a; this.t = t; this.g = g; this.at = at; this.s = q.wall; this.x = q.wall > 0 ? q.x1 : q.x0; this.z0 = q.wall > 0 ? -b.half + at : b.half - at; }
  X(d) { return this.x - this.s * d; } Z(u) { return this.z0 + this.s * u; }
  P(u, y, d = 0) { return [this.X(d), y, this.Z(u)]; }
  /** An upright face; d may be [below, above]: it leans. */
  face(u0, u1, y0, y1, f, d = 0, o = {}) { const [p, r] = Array.isArray(d) ? d : [d, d]; this.a.quad(this.P(u0, y0, p), this.P(u1, y0, p), this.P(u1, y1, r), this.P(u0, y1, r), this.b.fin(f), { ...o, uv: [[u0 + this.at, y0], [u1 + this.at, y0], [u1 + this.at, y1], [u0 + this.at, y1]] }); return this; }
  /** Layers from bottom to top over the whole width: [[from, to, finish], ...] */
  layers(L, d = 0) { for (const [y0, y1, f] of L) this.face(0, this.w, y0, y1, f, d); return this; }
  /** A curved sheet: [[d, y], ...] from below upwards. */
  curve(line, u0, u1, f, o = {}) { let v = 0; const id = this.b.fin(f), n = line.length; for (let i = 1; i < n; i++) { const [d0, y0] = line[i - 1], [d1, y1] = line[i], l = Math.hypot(d1 - d0, y1 - y0), k = o.k ? [o.k(i - 1), o.k(i - 1), o.k(i), o.k(i)] : 1; this.a.quad(this.P(u0, y0, d0), this.P(u1, y0, d0), this.P(u1, y1, d1), this.P(u0, y1, d1), id, { k, uv: [[u0 + this.at, v], [u1 + this.at, v], [u1 + this.at, v + l], [u0 + this.at, v + l]] }); v += l; } return this; }
  /** The upright side of such a hollow, between the plane d and the curve; to 1: seen from the right. */
  cheek(u, line, d, f, to) { const id = this.b.fin(f); for (let i = 1; i < line.length; i++) { const [d0, y0] = line[i - 1], [d1, y1] = line[i], q = [this.P(u, y0, d0), this.P(u, y0, d), this.P(u, y1, d), this.P(u, y1, d1)]; if (to > 0) q.reverse(); this.a.quad(...q, id, { k: .8 }); } return this; }
  box(u0, u1, y0, y1, d0, d1, f, skip = '') { const [x0, x1] = mm(this.X(d0), this.X(d1)), [z0, z1] = mm(this.Z(u0), this.Z(u1)); this.a.box(x0, y0, z0, x1, y1, z1, this.b.fin(f), skip); return this; }
  rod(p, q, r, f = 'steel', n = 8) { this.a.rod(this.P(...p), this.P(...q), r, this.b.fin(f), n); return this; }
  pane(u0, u1, y0, y1, d, f = { kind: 'plain', color: '#bcd2cf', gloss: 1 }) { this.g.quad(this.P(u0, y0, d), this.P(u1, y0, d), this.P(u1, y1, d), this.P(u0, y1, d), this.b.fin(f)); return this; }
  /** A picture or lettering of the sheet, its lower left corner at u, y. */
  pic(r, u, y, w, h, d = .02, glow = .14, lean = 0) { this.t.quad(this.P(u, y, d), this.P(u + w, y, d), this.P(u + w, y + h, d + lean), this.P(u, y + h, d + lean), 0, { k: glow, uv: [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]] }); return this; }
  /** A lit frame with one of our own pictures of the city. */
  poster(u, y, w, h, i, { d = .1, glow = .7, f = 'black', rim = .06 } = {}) { this.box(u, u + w, y, y + h, 0, d, f); return this.pic(signs.art(this.b.P.sheet, i % 6), u + rim, y + rim, w - 2 * rim, h - 2 * rim, d + .004, glow); }
  plan(u, y, w = 1.7, h = 1.2, d = .05) { this.box(u - .05, u + w + .05, y - .05, y + h + .05, 0, d, 'zinc'); return this.pic(signs.plan(this.b.P.sheet, T.lines.filter(l => l.kind !== 'bus')), u, y, w, h, d + .004, .3); }
  fire(u, y = 1.15) { this.box(u, u + .34, y - .5, y + .35, 0, .2, 'red'); return this.pic(signs.fire(this.b.P.sheet), u + .07, y - .3, .2, .4, .204, .1); }
  /** The yellow post for help. */
  help(u, d = .42) { this.box(u - .13, u + .13, 0, 2.1, d - .11, d + .11, 'yellow'); const r = signs.sos(this.b.P.sheet); this.pic(r, u - .1, .95, .2, 1.1, d + .115, .2); const x = mm(this.X(d - .2), this.X(d + .2)), z = this.Z(u); this.b.block(x[0], z - .2, x[1], z + .2); return this; }
  bin(u, d = .32, f = 'steel') { return this.rod([u, .1, d], [u, .85, d], .17, f, 16).rod([u, .85, d], [u, .87, d], .19, 'black', 16); }
  /** A bag on a ring: what hangs on the platforms since the bins went. */
  bag(u, d = .3) { return this.rod([u, 0, d], [u, 1, d], .02, 'steel').rod([u, .98, d + .15], [u, 1.0, d + .15], .14, 'zinc', 14).rod([u, .45, d + .15], [u, .97, d + .15], .09, { kind: 'plain', color: '#c9ccc9', gloss: .7 }, 12); }
  /** A red and white machine that sells drinks. */
  vend(u, w = .9, d = .75) { this.box(u, u + w, .02, 1.95, 0, d, 'red'); this.pic(signs.art(this.b.P.sheet, 2), u + .06, .55, w * .62, 1.25, d + .004, .8); this.box(u + w * .74, u + w * .92, .95, 1.45, d, d + .02, 'black'); const x = mm(this.X(0), this.X(d + .1)), z = mm(this.Z(u), this.Z(u + w)); this.b.block(x[0], z[0], x[1], z[1]); return this; }
  /** Places to sit along u0..u1, d from the wall. */
  sits(u0, u1, d = .25, high = .46, step = .72) { for (let u = u0 + step / 2; u < u1; u += step) this.b.seat(this.X(d), this.Z(u), -this.s * Math.PI / 2, high); return this; }
}
const lineStops = line => { let b = []; T.tracks.forEach(t => { if (t.lines.some(q => q === line.i || q?.id === line.id || q === line.id) && t.stops.length > b.length) b = t.stops.map(s => s.stop.name); }); return b; };
