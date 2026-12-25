// The film camera: a crane, a helicopter and a pair of hands. Keys give place, target, lens and focus; any key may ride with the lead.
import * as THREE from 'three';
import { clamp, lerp } from '../data.js';
import { track, spline, drift } from './track.js';
import { H } from '../land.js';
export const FILM_H = 20.25; // height in mm of a 36 mm wide 16:9 negative
export const fovOf = mm => 2 * Math.atan(FILM_H / 2 / mm) * 180 / Math.PI;
const V = () => new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

/** A snap zoom: the lens jumps to another length in a tenth of a second or two, swings a little past it and stands. list: [[t, mm, seconds], ...] */
function snapped(mm, list, t) { for (const [a, to, d = .18] of list) { if (t < a) break; const u = (t - a) / d, k = u >= 2.2 ? 1 : 1 - Math.exp(-3.4 * u) * Math.cos(4.2 * u) * Math.max(0, 1 - u / 2.2); mm = mm * (to / mm) ** k; } return mm; }

/** keys: { t, p: [x, y, z], look: [x, y, z], mm, roll, focus (metres; left out: the target), on: 'lead' | 'bars' } . With `on`, p and look are [right, up, ahead] of the rider, who may lean ('bars') or not ('lead'). lk: 1 aims at the rider from a fixed place.
 *  Heights are metres above the ground at that very place; with sea: 1 (the shot's or a camera's) metres above the sea, for flights over hills. The camera leaves here as the game wants it: over the flat town, with userData.hold saying how high that town lies there.
 *  stop: 1 on a key: the camera comes to rest there.
 *  log: heights change by ratio, so a fall from a kilometre feels even. hand: how shaky (0 a crane, 1 a person on foot). ends: slopes kept at start and finish. */
export class Eye {
  constructor(o, who) { this.o = o; this.who = who; const K = this.K = o.keys; this.T = K.map(k => k.t); const f = (n, d) => track(K.filter(k => k[n] !== undefined).length ? K.filter(k => k[n] !== undefined).map(k => [k.t, k[n]]) : [[0, d]], o.ends); this.mm = f('mm', 35); this.roll = f('roll', 0); this.hand = track(o.hand ?? .3); this.fk = K.some(k => k.focus !== undefined) ? f('focus', 10) : null; this.logF = 4; if (o.snap) { const base = this.mm; this.mm = t => snapped(base(t), o.snap, t); } }
  spot(k, w, t) { const p = k[w]; if (!k.on && !(w === 'look' && k.lk)) { const q = typeof p === 'function' ? p(t) : p; return this.o.sea ? q : [q[0], q[1] + H(q[0], q[2]), q[2]]; } return this.who(t).out(p, k.on === 'bars'); }
  at(t, cam) {
    const { o } = this; let { K, T } = this, ends = o.ends; if (K.some(k => k.stop)) { let a = 0, b = K.length - 1; for (let i = 1; i < K.length - 1; i++) if (K[i].stop) { if (t >= T[i]) a = i; else { b = i; break; } } ends = [a ? 0 : ends?.[0] ?? 0, b < K.length - 1 ? 0 : ends?.[1] ?? 0]; K = K.slice(a, b + 1); T = T.slice(a, b + 1); } const n = K.length, lg = o.log, enc = p => lg ? [p[0], Math.log(Math.max(.05, p[1]) + this.logF), p[2]] : p, dec = p => lg ? [p[0], Math.exp(p[1]) - this.logF, p[2]] : p, P = dec(spline(T, i => enc(this.spot(K[i], 'p', t)), n, t, ends)), Q = spline(T, i => this.spot(K[i], 'look', t), n, t, ends), mm = this.mm(t);
    cam.position.set(...P); const q = V().set(...Q), d = cam.position.distanceTo(q); cam.up.copy(UP); cam.fov = fovOf(mm); const M = new THREE.Matrix4(), dir = q.clone().sub(cam.position).normalize(); if (Math.abs(dir.y) > .9995) { const a = track(o.heading ?? 0)(t); cam.up.set(Math.sin(a), 0, -Math.cos(a)); } M.lookAt(cam.position, q, cam.up); cam.quaternion.setFromRotationMatrix(M);
    let r = this.roll(t); if (o.bank) { const w = this.who(t); r += w.lean * o.bank * 180 / Math.PI; } const h = this.hand(t), a = h * .55 / Math.max(.7, mm / 35), e = new THREE.Euler(drift(t, 11) * a * Math.PI / 180, drift(t, 23) * a * 1.15 * Math.PI / 180, (drift(t, 37) * a * .5 - r) * Math.PI / 180, 'YXZ'); cam.quaternion.multiply(new THREE.Quaternion().setFromEuler(e)); const j = h * .022; cam.position.x += drift(t + 40, 51) * j; cam.position.y += drift(t + 40, 63) * j; cam.position.z += drift(t + 40, 77) * j;
    this.focus = this.fk ? this.fk(t) : d; cam.position.y -= cam.userData.hold = H(cam.position.x, cam.position.z); cam.updateMatrixWorld(); return cam;
  }
}

/** A shot split into quick cuts, each on a whole frame (of 30 a second), or one frame would show both pictures. cuts: [{ t, cam, from }, ...]: from second t the picture is taken by another camera, whose keys count from the cut. `from` sets the clock of the story (rider, extras) to another second, so that a cut may leap ahead or show a moment twice. */
export class Cuts {
  constructor(S, who) { this.L = [{ t: 0, cam: S.cam }, ...(S.cuts || [])].map(c => ({ ...c, t: Math.round(c.t * 30) / 30, eye: new Eye({ ends: [1, 1], sea: S.sea, ...c.cam }, u => who(c.t + u)) })); }
  piece(t) { let i = 0; while (i + 1 < this.L.length && this.L[i + 1].t <= t + 1e-6) i++; return this.L[i]; }
  /** the settings of the camera that is running at t */
  cam(t) { return this.piece(t).cam; }
  /** the second of the story that is shown at second t of the shot */
  story(t) { const c = this.piece(t); return c.from === undefined ? t : c.from + t - c.t; }
  mm(t) { const c = this.piece(t); return c.eye.mm(t - c.t); }
  at(t, cam) { const c = this.piece(t); c.eye.at(t - c.t, cam); this.focus = c.eye.focus; return cam; }
}
