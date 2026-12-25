// The buses of this minute, in the traffic. The timetable says where each one ought to be; the traffic (src/traffic.js) drives it there, with its lights, queues and people.
// A bus that is late drives a little faster, one that is early takes its time and waits at the stop. Whoever is more than a minute off is put right where nobody sees it.
//   buses.v   the vehicles, each with v.run (its trip) and v.route (its way)      v.halt   metres to where its front must stop      v.open 0..1   its doors
import { clamp, damp } from '../data.js';
import { Ways } from './bus/way.js';
const NOSE = 1.3, FAR = 262, LATE = 55; // metres from the stop's post to the front of the bus; how far away buses are kept; seconds
/** Lines that run with the long bus. The timetable does not say it. */
const LONG = new Set(['H8', 'H10', 'H12', 'H16', 'D20', 'D50', 'V15', 'X1']);
export const kindOf = (op, line) => /^A[12]$/.test(line) ? 'aerobus' : op === 'amb' ? 'amb_bus' : LONG.has(line) ? 'tmb_bus_long' : 'tmb_bus';
const A = {}, B0 = {}, F = {};

export class Buses {
  /** source.runs() gives the trips under way: [{ id, op, line, to, stops: [ids], names, t: [service seconds at each stop] }]; source.now() the service seconds. */
  constructor({ traffic, streets, source, board }) { this.t = traffic; this.s = streets; this.source = source; this.board = board; this.runs = []; this.cur = 0; this.age = 9; this.by = new Map(); this.rails = []; this.stats = { put: 0, right: 0, off: [] }; traffic.buses = this; }
  async load(data) { this.ways = new Ways(data || await fetch('./data/transit/ways.json').then(r => r.json()), this.s); const S = this.s, lines = new Map(); for (const w of this.ways.all) for (const p of w.o.p) if (typeof p[1] === 'string' && S.one[p[0] >> 1] && !(p[0] & 1)) lines.set(p[0] >> 1, 1); this.t.against = this.against = lines; return this; }
  get v() { return this.t.v.filter(v => v.run); }
  /** Seconds of the service day; a trip begun before midnight counts on past 86400. */
  get now() { return this.source.now(); }
  /** Where the timetable wants the front of the bus, in metres along its way. */
  target(r, s) { const T = r.t, M = r.way.stops, n = T.length; if (s <= T[0]) return M[0]; if (s >= T[n - 1]) return M[n - 1]; let a = 0, b = n - 1; while (a < b - 1) { const c = (a + b) >> 1; if (T[c] <= s) a = c; else b = c; } const d = T[b] - T[a], w = Math.min(12, d * .3); /* it stands a while before it goes on */ return M[a] + (M[b] - M[a]) * clamp((s - T[a] - w) / Math.max(1, d - w), 0, 1); }
  /** Seconds the front at metre m is behind the timetable (early: less than nothing). */
  late(r, m, s) { const T = r.t, M = r.way.stops, n = M.length; if (m <= M[0]) return s - T[0]; let a = 0; while (a < n - 2 && M[a + 1] < m) a++; const k = clamp((m - M[a]) / Math.max(1, M[a + 1] - M[a]), 0, 1), d = T[a + 1] - T[a], w = Math.min(12, d * .3); return s - (T[a] + (k > 0 ? w + (d - w) * k : 0)); }

