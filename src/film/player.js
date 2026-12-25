// People of the fine grade (src/people/face.js) who play a part in the film: where they look, what their face and hands do, and lips that follow the sound of a line.
// Everything is a plain function of the shot's time, so that any sliver of a frame can be asked for in any order.
import * as THREE from 'three';
import { clamp, lerp, hash } from '../data.js';
import { face } from '../people/face.js';
import { HOLD, GRIP, stride } from '../people/pose.js';
import { track, smoother, drift } from './track.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), RAD = Math.PI / 180;

/** Which moves of the mouth belong to a letter: [jaw, wide, round, press]. */
const MOUTH = { a: [.95, .15, 0], e: [.6, .5, 0], i: [.35, .8, 0], y: [.35, .8, 0], o: [.65, 0, .85], u: [.35, 0, .9], w: [.2, 0, 1], m: [0, .1, 0, 1], b: [0, .1, 0, 1], p: [0, .1, 0, 1], f: [.12, .3, 0, .4], v: [.12, .3, 0, .4], l: [.4, .3, 0], r: [.3, 0, .45], s: [.14, .55, 0], t: [.2, .4, 0], n: [.22, .35, 0], d: [.22, .35, 0], k: [.35, .2, 0], c: [.3, .3, 0], g: [.35, .2, 0], h: [.4, .2, 0], x: [.2, .5, 0], '?': [.2, .2, 0] };
/** A spoken line: loudness of the sound sixty times a second, and the letters laid along it by how much of the sound has gone by. */
export class Line {
  constructor(l, sound) { this.at = l.at; this.secs = sound.secs; this.loud = sound.loud; this.L = [...l.words.toLowerCase()].filter(c => MOUTH[c]); let s = 0; this.sum = this.loud.map(v => s += v); this.all = s || 1; }
  level(t) { const x = (t - this.at) * 60; if (x < 0 || x >= this.loud.length) return 0; const i = Math.floor(x); return lerp(this.loud[i], this.loud[i + 1] ?? 0, x - i); }
  shape(t) { const x = Math.floor((t - this.at) * 60); if (x < 0 || x >= this.loud.length) return [0, 0, 0, 0]; const k = Math.min(1, this.level(t) * 1.25), m = MOUTH[this.L[Math.min(this.L.length - 1, Math.floor(this.sum[x] / this.all * this.L.length))]]; return [m[0] * k, m[1] * k, m[2] * k, (m[3] || 0) * Math.min(1, k * 2)]; }
}
const HANDS = { // hand from the shoulder: x outwards, y up, z forwards; palm, elbow, fingers, as in HOLD
  hang: { p: [.05, -.52, .06], n: [-1, 0, .1], e: [.5, -.4, -1], f: [-.1, -1, .2], g: [.1, .2] }, desk: { p: [-.10, -.245, .44], n: [0, -1, 0], e: [.9, -.4, -.3], f: [-.75, -.05, .65], g: [0, .08] }, paper: { p: [-.055, -.17, .33], n: [-.75, .15, -.4], e: [.75, -1, -.25], f: [-.15, .55, .75], g: [.25, .55] }, pen: { p: [-.12, -.25, .36], n: [-.55, -.7, .1], e: [.85, -.7, -.3], f: [-.35, -.25, .85], g: [.55, .8] }, open: { p: [.06, -.21, .36], n: [-.3, .9, .1], e: [.5, -1, -.3], f: [.25, .2, .9], g: [-.1, .05] }, chin: { p: [-.15, .02, .2], n: [-.3, .5, -.8], e: [.5, -1, .3], f: [-.5, .8, .1], g: [.6, .9] },
  run: { p: [.02, -.18, .26], n: [-.9, 0, .1], e: [.3, -.6, -1], f: [-.2, .3, .9], g: [.9, 1.1] }, back: { p: [.06, -.34, -.10], n: [-.9, 0, .1], e: [.3, -.2, -1], f: [-.1, -.6, .6], g: [.9, 1.1] }, dive: { p: [.10, .42, .26], n: [0, -.3, .95], e: [.9, -.3, .2], f: [.1, 1, .1], g: [0, .1] }, clutch: { p: [-.15, -.16, .20], n: [-.4, .1, -.9], e: [.8, -.8, -.3], f: [-.9, .1, .3], g: [.7, .9] }, fist: { p: [.08, .22, .3], n: [-.5, 0, -.8], e: [.8, -1, .1], f: [-.1, 1, .1], g: [1.3, 1.5] }, bite: { p: [-.02, -.03, .30], n: [-.8, .1, -.4], e: [.7, -1, -.1], f: [-.25, .75, .45], g: [.6, .95] }, empty: { p: [.02, .02, .36], n: [-.4, .4, -.8], e: [.7, -1, 0], f: [-.1, .9, .3], g: [-.1, .05] }, crown: { p: [-.13, .40, .02], n: [-.3, -.95, 0], e: [.95, .2, .1], f: [-.8, .2, .35], g: [.05, .1] },
};
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), blendHand = (a, b, k) => ({ p: mix3(a.p, b.p, k), n: mix3(a.n, b.n, k), e: mix3(a.e, b.e, k), f: mix3(a.f, b.f, k), g: mix3(a.g, b.g, k) });
/** keys: [[t, name], ...]: from second t the arm goes to that place, in `d` seconds. */
const handAt = (keys, t, d = .45) => { let h = HANDS[keys[0][1]]; for (const [a, n] of keys.slice(1)) if (t > a) h = blendHand(h, HANDS[n], smoother((t - a) / d)); return h; };

