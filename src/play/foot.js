// On foot. While she walks, bike.pos is where SHE is, so that the map, the crowd, the traffic and the errands follow her; the bike itself (bike.root) stays where it was left.
//   leave('dock' | 'drop')   gets off      mount()   gets on again, if the bike is within reach      active, pos, yaw   she
//   play(name, o)   knock, tackle, fall, sit, rise: resolves when it is done; sit lasts until rise      busy   she is in the middle of one
// land(floor, x, z, y, yaw)   stands her on a floor (null: the street)      board(carrier)   alight(floor)      deep   y is a true height, not the flat town's (docs/TRANSIT.md)
// Tells the bus: onfoot {on}, parked {dock}, dropped {x, z}; src/play/bikeloss.js adds bikestolen, bikeback and bikelost.
import * as THREE from 'three'; import { clamp, damp, lerp, angleTo } from '../data.js'; import { KERB } from '../ground.js'; import { solve } from '../hero/acts.js';
import { H } from '../land.js'; import { emit } from './bus.js'; import { Ask } from './ask.js'; import { BikeLoss } from './bikeloss.js';
import { gait, strideOf, dismount, handling, knock, tackle, fall, sit, BESIDE, LONG } from './moves.js';
export const PACE = { walk: 1.7, jog: 3.4, run: 6.1 }, REACH = 2.4; // metres a second; metres to the bike
const JUMP = 3.1, G = 9.81, FLAT = 1.27, TIP = .13; // how far a bike leans when it lies on its bar and pedal, and against a wall
const NEVER = 'Back in the saddle';

export class Foot {
  /** o: scene bike streets game ui sound traffic people props street camera, mode(name?) reads or sets the mode of src/main.js, I its keys, gps() the map's signs if there are any */
  constructor(o) {
    this.gps = () => window.LDN?.gps; Object.assign(this, o); this.s = o.streets; this.on = false; this.yaw = 0; this.v = this.y = this.vy = this.air = this.far = this.turning = this.slow = this.t = 0; this.wind = 1; this.view = 1; this.left = null; this.act = null; this.shot = null; this.meter = true; this.V = new THREE.Vector3(); this.Q = new THREE.Quaternion();
    this.floor = this.car = this.at = this.way = this.sat = null; this.cars = new Set(); this.before = new Set(); this.more = []; // carriers near by; what must move before she does; others who know a key and a hint: { key(k), hint() }
    this.ask = new Ask(o.ui.root); this.loss = new BikeLoss(this); this.hook();
  }
  get active() { return this.on; }
  /** the same point as bike.pos: hers on foot, the bike's in the saddle */
  get pos() { return this.bike.pos; }
  get busy() { return !!this.act; }
  /** What her way of leaving the bike does to her calm in an interview. */
  get nerve() { return !this.on || !this.left ? 0 : this.left.dock ? 10 : -5; }
  /** Takes the place of the ride inside the bike's own update and camera, and listens at a few doors of the game, so that src/main.js need not ask who is moving. */
  hook() {
    const B = this.bike, W = (o, n, f) => { const was = o[n].bind(o); o[n] = (...a) => f(was, ...a); return was; };
    W(B, 'update', (was, dt, I, bus) => { if (this.on) return this.update(dt, I); if (this.ask.open && I.go && B.v > 1) this.ask.close(); /* she rides off: that was the answer */ return was(dt, I, bus); }); W(B, 'camera', (was, c, dt, I) => this.on ? this.watch(c, dt, I) : was(c, dt, I)); W(B, 'place', (was, x, z, yaw) => { if (this.on && this.game.trip.t > 0 && this.loss.state !== 'none') { this.act = this.shot = null; this.pos.set(x, 0, z); this.yaw = B.camYaw = yaw; this.arm = null; return; } if (this.on) this.back(); was(x, z, yaw); }); // the map sets her down somewhere else, but not the bike she left; an errand is a new hire
    const G = this.game; this.near0 = W(G, 'near', (was, x, z) => this.on ? null : was(x, z)); W(G, 'dockTick', (was, dt, cam) => { if (G.docked?.in && this.I.go) { this.leave('dock'); this.watch(cam, dt, this.I); } else was(dt, cam); });
    W(G, 'update', (was, dt, t, riding) => { const T = G.trip, t0 = T.t, m0 = T.m, s0 = this.ui.saved.metres, n = was(dt, t, riding); if (this.on && G.trip === T) { T.m = m0; if (!this.meter) T.t = t0; if (riding) this.ui.saved.metres = s0 - Math.abs(B.v) * dt; } this.loss.update(dt, t, riding); return n; });
    W(this.ui, 'receipt', (was, q) => { was(q); if (!q) return; const b = document.createElement('button'); b.textContent = 'Walk from here (W)'; b.onclick = () => G.docked?.in && this.leave('dock'); this.ui.rec.querySelector('.go')?.append(b); });
    W(this.ui, 'trip', (was, T) => { if (!this.on || this.meter) return was(T); if (this.ui.ts !== 'x') { this.ui.ts = 'x'; this.ui.tripEl.textContent = 'On foot. No meter running'; } });
    W(this.sound, 'update', (was, dt, b, ...a) => was(dt, this.on ? this.still ||= Object.create(b, { v: { value: 0 }, skid: { value: 0 }, effort: { value: 0 }, crank: { value: 0 } }) : b, ...a));
  }

