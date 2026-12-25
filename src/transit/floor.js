// What she walks on where there is no street: halls, stairs, escalators, platforms, the inside of a train. No three.js here: it runs in tests too. Read docs/TRANSIT.md.
// Heights are true metres above the sea in a station, and metres above its own origin in a carrier. A place is given in the world, or in the frame a Floors was made with: { x, z, yaw } turns and moves all that is put into it.
import { Grid } from '../grid.js';

const STEP = .6, BODY = 1.7;
/** Pushes p out of a wall w seen as a line; true if it touched. */
function shove(p, r, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz; if (L < 1e-8) return false; const t = Math.max(0, Math.min(1, ((p.x - ax) * dx + (p.z - az) * dz) / L)), qx = p.x - ax - dx * t, qz = p.z - az - dz * t, d = Math.hypot(qx, qz);
  if (d >= r || d < 1e-6) return false; p.x += qx / d * (r - d); p.z += qz / d * (r - d); return true;
}

export class Floors {
  constructor(frame = {}) { this.fx = frame.x || 0; this.fz = frame.z || 0; this.fy = frame.y || 0; this.fa = frame.yaw || 0; this.c = Math.cos(this.fa); this.s = Math.sin(this.fa); this.pieces = []; this.walls = []; this.gates = []; this.P = new Grid(8); this.W = new Grid(8); }
  /** A point of the frame in the world. yaw turns like a compass, as everywhere in the game. */
  out(x, z) { return [this.fx + x * this.c - z * this.s, this.fz + x * this.s + z * this.c]; }

  // ---- what there is to stand on
  /** The general piece: runs from a to b (middle of its two short ends, [x, z]), w wide, at height y0 at a and y1 at b. o: steps (how many risers), sound, carry (metres a second towards b), top (room above the feet), flat (level metres at both ends of an escalator), id. */
  run(a, b, w, y0, y1 = y0, o = {}) {
    const [ax, az] = this.out(...a), [bx, bz] = this.out(...b), l = Math.hypot(bx - ax, bz - az) || 1e-6, q = { ax, az, ux: (bx - ax) / l, uz: (bz - az) / l, l, h: w / 2, y0: y0 + this.fy, y1: y1 + this.fy, steps: 0, carry: 0, sound: 'stone', top: 3, flat: 0, ...o };
    const ex = Math.abs(q.uz) * q.h, ez = Math.abs(q.ux) * q.h; q.box = [Math.min(ax, bx) - ex, Math.min(az, bz) - ez, Math.max(ax, bx) + ex, Math.max(az, bz) + ez]; this.pieces.push(q); this.P.add(q, ...q.box); return q;
  }
  /** A level rectangle, x0 z0 x1 z1 in the frame. */
  flat(x0, z0, x1, z1, y, o) { return this.run([(x0 + x1) / 2, z0], [(x0 + x1) / 2, z1], Math.abs(x1 - x0), y, y, o); }
  stair(a, b, w, y0, y1, o) { return this.run(a, b, w, y0, y1, { steps: Math.max(1, Math.round(Math.abs(y1 - y0) / .165)), ...o }); }
  /** carry above nought runs from a to b, below it from b to a. */
  escalator(a, b, w, y0, y1, carry = .5, o) { return this.run(a, b, w, y0, y1, { carry, flat: 1.1, sound: 'metal', ...o }); }
  /** A wall from a to b between two heights. o.edge: the rim of a platform, which lets her through only at the open door of a train. */
  wall(a, b, y0 = -1e3, y1 = 1e3, o = {}) { const [ax, az] = this.out(...a), [bx, bz] = this.out(...b), w = { ax, az, bx, bz, y0: y0 + this.fy, y1: y1 + this.fy, ...o }; this.walls.push(w); this.W.add(w, ax, az, bx, bz); return w; }
  /** Four walls round a rectangle. */
  block(x0, z0, x1, z1, y0, y1, o) { const c = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; return c.map((p, i) => this.wall(p, c[(i + 1) % 4], y0, y1, o)); }
  /** A wall that opens: set `open` between 0 and 1. o: { id, dir, reader: { x, y, z } }. */
  gate(a, b, y0, y1, o = {}) { const g = this.wall(a, b, y0, y1, { open: 0, ...o }); g.gate = true; this.gates.push(g); return g; }
  /** Takes all of another Floors in (tunnels and corridors between two stations), and lets it go again. */
  join(o) { for (const q of o.pieces) { this.pieces.push(q); this.P.add(q, ...q.box); } for (const w of o.walls) { this.walls.push(w); this.W.add(w, w.ax, w.az, w.bx, w.bz); } this.gates.push(...o.gates); }
  part(o) { const P = new Set(o.pieces), W = new Set(o.walls); this.pieces = this.pieces.filter(q => !P.has(q)); this.walls = this.walls.filter(w => !W.has(w)); this.gates = this.gates.filter(w => !W.has(w)); for (const q of P) this.P.take(q, ...q.box); for (const w of W) this.W.take(w, w.ax, w.az, w.bx, w.bz); }