export class Player {
  /** q: { id, at: [x, z], yaw, y: height of the floor, sit: height of the chair (none: stands), look: [[t, who or place], ...], smile, brow, frown, squint, press, lean, tilt, nod: tracks, L, R: hands, blink: seconds } */
  constructor(q, lines = []) { this.q = q; this.lines = lines; this.face = face(q.id, { copy: true, lively: false, seed: q.seed }); this.face.position.set(q.at[0], q.y ?? 0, q.at[1]); this.face.rotation.y = -q.yaw * RAD; this.T = Object.fromEntries(['smile', 'brow', 'frown', 'squint', 'press', 'lean', 'tilt', 'nod', 'twist', 'jaw'].map(k => [k, track(q[k] ?? 0)])); }
  async load() { const q = this.q; await this.face.ready; this.face.pose({ sit: q.sit, t: 1 }); this.eye = this.face.eyes(); return this; }
  /** where somebody's eyes are: they rise and sink with the body, and it is enough to know that roughly */
  gaze(t, spot, wait, d) { let y = 0, p = 0, first = true; for (const [a, who] of this.q.look) { if (!first && t < a + wait) break; const v = spot(who, t), x = v.x - this.eye.x, z = v.z - this.eye.z, w = this.q.yaw * RAD; let to = Math.atan2(x, -z) - w; to = -Math.atan2(Math.sin(to), Math.cos(to)); const up = Math.atan2(v.y - this.eye.y, Math.hypot(x, z)), k = first ? 1 : smoother((t - a - wait) / d); y = lerp(y, to, k); p = lerp(p, up, k); first = false; } return [y, p]; }
  set(t, spot) {
    const T = this.T, f = this.face, q = this.q, eyes = this.gaze(t, spot, 0, .075), head = this.gaze(t, spot, .05, .42), M = [0, 0, 0, 0]; let loud = 0;
    for (const l of this.lines) for (let i = -2; i <= 2; i++) { const s = l.shape(t + .015 + i * .022), w = [.12, .23, .3, .23, .12][i + 2]; for (let k = 0; k < 4; k++) M[k] += s[k] * w; loud += l.level(t + i * .05) * w; }
    const look = head[0] * .78 + .025 * drift(t * .8, q.seed), nod = -head[1] * .62 + T.nod(t) + .05 * loud * Math.sin(t * 9 + q.seed) + .012 * drift(t, q.seed + 3), n = f.now, blink = Math.max(0, ...(q.blink || []).map(b => { const d = t - b; return d < 0 || d > .24 ? 0 : d < .07 ? d / .07 : d < .1 ? 1 : 1 - (d - .1) / .14; }));
    for (const [k, side] of [['L', 'filmL' + q.id], ['R', 'filmR' + q.id]]) { let h = handAt(q[k] || [[0, q.sit ? 'desk' : 'hang']], t); if (k === 'R' && q.shake && t > q.shake[0] && t < q.shake[1]) h = { ...h, p: [h.p[0], h.p[1] + .05 * Math.sin(t * 24), h.p[2] + .06 * Math.sin(t * 24 + .6)] }; /* a fist is shaken */ HOLD[side] = h; GRIP[side] = h.g; }
    if (q.v) { const far = q.v(t), v = Math.max(.01, (q.v(t + .05) - q.v(t - .05)) / .1), go = smoother((v - .2) / .8); Object.assign(f.s, { go, v, run: v > 2.1 ? 1 : 0, ph: ((far / stride(3.4, f.d.b.H, 1)) % 1 + 1) % 1 }); } f.s.look = look; f.s.nod = nod; Object.assign(f.s, { sit: q.sit, sway: q.v ? 1 : .3, seed: q.seed, L: 'filmL' + q.id, R: 'filmR' + q.id, lean: T.lean(t) + .012 * drift(t * .6, q.seed + 5), tilt: T.tilt(t) + .012 * drift(t * .7, q.seed + 8), twist: T.twist(t) }); f.t = t + 3;
    const dart = [.018 * (hash(Math.floor(t * 1.9 + q.seed), 3) - .5), .014 * (hash(Math.floor(t * 1.9 + q.seed), 4) - .5)], sm = T.smile(t);
    Object.assign(n, { jaw: Math.max(M[0] * .62, T.jaw(t)), wide: M[1] * .7, round: M[2] * .8, press: Math.max(M[3], T.press(t)), smile: sm, brow: T.brow(t) + .16 * loud, frown: T.frown(t), squint: T.squint(t), blink, open: 0, grin: 0, sad: 0, lookX: clamp((eyes[0] - look + dart[0]) / .5, -1.1, 1.1), lookY: clamp((eyes[1] + nod + dart[1]) / .36, -1.1, 1) }); f.lid = 0; f.dart = [0, 0]; f.pose(); f.apply();
  }
  /** where a hand holds things, in the world */
  hand(k, out = V()) { const m = this.face.M, o = (k === 'R' ? 22 : 23) * 12; this.face.updateMatrixWorld(); return out.set(m[o + 3], m[o + 7], m[o + 11]).applyMatrix4(this.face.matrixWorld); }
}