  // ---- keys. True if the key was for her
  key(k) {
    const m = this.mode(); if (m !== 'ride') return false; if (this.ask.open && k === 'use') return this.ask.pick(0);
    if (!this.on) { if (k !== 'use') return false; const p = this.pos; if (this.near0(p.x, p.z)) return false; if (Math.abs(this.bike.v) > 2.2) { this.ui.toast('Stop first', 'Then press E to get off.', '', 1800); return true; } this.offer(); return true; }
    if (k === 'view') { this.view = this.view ? 0 : 1; return true; } if (k === 'recover' && this.away) { if (this.last && !this.car) { this.pos.set(this.last[0], 0, this.last[1]); this.y = this.last[2]; } return true; } if (k === 'recover') { const q = this.s.nearest(this.pos.x, this.pos.z, 400, 7); if (q && !this.act) this.pos.set(q.x, 0, q.z); return true; }
    if (this.act?.name === 'sit' && this.sat && k === 'use') { this.sat = null; this.play('rise'); return true; } if (this.sat && this.more.some(q => q.key?.(k))) return true; if (this.act) return true; if (!this.away && (this.loss.key(k) || this.door?.key(k))) return true; if (this.more.some(q => q.key?.(k))) return true;
    if (k === 'use' && this.car) { const s = this.seatNear(); if (s) this.take(s); return true; } if (this.away) return k === 'use' || k === 'bell';
    if (k === 'use') { if (this.near()) this.mount(); else { const d = this.dockNear(); if (d) this.hire(d); } return true; }
    return k === 'bell'; // no bell without a bike
  }
  /** What it costs to leave it here, before she walks away. */
  offer() { const p = this.pos, d = this.dockAbout(p.x, p.z); this.ask.show({ title: 'Leave it here?', text: `The meter keeps running, and anybody can take it. ${d ? `${d.name} has a free dock, ${Math.round(Math.hypot(d.x - p.x, d.z - p.z) / 10) * 10} m away.` : ''}`, ...this.loss.warning(), options: [{ text: 'Leave it', go: () => this.leave('drop') }, { text: NEVER }] }); }
  /** The nearest station: with a free dock, or with a bike. */
  dockAbout(x, z, bike = false) { let b = null, bd = 1e9; for (const d of this.props.docks) { if (!d.slots.some(q => !!q.b.gone !== bike && q !== this.left?.slot)) continue; const r = Math.hypot(d.x - x, d.z - z); if (r < bd) { bd = r; b = d; } } return b; }
  dockNear() { const p = this.pos, d = this.near0(p.x, p.z); return d && d.slots.some(q => !q.b.gone && Math.hypot(q.b.x - p.x, q.b.z - p.z) < 5) ? d : null; }