  /** Which trips are under way. A few are looked at each frame, so that a thousand buses cost nothing. */
  before(dt, B, on, cold) {
    if (!this.ways?.ok || !on) return; this.age += dt; if (this.age > 4 || cold) { this.age = 0; this.runs = this.source.runs(); for (const r of this.runs) r.way ??= this.ways.find(r.op, r.line, r.stops); }
    const T = this.t, s = this.now; this.by.clear(); for (const v of T.v) if (v.run) this.by.set(v.run.id, v); for (const v of this.rails) this.by.set(v.run.id, v);
    for (let i = 0, n = cold ? this.runs.length : Math.min(28, this.runs.length); i < n; i++) { const r = this.runs[this.cur++ % this.runs.length]; if (r.way && !this.by.has(r.id) && s >= r.t[0] - 30 && s < r.t[r.t.length - 1]) this.bring(r, B, s, cold ? 24 : 105); }
    for (const v of T.v) if (v.route) this.tend(v, dt, s, B);
    for (let i = this.rails.length - 1; i >= 0; i--) this.rail(this.rails[i], i, dt, s, B);
  }
  /** Sets a bus down where the timetable has it, if it is near enough to be of use and far enough not to appear out of nothing. */
  bring(r, B, s, near) {
    const T = this.t, W = r.way, kind = kindOf(r.op, r.line), ti = T.types.findIndex(t => t.id === kind), k = T.types[ti]; if (!k?.fleet) return null; const m0 = this.target(r, s) + NOSE - k.L / 2; W.at(m0, A); const d = Math.hypot(A.x - B.x, A.z - B.z); if (d > FAR || d < near) return null;
    for (const off of [0, -14, 12, -28, 26]) { const m = clamp(m0 + off, 0, W.long - 1); W.at(m, A); const q = W.seq[A.i], near2 = Math.hypot(A.x - B.x, A.z - B.z); if (near2 < near) continue; if (q.P) { const v = this.make(r, ti, k, 0, 0, 1, m); v.rm = m; this.pose(v, 1); this.rails.push(v); return v; }
      const e = q.n >> 1, dir = q.n & 1 ? 1 : -1; if ((this.s.sig.get(e) || []).some(o => { const g = (dir > 0 ? o.s : q.L - o.s) - A.s - k.L / 2; return g > -k.L && g < 3; })) continue; const v = this.make(r, ti, k, e, clamp(A.s, .1, q.L - .1), dir, m); v.ri = A.i; T.plan(v, k); T.pose(v, 1); const me = T.box(v); if (T.v.some(o => Math.hypot(o.x - v.x, o.z - v.z) < 26 && this.hits(me, T.box(o)))) continue; k.n++; T.v.push(v); this.stats.put++; return v; }
    return null;
  }
  hits(a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], f = Math.abs(dx * a[2] + dz * a[3]), g = Math.abs(dz * a[2] - dx * a[3]); return f < a[4] + b[4] + 2.5 && g < a[5] + b[5] + .5; }
  make(r, ti, k, e, s, dir, m) { const v = this.t.fresh(ti, e, s, dir, A); v.lane = 1; v.run = r; v.route = r.way; v.halt = 99; v.open = 0; v.dwell = 0; v.color = 0xffffff; v.row = this.board?.row(r.line, r.to, r.op) ?? 0; v.next = r.way.stops.findIndex(q => q + NOSE > m + k.L / 2 - .5); if (v.next < 0) v.next = r.way.stops.length; return v; }

  /** Metres along its way of the middle of the bus. */
  metre(v) { return v.rm !== undefined ? v.rm : v.route.seq[v.ri].m + v.s; }
  /** Before the traffic moves: how fast it should be, and how far it is to the stop. */
  tend(v, dt, s, B) {
    const T = this.t, k = T.types[v.t], m = this.metre(v), front = m + k.L / 2 - NOSE; v.metre = m; v.late = this.late(v.run, front, s); v.hurry = clamp(1 + v.late / 150, .62, 1.3); v.halt = this.serve(v, front, dt, s);
    if (Math.abs(v.late) > LATE && v !== T.aboard && !v.called && T.unseen(v, B) && v.next < v.route.stops.length) { const w = v.route.at(this.target(v.run, s), F); if (T.unseen({ x: w.x, z: w.z }, B)) { this.stats.right++; return this.away(v); } }
    const next = v.route.seq[v.ri + 1]; if (v.end && !v.way.length && v.route.seq[v.ri].L - v.s < k.L / 2 + 4) { if (next?.P) { T.v.splice(T.v.indexOf(v), 1); k.n--; v.rm = m; this.rails.push(v); } else if (v !== T.aboard && !next) this.rest(v); }
  }
  /** Stops, opens, waits, shuts. Returns the metres to where the front must stand. */
  serve(v, front, dt, s) {
    const R = v.route.stops, T = this.t; if (v.next >= R.length) return 99; let d = R[v.next] - front; const near = v.by && v.by.run && v.by.open > .2 && d < 16; // a second bus opens behind the first
    if (v.at === undefined) { if (d < -3) { v.next++; return 99; } if ((d < 1.1 || near) && v.v < .25) { v.at = v.next; v.dwell = 0; v.stood = 0; } return v.at === undefined ? d : 0; }
    v.dwell += dt; const last = v.at === R.length - 1, due = v.run.t[v.at], wait = v.wants?.(v) || v.hold, min = 6 + (v.hue * 3), go = !wait && v.dwell > min && (last || s > due - 4 || v.dwell > (v.at ? 45 : 600)); if (go) v.shut = true;
    if (!v.shut) v.open = clamp(v.open + dt / 1.3, 0, 1) * (v.dwell > .5 ? 1 : 0); else { v.open = Math.max(0, v.open - dt / 1.5); if (!v.open) { v.shut = false; v.gone1 = v.at; v.at = undefined; v.next++; if (last) { this.end(v); return 99; } } } return 0;
  }
  /** The last stop: everybody out, the sign says so, and it drives on until nobody looks. */
  end(v) { if (this.t.aboard === v) return; v.row = this.board?.row('', 'FORA DE SERVEI', v.run.op) ?? 0; v.run = v.route = null; v.halt = 99; v.hurry = 1; v.end = 0; v.open = 0; }
  rest(v) { if (this.t.unseen(v, { x: this.t.bx, z: this.t.bz })) this.away(v); }
  away(v) { const i = this.t.v.indexOf(v); if (i >= 0) this.t.drop(i); v.gone = 1; }

  /** Where there is no street of ours, in a yard, a tunnel or beyond the edge, a bus follows the line of the timetable by itself. */
  rail(v, i, dt, s, B) {
    const T = this.t, k = T.types[v.t], W = v.route, h = k.L * .3, front = v.rm + k.L / 2 - NOSE; if (Math.hypot(v.x - B.x, v.z - B.z) > 300 && v !== T.aboard) { this.rails.splice(i, 1); v.gone = 1; return; }
    v.metre = v.rm; v.late = this.late(v.run, front, s); v.halt = this.serve(v, front, dt, s); if (!v.run) { this.rails.splice(i, 1); v.gone = 1; return; } const want = Math.min(clamp(8.5 * (1 + v.late / 90), 4, 13), Math.sqrt(Math.max(0, v.halt - .4) * 2.2)), end = W.long - k.L / 2 - .5; v.v = clamp(want, v.v - 2.5 * dt, v.v + 1.1 * dt); if (v.v < .05 && want < .05) v.v = 0; const m = Math.min(v.v * dt, Math.max(0, end - v.rm)); v.rm += m; this.pose(v, 0, m); v.brake = damp(v.brake, want < v.v || v.v < .3 ? 1 : 0, 8, dt);
    const a = W.at(v.rm - k.L / 2, F), q = W.seq[a.i]; if (q.P || W.piece(v.rm + k.L / 2) !== a.i && W.seq[W.piece(v.rm + k.L / 2)].P) return; // all of it is on a street again
    W.at(v.rm, F); const p = W.seq[F.i]; if (p.P) return; const e = p.n >> 1; v.e = e; v.dir = p.n & 1 ? 1 : -1; v.s = F.s; v.ri = F.i; v.from = F.i && W.seq[F.i - 1].n !== undefined ? W.seq[F.i - 1].n : -1; v.way = []; v.turns = [null]; v.end = 0; v.side = v.pull = 0; const me = T.box(v); if (v !== T.aboard && T.v.some(o => Math.hypot(o.x - v.x, o.z - v.z) < 26 && this.hits(me, T.box(o)))) return; v.rm = undefined; v.gone = 0; v.hidden = false; T.plan(v, k); k.n++; this.rails.splice(i, 1); T.v.push(v);
  }
  /** Front and back axle on the way, as T.pose does it for the streets. */
  pose(v, snap, m = 0) {
    const T = this.t, W = v.route, h = T.types[v.t].L * .3, put = (d, o) => { W.at(clamp(v.rm + d, 0, W.long), o); const q = W.seq[o.i]; if (!q.P) T.lane(v, q.n, o.s, o); return o; }, f = put(h, A), k = snap ? 1 : 1 - Math.exp(-m / .9); if (snap) { const b = put(-h, B0); v.rx = b.x; v.rz = b.z; v.fx = f.x; v.fz = f.z; } else { v.fx += (f.x - v.fx) * k; v.fz += (f.z - v.fz) * k; }
    let dx = v.fx - v.rx, dz = v.fz - v.rz; const l = Math.hypot(dx, dz); if (l < .01) { dx = f.dx; dz = f.dz; } else { dx /= l; dz /= l; } v.rx = v.fx - dx * h * 2; v.rz = v.fz - dz * h * 2; v.x = (v.fx + v.rx) / 2; v.z = (v.fz + v.rz) / 2; v.yaw = Math.atan2(dx, -dz); v.B = T.box(v); v.hidden = !this.s.nearest(v.x, v.z, 22, 8); // under the hill, as in the Túnel de la Rovira
  }
  /** After the traffic has moved: doors, kneeling, and the buses off the street join the picture. */
  after(dt) { const T = this.t; for (const v of T.v) if (v.run) this.lean(v, dt); for (const v of this.rails) { this.lean(v, dt); const q = v.state; q.speed = v.v; q.brake = v.brake; q.roll += v.v * dt / .48; } }
  lean(v, dt) { v.kneel = damp(v.kneel || 0, v.open > .05 && !v.shut ? 1 : 0, 2.2, dt); v.roll = -.022 * v.kneel; v.y = -.028 * v.kneel; v.state.open = v.open; }
}