/** People of the fine grade in the street, for a shot's `build`: ['players', [{ ...as in Player, holds: { thing, side, from, to } (seconds between which it is in the hand), splash: the second at which something lands on the crown }, ...]]. */
export async function players(L, list) {
  const { splash } = await import('./pigeon.js'), { HELD } = await import('../pigeon/held.js'), { merge } = await import('../shapes.js'), { things } = await import('../people/things.js'), G = new THREE.Group(), sound = list.some(q => q.lines) ? await (await fetch('./data/film-voices.json')).json() : {}, P = await Promise.all(list.map(q => new Player({ y: .12, ...q }, (q.lines || []).map(l => new Line(l, sound[l.id]))).load())), M = new THREE.Matrix4();
  for (const p of P) { G.add(p.face); const h = p.q.holds; if (h) { p.thing = new THREE.Mesh(HELD[h.thing] ? merge(HELD[h.thing].parts().map(g => g.index ? g.toNonIndexed() : g)) : things().find(q => q.id === h.thing).geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75 })); p.thing.castShadow = true; p.thing.matrixAutoUpdate = false; p.face.add(p.thing); } if (p.q.splash !== undefined) { p.wet = splash(p.face.d.parts.find(q => q[0] === 'skin')[1]); p.wet.matrixAutoUpdate = false; p.face.add(p.wet); } }
  G.userData.tick = t => { for (const p of P) { const q = p.q; if (q.v) { const a = q.yaw * RAD, s = q.v(t); p.face.position.x = q.at[0] + Math.sin(a) * s; p.face.position.z = q.at[1] - Math.cos(a) * s; } p.set(t, w => V(...w)); if (q.fall !== undefined) { const u = Math.max(0, t - q.fall), k = Math.min(1, u / .34), a = k * k * (Math.PI / 2 - .06) - (k >= 1 ? .10 * Math.exp(-(u - .34) * 9) * Math.abs(Math.sin((u - .34) * 16)) : 0); p.face.rotation.order = 'YXZ'; p.face.rotation.x = -a; p.face.position.y = (q.y ?? .12) + .13 * Math.sin(a) + .10 * Math.sin(Math.PI * k); } const row = o => { const m = p.face.M; return M.set(m[o], m[o + 1], m[o + 2], m[o + 3], m[o + 4], m[o + 5], m[o + 6], m[o + 7], m[o + 8], m[o + 9], m[o + 10], m[o + 11], 0, 0, 0, 1); };
    if (p.thing) { p.thing.visible = t >= (q.holds.from ?? -1) && t < (q.holds.to ?? 99); p.thing.matrix.copy(row((q.holds.side === 'L' ? 23 : 22) * 12)).scale(V(1, 1, 1).setScalar(q.holds.size ?? 1)); }
    if (p.wet) { const u = t - q.splash, k = u < 0 ? 0 : 1 - Math.exp(-u * 45) * Math.cos(u * 60); p.wet.visible = u >= 0; const o = p.wet.userData.at; p.wet.matrix.copy(row(60)).multiply(new THREE.Matrix4().makeTranslation(o.x, o.y, o.z)).scale(V(Math.max(.01, k), 1, Math.max(.01, k))).multiply(new THREE.Matrix4().makeTranslation(-o.x, -o.y, -o.z)); } } };
  G.dispose = () => { for (const p of P) p.face.dispose(); }; G.userData.tick(0); return G;
}