  // ---- what is asked
  /** Height of one piece at x, z, or null beside it. */
  on(q, x, z, slack = .02) {
    const dx = x - q.ax, dz = z - q.az, s = dx * q.ux + dz * q.uz, t = dz * q.ux - dx * q.uz; if (s < -slack || s > q.l + slack || t < -q.h - slack || t > q.h + slack) return null; if (q.y0 === q.y1) return q.y0 + (q.lift || 0);
    let u = q.flat ? (s - q.flat) / (q.l - 2 * q.flat) : s / q.l; u = Math.max(0, Math.min(1, u)); if (q.steps) u = q.y1 > q.y0 ? Math.min(1, Math.floor(u * q.steps + 1.001) / q.steps) * (u > 0 ? 1 : 0) : Math.floor(u * q.steps + .001) / q.steps; return q.y0 + (q.y1 - q.y0) * u;
  }
  /** The piece she stands on: the highest whose floor is not above y + .6. */
  piece(x, z, y) { let b = null, by = -1e9; for (const q of this.P.near(x, z, .05)) { const h = this.on(q, x, z); if (h !== null && h <= y + STEP && (h > by || (h === by && q.y0 !== q.y1))) { by = h; b = q; } } this.at = by; return b; }
  /** Walking height nearest below y + .6; null where there is nothing to stand on. */
  height(x, z, y) { return this.piece(x, z, y) ? this.at : null; }
  sound(x, z, y) { return this.piece(x, z, y)?.sound || 'stone'; }
  /** Pushes p = { x, z } out of whatever stands between y and her head. skip(wall) lets her through. */
  resolve(p, r, y, skip) { let hit = false; for (let k = 0; k < 2; k++) for (const w of this.W.near(p.x, p.z, r)) { if (w.y1 < y + .12 || w.y0 > y + BODY || (w.gate && w.open > .6) || skip?.(w)) continue; if (shove(p, r, w.ax, w.az, w.bx, w.bz)) hit = true; } return hit; }
  /** How far one sees from a point along a level direction before a wall, at most far. */
  room(x, y, z, dx, dz, far) { let f = far; const seen = new Set(); for (let s = 0; s <= far + 4; s += 4) for (const w of this.W.near(x + dx * s, z + dz * s, 4)) { if (seen.has(w) || w.y0 > y || w.y1 < y || w.edge) continue; seen.add(w); const ex = w.bx - w.ax, ez = w.bz - w.az, D = dx * ez - dz * ex; if (Math.abs(D) < 1e-6) continue; const t = ((w.ax - x) * ez - (w.az - z) * ex) / D, u = ((w.ax - x) * dz - (w.az - z) * dx) / D; if (t > 0 && u > -.02 && u < 1.02) f = Math.min(f, Math.max(.15, t - .22)); } return f; }
}