  // ---- off and on
  leave(how = 'drop') {
    if (this.on || this.act) return false; const B = this.bike, D = how === 'dock' ? this.game.docked : null; if (how === 'dock' && !D) return false; this.ask.close(); this.on = true; this.meter = !D; this.glide(); this.v = this.vy = this.air = this.slow = 0; B.hands.visible = B.arms.visible = false; B.hero.riding = false; B.hero.lap(false);
    const L = this.left = { x: B.pos.x, z: B.pos.z, yaw: B.yaw, how, y: B.y, roll: 0, t: 0 };
    if (D) { L.dock = D.d; L.slot = D.slot; L.x = D.slot.b.x; L.z = D.slot.b.z; L.yaw = D.slot.b.yaw; L.y = KERB; this.game.docked = null; this.ui.receipt(null); this.mode('ride'); this.ui.riding(true); D.slot.p.state.light = 3; const s = Math.sin(L.yaw), c = Math.cos(L.yaw); this.pos.set(L.x - s * 1.35 - c * .35, 0, L.z + c * 1.35 - s * .35); this.s.resolve(this.pos, .28); this.yaw = L.yaw + Math.PI; this.y = KERB; this.stand(); emit('onfoot', { on: true }); emit('parked', { dock: L.dock.name }); return true; }
    L.wall = this.wallBy(L); this.yaw = L.yaw; emit('onfoot', { on: true }); this.start('off', LONG.off, { bike: true, pose: t => { const q = dismount(t / LONG.off); L.roll = q.lean; return q.pose; }, end: () => { this.beside(); this.putDown(); } }); return true;
  }
  /** A wall near enough to lean it on: where the bike goes, and on which side the wall is. */
  wallBy(L) { let b = null, bd = 1.7; for (const i of this.s.solid.near(L.x, L.z, 2)) { const [ax, az, bx, bz] = this.s.side(i), dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz); if (l < 1.3) continue; const u = ((L.x - ax) * dx + (L.z - az) * dz) / (l * l), m = .55 / l; if (u < m || u > 1 - m) continue; const px = ax + dx * u, pz = az + dz * u, d = Math.hypot(L.x - px, L.z - pz); if (d < bd && d > .05) { bd = d; const nx = (L.x - px) / d, nz = (L.z - pz) / d, yaw = Math.atan2(-nz, -nx) /* the wall on its right */; b = { x: px + nx * .49, z: pz + nz * .49, yaw }; } } return b; }
  beside(L = this.left) { const s = Math.sin(L.yaw), c = Math.cos(L.yaw), [r, b] = BESIDE; this.pos.set(L.x + c * r - s * b, 0, L.z + s * r + c * b); this.yaw = L.yaw; }
  /** Lays it down, or leans it on the wall. */
  putDown() {
    const L = this.left, W = L.wall, r0 = L.roll, a = { x: L.x, z: L.z, yaw: L.yaw }, room = { x: L.x, z: L.z }; this.s.resolve(room, 1.25); /* lying down it needs more ground than standing */ const long = W ? LONG.lean : LONG.lay; this.start(W ? 'lean' : 'lay', long, { pose: t => { const u = clamp(t / long, 0, 1), e = u * u * (3 - 2 * u); if (W) { L.x = lerp(a.x, W.x, e); L.z = lerp(a.z, W.z, e); L.y = this.s.height(L.x, L.z); L.yaw = a.yaw + angleTo(a.yaw, W.yaw) * e; L.roll = lerp(r0, -TIP, e); } else { L.x = lerp(a.x, room.x, e); L.z = lerp(a.z, room.z, e); L.roll = lerp(r0, -FLAT, u * u); } this.beside(); return this.holding(t, W ? .35 : Math.min(1, u * 1.7) * (1 - .3 * u), W ? 1 : u < .5 ? 1 : 0); }, end: () => { this.sound.thud(W ? .12 : .4); this.sound.one('gear', .12, { rate: .7 }); this.s.resolve(this.pos, .28); emit('dropped', { x: L.x, z: L.z }); this.loss.start(); } });
  }
  /** Her pose with both hands on the bike as it stands now, seen from her own place at its side. */
  holding(t, k, on) { const L = this.left, c = Math.cos(L.roll), s = Math.sin(L.roll), at = (x, y, z) => [x * c - y * s - BESIDE[0], x * s + y * c, z - BESIDE[1]]; return handling(this.t, k, on ? at(-.28, 1.2, -.05) : null, on ? at(0, 1.13, .3) : null); }
  near() { const L = this.left; return !this.away && !!L && !L.away && Math.hypot(L.x - this.pos.x, L.z - this.pos.z) < REACH; }
  mount() {
    if (!this.on || this.act || !this.near()) return false; const L = this.left, B = this.bike; let out = 0; this.loss.stop(); if (L.dock) { const T = this.game; L.slot.p.state.light = 0; T.trip = { from: L.dock.name, t: 0, m: 0 }; this.sound.thud(.35); this.sound.ping(990, .25, .06); L.dock = null; out = 1.75; } this.meter = true;
    const r0 = L.roll, up = () => this.start('on', LONG.on, { bike: true, pose: t => { const q = dismount(1 - t / LONG.on); L.roll = q.lean; return q.pose; }, end: () => { this.back(); B.place(L.x, L.z, L.yaw); emit('onfoot', { on: false }); } });
    if (out) { const x = L.x, z = L.z; this.glide(); this.beside(); this.start('pull', .95, { pose: t => { const u = clamp(t / .95, 0, 1), e = out * u * u * (3 - 2 * u); L.x = x - Math.sin(L.yaw) * e; L.z = z + Math.cos(L.yaw) * e; L.y = this.s.height(L.x, L.z); L.turn = -e / .335; this.beside(); return this.holding(t, .35, 1); }, end: up }); } else if (Math.abs(r0) < .05) { this.beside(); up(); } else { if (L.wall) { L.x -= Math.cos(L.yaw) * .35; L.z -= Math.sin(L.yaw) * .35; } this.beside(); this.start('lift', LONG.lift, { pose: t => { const u = t / LONG.lift; L.roll = lerp(r0, .07, u * u * (3 - 2 * u)); return this.holding(t, 1 - u * .8, u > .5); }, end: up }); } return true;
  }
  /** Into the saddle at once. */
  back() { const B = this.bike; this.floor = this.car = this.at = this.sat = null; this.unhold(); this.loss.stop(); this.ask.close(); this.ask.wind(null); this.on = false; this.act = this.shot = this.left = null; this.meter = true; this.wind = 1; B.root.visible = true; B.hero.riding = true; B.hands.visible = true; B.hero.film = null; B.setView(B.view); this.ui.hint(''); this.h = ''; }
  /** Another bike, out of the station she stands at. */
  hire(d) { const p = this.pos; let s = null, bd = 9; for (const q of d.slots) { const r = Math.hypot(q.b.x - p.x, q.b.z - p.z); if (!q.b.gone && r < bd) { bd = r; s = q; } } if (!s) return false; if (this.left && !this.left.dock) return this.ui.toast('One hire at a time', 'Your bike is still out there, and the meter runs.', '', 3200), false; s.b.gone = true; if (this.props.dockPosts) this.props.dockPosts.dirty = true; this.bike.root.visible = true; this.left = { x: s.b.x, z: s.b.z, yaw: s.b.yaw, y: KERB, roll: 0, how: 'dock', dock: d, slot: s, t: 0 }; this.set(); return this.near() ? this.mount() : this.reach(); }
  /** The last steps to a bike of the station that is a little out of reach. */
  reach() {
    const p = this.pos, x = p.x, z = p.z, y = this.yaw; this.beside(); const u = p.x, w = p.z, d = Math.hypot(u - x, w - z), to = Math.atan2(u - x, z - w), len = d / PACE.walk; p.set(x, 0, z); this.yaw = y;
    this.start('reach', len, { move: (t, dt) => { const k = clamp(t / len, 0, 1); p.set(lerp(x, u, k), 0, lerp(z, w, k)); this.yaw += angleTo(this.yaw, to) * (1 - Math.exp(-dt * 9)); this.far += PACE.walk * dt / strideOf(PACE.walk); }, pose: () => gait({ t: this.t, cycle: this.far, v: PACE.walk, turn: 0, air: 0, vy: 0, slow: 0, puff: 0 }), end: () => this.mount() }); return true;
  }

  // ---- doing things
  start(name, len, { pose, move, end, bike }) { this.v = this.turning = 0; return new Promise(ok => { this.act = { name, len, t: 0, pose, move, bike, end: () => { end?.(); ok(name); } }; this.tick(0); }); }
  /** knock, tackle, fall, sit {high, face}, rise. She stays seated until rise. */
  play(name, o = {}) {
    if (this.act && name !== 'rise') return Promise.resolve(null); const len = LONG[name], slide = (v0, stop) => (t, dt) => this.push(v0 * Math.max(0, 1 - t / stop) ** 1.3 * dt); if (o.face !== undefined) this.yaw = o.face;
    if (name === 'knock') { for (const t of [500, 740, 980]) setTimeout(() => this.sound.one('knock', .3, { rate: 1.25, send: .3 }), t); return this.start(name, len, { pose: knock }); }
    if (name === 'tackle') return this.start(name, len, { pose: t => tackle(t), move: slide(Math.max(5.2, this.v), 1.05) }); if (name === 'fall') return this.start(name, len, { pose: fall, move: slide(Math.max(1.6, this.v * .8), .9) });
    if (name === 'sit') { this.seat = o.high ?? .42; this.v = 0; return new Promise(ok => { this.act = { name, len: Infinity, t: 0, pose: t => { if (t > len && ok) { ok(name); ok = null; } return sit(this.t, clamp(t / len, 0, 1), this.seat); }, end() {} }; }); }
    if (name === 'rise') { this.act = null; return this.start(name, len, { pose: t => sit(this.t, 1 - t / len, this.seat ?? .42) }); } return Promise.resolve(null);
  }
  tick(dt) { const A = this.act; if (!A) return; A.t += dt; A.move?.(A.t, dt); this.draw(A.pose(Math.min(A.t, A.len)), A.bike); this.set(); if (A.t >= A.len) { this.act = null; A.end(); } }
  /** Forwards by d metres, round whatever stands there. How far she really got. */
  push(d) { if (this.away) return this.pace(Math.sin(this.yaw) * d, -Math.cos(this.yaw) * d); const p = this.pos, ox = p.x, oz = p.z; p.x += Math.sin(this.yaw) * d; p.z -= Math.cos(this.yaw) * d; this.s.resolve(p, .28); this.s.bumpPosts(p, .2); const far = Math.hypot(p.x - ox, p.z - oz); if (this.way) this.enter(this.way); return far; }
  update(dt, I) {
    const B = this.bike; this.t += dt; for (const f of this.before) f(dt); this.carry(); this.doorway(); if (this.left) this.left.t += dt; if (this.act) { this.v = 0; this.tick(dt); this.y = damp(this.y, this.ground(), 16, dt); this.keepAt(); if (this.on) { this.tell(); if (this.h) this.ui.hint(this.h = ''); } return; } const still = !!this.shot; if (I.go && this.ask.open && !still) this.ask.close();
    const run = I.sprint && I.go && !still && !this.loss.indoors, tired = this.wind < .02 ? this.puffed = true : this.wind > .35 ? this.puffed = false : this.puffed, top = tired ? PACE.jog : lerp(PACE.jog + .8, PACE.run, clamp(this.wind * 3, 0, 1)), want = still || this.loss.indoors ? 0 : I.go ? run ? top : PACE.walk : I.brake ? -.95 : 0;
    this.wind = clamp(this.wind + dt * (run ? tired ? .012 : -1 / 15 : 1 / 8), 0, 1); const v0 = this.v; this.v = damp(this.v, want, want ? run ? 3.2 : 5 : 7, dt); this.slow = damp(this.slow, clamp((v0 - this.v) / (dt || 1) / 14, 0, 1), 10, dt); this.turning = damp(this.turning, still ? 0 : I.steer, 9, dt); this.yaw += this.turning * lerp(3, 1.9, clamp(Math.abs(this.v) / 6, 0, 1)) * dt;
    this.belt(dt); const gone = this.push(this.v * dt); if (Math.abs(this.v) > .3 && gone < Math.abs(this.v) * dt * .3) this.v = damp(this.v, 0, 12, dt); const half = Math.floor(this.far * 2); this.far += gone * Math.sign(this.v) / strideOf(this.v); if (Math.floor(this.far * 2) !== half && !this.air) this.step(half);
    const g = this.ground(); if (this.away && !this.air && this.y - g > .5) { this.vy = 0; this.air = .001; } if (I.hop && !this.air && !still) { this.vy = JUMP; this.air = .001; } if (this.air) { this.air += dt; this.vy -= G * dt; this.y += this.vy * dt; if (this.y <= g && this.vy < 0) { this.y = g; this.air = 0; this.sound.thud(.12); } } else this.y = damp(this.y, g, 16, dt);
    this.keepAt(); this.tell(); if (!this.away) this.crowd(); this.stand(); this.hints();
  }
  /** A dock whose cell was away has other slots now: hers is the one at the same place, and her bike still stands in it. */
  keep() { const L = this.left, S = L?.dock?.slots; if (!S?.length || S.includes(L.slot)) return; let b = null, bd = 1.5; for (const q of S) { const r = Math.hypot(q.b.x - L.x, q.b.z - L.z); if (r < bd) { bd = r; b = q; } } if (!b) return; L.slot = b; b.b.gone = true; b.p.state.light = 3; }
  tell() { this.keep(); const B = this.bike; B.yaw = this.yaw; B.v = this.v; B.y = this.y - this.lift; B.steer = B.lean = 0; B.kmh = Math.round(Math.abs(this.v) * 3.6); this.ask.wind(this.wind); }
  stand() { this.draw(gait({ t: this.t, cycle: this.far, v: this.v, turn: this.turning, air: this.air, vy: this.vy, slow: this.slow, puff: 1 - clamp(this.wind * 2, 0, 1) })); this.set(); }
  /** People ahead of a runner step aside, look, and mind being touched. */
  crowd() { const D = this.street?.bodies; if (!D || this.v < 2.2) return; const f = [Math.sin(this.yaw), -Math.cos(this.yaw)]; for (const p of this.people.p) { if (p.ctl || p.fallen || p.sit) continue; const dx = p.x - this.pos.x, dz = p.z - this.pos.z, a = dx * f[0] + dz * f[1], s = dz * f[0] - dx * f[1]; if (a > .2 && a < 1 + this.v * .5 && Math.abs(s) < .8) { D.look(p, 2.4); if (a < this.v * .5) D.start(p, Math.sign(s) || 1, f); } } }
  hints() { if ((this.tick0 = (this.tick0 || 0) + 1) % 12) return; const h = this.hint(); if (h !== this.h) { if (h || this.h) this.ui.hint(h || ''); this.h = h; } }
  hint() { if (this.ask.open || this.shot) return ''; const l = (!this.away && (this.loss.hint() || this.door?.hint())) || this.more.reduce((a, q) => a || q.hint?.(), ''); if (l) return l; if (this.car && this.seatNear()) return '<kbd class="tap">E</kbd> Sit down'; if (this.away) return ''; if (this.near()) return `<kbd class="tap">E</kbd> ${this.left.dock ? 'Hire this bike' : 'Get on'}`; const d = !this.left || this.left.dock ? this.dockNear() : null; return d ? `<kbd class="tap">E</kbd> Hire a bike at ${d.name.replace(/[<&]/g, '')}` : ''; }

  // ---- floors and carriers: docs/TRANSIT.md
  get away() { return !!(this.floor || this.car); }
  get deep() { return this.car ? !this.car.flat : !!this.floor; }
  /** What the shaders will add to her height and must be taken off a true one. */
  get lift() { return this.deep ? H(this.pos.x, this.pos.z) : 0; }
  unhold() { if (this.held) { this.held = false; delete this.camera.userData.hold; } }
  /** Another ground under her feet: the place stays the same, only the way heights are counted may change. */
  swap(f) { const a = this.lift; f(); const b = this.lift, d = b - a; this.y += d; if (this.eyeY !== undefined) this.eyeY += d; }
  /** Stands her on a floor. Without x she stays where she is; null is the street. */
  land(floor, x, z, y, yaw) { this.swap(() => { this.floor = floor || null; this.car = this.at = this.sat = null; }); if (floor) floor.place(x ?? this.pos.x, z ?? this.pos.z, y ?? this.y); if (x !== undefined) { this.pos.set(x, 0, z); this.y = this.eyeY = y ?? this.ground(); this.v = this.air = 0; this.act = this.arm = null; if (yaw !== undefined) this.yaw = this.bike.camYaw = yaw; if (!floor) { this.y = this.eyeY = this.s.height(x, z); } } this.tell(); }
  board(car) { this.swap(() => { this.from = this.floor; this.car = car; }); this.at = { x: 0, y: 0, z: 0, yaw: 0 }; this.keepAt(); emit('board', { car }); }
  alight(floor = this.from) { const car = this.car; if (!car) return; this.swap(() => { this.car = this.at = this.sat = null; this.floor = floor || null; }); this.floor?.place(this.pos.x, this.pos.z, this.y); emit('alight', { car }); }
  /** A place of the world in a carrier's frame, and the way it points. */
  inside(c, x, z, y) { const e = c.matrix.elements, dx = x - e[12], dy = y - e[13], dz = z - e[14]; return { x: e[0] * dx + e[1] * dy + e[2] * dz, y: e[4] * dx + e[5] * dy + e[6] * dz, z: e[8] * dx + e[9] * dy + e[10] * dz }; }
  carYaw(c) { const e = c.matrix.elements; return Math.atan2(-e[8], e[10]); }
  /** The carrier has moved: she goes with it, and so does the eye. */
  carry() { const c = this.car, a = this.at; if (!c) return; const e = c.matrix.elements, w = this.yaw; this.pos.set(e[0] * a.x + e[4] * a.y + e[8] * a.z + e[12], 0, e[2] * a.x + e[6] * a.y + e[10] * a.z + e[14]); const y = e[1] * a.x + e[5] * a.y + e[9] * a.z + e[13], d = y - this.y; this.y = y; if (this.eyeY !== undefined) this.eyeY += d; this.yaw += angleTo(w, a.yaw + this.carYaw(c)); this.bike.camYaw += this.yaw - w; }
  keepAt() { const c = this.car; if (!c) { this.floor?.tread(this.pos.x, this.pos.z, this.y); if (this.floor && !this.air && this.floor.piece(this.pos.x, this.pos.z, this.y)) this.last = [this.pos.x, this.pos.z, this.y]; return; } Object.assign(this.at, this.inside(c, this.pos.x, this.pos.z, this.y)); this.at.yaw = this.yaw - this.carYaw(c); }
  /** Height underfoot, counted as this.y is. */
  ground() { const p = this.pos; if (this.car) { const a = this.inside(this.car, p.x, p.z, this.y), h = this.car.floor.height(a.x, a.z, a.y); return h === null ? this.y : this.y + h - a.y; } if (this.floor) return this.floor.height(p.x, p.z, this.y) ?? this.y; return this.s.height(p.x, p.z); }
  /** The open door of a carrier she stands before, if there is one. */
  doorway() { this.way = null; if (this.car) return; const p = this.pos; for (const c of this.cars) { const e = c.matrix.elements; if (Math.abs(e[12] - p.x) + Math.abs(e[14] - p.z) > 60) continue; const y = this.y + (c.flat ? this.deep ? -H(p.x, p.z) : 0 : this.deep ? 0 : H(p.x, p.z)), a = this.inside(c, p.x, p.z, y); if (Math.abs(a.y) > .8) continue; for (const d of c.doors) { const s = d.side || Math.sign(d.x); if (d.open > .6 && Math.abs(a.z - d.z) < d.w / 2 + .1 && a.x * s < Math.abs(d.x) + 1.1 && a.x * s > 0) { this.way = { car: c, door: d, s }; return; } } } }
  /** One pace on a floor or aboard, round what stands there and through open doors. */
  pace(dx, dz) {
    const p = this.pos, ox = p.x, oz = p.z; if (this.car) { const c = this.car, a = this.inside(c, ox, oz, this.y), b = this.inside(c, ox + dx, oz + dz, this.y), l = { x: b.x, z: b.z }; let open = null; for (const d of c.doors) { const s = d.side || Math.sign(d.x), at = Math.abs(d.x); if (Math.abs(l.z - d.z) > d.w / 2) continue; if (d.open > .6) open = { d, s, at }; else if (l.x * s > at - .24) l.x = s * (at - .24); }
      c.floor.resolve(l, .22, a.y); if (open && l.x * open.s > open.at) { this.world(c, l); this.alight(); return Math.hypot(p.x - ox, p.z - oz); } if (!open && c.floor.height(l.x, l.z, a.y) === null) { if (c.floor.height(a.x, l.z, a.y) !== null) l.x = a.x; else if (c.floor.height(l.x, a.z, a.y) !== null) l.z = a.z; else { l.x = a.x; l.z = a.z; } } this.world(c, l); return Math.hypot(p.x - ox, p.z - oz); }
    const F = this.floor, w = this.way; p.x += dx; p.z += dz; F.resolve(p, .28, this.y, w && (q => q.edge)); if (w && this.enter(w)) return Math.hypot(p.x - ox, p.z - oz); if (!w && F.height(p.x, p.z, this.y) === null) { if (F.height(p.x, oz, this.y) !== null) p.z = oz; else if (F.height(ox, p.z, this.y) !== null) p.x = ox; else { p.x = ox; p.z = oz; } } return Math.hypot(p.x - ox, p.z - oz);
  }
  world(c, l) { const e = c.matrix.elements, y = this.at.y; this.pos.set(e[0] * l.x + e[4] * y + e[8] * l.z + e[12], 0, e[2] * l.x + e[6] * y + e[10] * l.z + e[14]); }
  /** Over the threshold? */
  enter({ car, door, s }) { const a = this.inside(car, this.pos.x, this.pos.z, this.y); if (a.x * s > Math.abs(door.x) - .05) return false; this.board(car); return true; }
  /** An escalator takes her along whether she walks or not. */
  belt(dt) { if (!this.floor || this.air) return; const q = this.floor.piece(this.pos.x, this.pos.z, this.y); if (q?.carry) this.pace(q.ux * q.carry * dt, q.uz * q.carry * dt); }
  step(half) { const M = this.sound.m; if (!M) return; const under = this.car ? this.car.floor.sound(this.at.x, this.at.z, this.at.y) : this.floor?.sound(this.pos.x, this.pos.z, this.y), o = { gain: .05 + Math.abs(this.v) * .022, bus: M.bike, send: .12 }; if (this.floor) { o.gain *= 1.35; o.send = .55; } if (under === 'metal') o.rate = 1.35; if (under === 'rubber') { o.rate = .8; o.gain *= .7; o.low = 900; } M.shot('step' + (Math.abs(half * 7) % 3), o); }
  /** The nearest free seat of the carrier within reach. */
  seatNear() { const a = this.at, L = this.car?.seats; if (!L) return null; let b = null, bd = 1.3; for (const s of L) { if (s.taken) continue; const d = Math.hypot(s.x - a.x, s.z - a.z); if (d < bd) { bd = d; b = s; } } return b; }
  take(s) { const c = this.car; this.sat = s; this.at.x = s.x; this.at.z = s.z; this.at.yaw = s.yaw; this.carry(); return this.play('sit', { high: s.y }); }
  room(eye, dx, dz, want) { if (!this.car) return this.floor.room(this.pos.x, eye, this.pos.z, dx, dz, want); const a = this.inside(this.car, this.pos.x, this.pos.z, eye), y = this.carYaw(this.car), c = Math.cos(y), s = Math.sin(y); const lx = dx * c + dz * s, lz = dz * c - dx * s; let f = this.car.floor.room(a.x, a.y, a.z, lx, lz, want); for (const d of this.car.doors) { const t = (d.x - a.x) / (lx || 1e-6); if (t > 0 && Math.abs(a.z + lz * t - d.z) < d.w / 2 + .1) f = Math.min(f, Math.max(.15, t - .22)); } /* the eye stays aboard, whether the doors are open or not */ return f; }
  /** The eye stays under the ceiling and over the steps behind her. */
  duck(cam) { const q = cam.position, C = this.car, F = C ? C.floor : this.floor, a = C ? this.inside(C, q.x, q.z, this.y) : { x: q.x, y: this.y, z: q.z }, o = this.y - a.y, p = F.piece(a.x, a.z, a.y + 1.2) || F.piece(C ? this.at.x : this.pos.x, C ? this.at.z : this.pos.z, a.y); if (!p) return; const g = F.at + o; q.y = clamp(q.y, g + .45, g + p.top - .22); }

  // ---- drawing
  draw(P, atBike) { const H = this.bike.hero, L = this.left, r = H.root; if (atBike) { r.position.set(L.x, L.y, L.z); r.rotation.set(0, -L.yaw, 0); this.pos.set(L.x, 0, L.z); this.yaw = L.yaw; } else { r.position.set(this.pos.x, this.y - this.lift, this.pos.z); r.rotation.set(0, -this.yaw, 0); } H.film = 'foot'; solve(H.body, P); H.far(); }
  /** The bike where she left it, or where the thief has it. */
  set() { const L = this.left, R = this.bike.root; if (!L || !this.on) return; R.position.set(L.x, L.y ?? KERB, L.z); R.rotation.set(L.pitch || 0, -L.yaw, L.roll); this.bike.m?.tick?.(this.t, { steer: L.steer ?? (Math.abs(L.roll) > 1 ? .45 : 0), roll: L.turn || 0, crank: L.crank || 0 }); }
  /** The camera glides from where it is now to its next place. */
  glide() { const c = this.camera; this.blend = { t: 0, p: c.position.clone(), q: c.quaternion.clone(), f: c.fov }; }
  watch(cam, dt, I) {
    const B = this.bike, p = this.pos, H = B.hero; H.cam = cam; B.camYaw += angleTo(B.camYaw, this.yaw) * (1 - Math.exp(-dt * (this.act ? 2.5 : 5))); if (!I.looking) { B.look = damp(B.look, I.back ? Math.PI : 0, I.back ? 9 : 1.6, dt); B.camPitch = damp(B.camPitch, 0, 1.4, dt); } const eyes = !this.view && (!this.act || this.car) && !this.shot; H.show(!eyes);
    if (this.shot) { const { from, at, fov = 40 } = this.shot; this.V.set(...from); cam.position.copy(this.V); cam.lookAt(...at); cam.fov = damp(cam.fov, fov, 9, dt); }
    else { const a = B.camYaw + B.look, sx = Math.sin(a), sz = -Math.cos(a), up = clamp(B.camPitch, -.9, .8); this.eyeY = damp(this.eyeY ?? this.y, this.y, 9, dt); if (Math.abs(this.eyeY - this.y) > (this.away ? .8 : 2)) this.eyeY = this.y; const eye = this.eyeY + (this.sat ? 1.5 - .32 * clamp((this.act?.t ?? 9) / .8, 0, 1) : 1.5); if (eyes) cam.position.set(p.x + sx * .12, eye + .14, p.z + sz * .12); else { const want = 3 + clamp(this.v - 2, 0, 4) * .18, far = this.away ? this.room(eye, -sx, -sz, this.car ? Math.min(want, 2.3) : want) : B.feel.room(p.x, eye, p.z, -sx, -sz, want); this.arm = Math.min(far, damp(this.arm ?? far, far, 4, dt)); const k = Math.min(1, this.arm / 1.6) * (this.loss.r != null ? 1.05 : .42), over = Math.max(0, 1.7 - this.arm) * .55; /* a wall or a bus behind her: look over her head */ cam.position.set(p.x - sx * this.arm - sz * k, eye + .4 + over - up * 1.5, p.z - sz * this.arm + sx * k); if (this.away) this.duck(cam); }
      cam.rotation.set((eyes ? -.04 : -.14 - Math.max(0, 1.7 - this.arm) * .22) - (this.low = damp(this.low || 0, /tackle|fall/.test(this.act?.name) ? .2 : 0, 5, dt)) + up * .8, -a, 0, 'YXZ'); cam.fov = damp(cam.fov, 58 + clamp(this.v - 2, 0, 5) * 1.8, 3, dt); }
    if (this.deep) { const h = this.lift; if (!this.shot) cam.position.y -= h; cam.userData.hold = h; this.held = true; } else this.unhold();
    const b = this.blend; if (b) { b.t += dt / .7; if (b.t >= 1) this.blend = null; else { const k = b.t * b.t * (3 - 2 * b.t); this.Q.copy(cam.quaternion); cam.position.lerpVectors(b.p, this.V.copy(cam.position), k); cam.quaternion.slerpQuaternions(b.q, this.Q, k); cam.fov = lerp(b.f, cam.fov, k); } } cam.updateProjectionMatrix();
  }
}

