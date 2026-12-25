// The interview of the film: a glass room over the city in the last sun, two people who ask, and a guest of whom one sees a shoulder and a glove.
// A stage of its own: its own scene, its own light, no streets. Everything on it is a plain function of the shot's time.
import * as THREE from 'three';
import { clamp, lerp, hash } from '../data.js';
import { asleep } from '../land.js';
import { L as LIT } from '../light/chunks.js';
import { box, cyl, lathe, rbox, rod, torus, ball } from '../kit.js';
import { face } from '../people/face.js';
import { HOLD, GRIP } from '../people/pose.js';
import { Place, put, shell, light, at, DRAW, THING, TABLE } from '../play/interview/room.js';
import { view } from '../play/interview/view.js';
import { SIDE, turn } from '../hero/body.js';
import { INDEX } from '../hero/rig.js';
import { Santa } from './santa.js';
import { track, smooth, smoother, ramp, drift } from './track.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), RAD = Math.PI / 180, TOP = TABLE.h, FIRM = 'NIT DE REIS LOGISTICS', PLATE = V(.10, TOP, .06), PAPER = V(-.24, TOP + .003, .06), GUEST = V(0, 0, 1.0);

// ---------- the light of the town must not reach in here: no roofs around, no lamps, no far shade
function alone() {
  const data = new Uint8Array(20); data.set([255, 255, 128, 128, 255, 255, 128, 128, 0, 0, 0, 0, 0, 0, 0, 0, 90, 90, 90, 0]);
  const open = new THREE.DataArrayTexture(data, 1, 1, 5); open.minFilter = open.magFilter = THREE.LinearFilter; open.needsUpdate = true;
  const keep = ['lTown', 'lMap', 'lSun', 'lSh', 'lQ', 'lAir'].map(k => [k, LIT[k].value]);
  LIT.lTown.value = open; LIT.lMap.value = new THREE.Vector4(-1e4, -1e4, 5e-5, 5e-5); LIT.lSun.value = new THREE.Vector4(0, 1, 0, 0);
  LIT.lSh.value = new THREE.Vector4(.5 / 6, 1 / 29.5, 0, 0); LIT.lQ.value = new THREE.Vector4(3, 0, 0, 0); LIT.lAir.value = new THREE.Vector4(60, 0, 0, 0); asleep(true);
  return () => { for (const [k, v] of keep) LIT[k].value = v; open.dispose(); asleep(false); };
}

// ---------- the room
const CV = (c, w, h) => {
  c.fillStyle = '#f7f4ec'; c.fillRect(0, 0, w, h); c.fillStyle = '#1c2430'; const f = (s, k = 600) => { c.font = `${k} ${s}px Cabin, sans-serif`; };
  f(58, 700); c.fillText('Curriculum vitae', 70, 118); c.fillStyle = '#2b5f86'; c.fillRect(70, 142, w - 140, 5); c.fillStyle = '#1c2430';
  const line = (y, a, b) => { f(27, 700); c.fillText(a, 70, y); f(30, 500); c.fillText(b, 300, y); };
  line(215, 'Position', 'Deliveries, worldwide'); line(268, 'Experience', 'Long'); line(321, 'Per year', '1 night'); line(374, 'Parcels', '2,000,000,000'); line(427, 'Team', '9'); line(480, 'Vehicle', 'Own'); line(533, 'Jan to Nov', '...');
  c.fillStyle = '#c9c6bd'; for (let i = 0; i < 9; i++) c.fillRect(70, 610 + i * 34, (w - 140) * (.6 + .4 * hash(i, 4)), 9);
};
const INK = (c, w, h) => {
  c.clearRect(0, 0, w, h); c.strokeStyle = c.fillStyle = '#b3161a'; c.lineWidth = 15; c.strokeRect(22, 22, w - 44, h - 44); c.font = "700 190px 'Archivo Narrow', 'Arial Narrow', sans-serif"; c.textAlign = 'center'; c.fillText('HIRED', w / 2, h * .5 + 66);
  c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 1500; i++) { c.globalAlpha = .25 + .6 * hash(i, 3); c.beginPath(); c.arc(hash(i, 1) * w, hash(i, 2) * h, .6 + 2.4 * hash(i, 5) ** 3, 0, 7); c.fill(); }
};
function room() {
  const P = new Place('film-office'), floor = P.paint(1024, 1024, DRAW.planks([134, 100, 70]), true), wall = P.paint(512, 512, DRAW.plaster([222, 214, 200]), true), H = 3.1;
  shell(P, { w: 9, d: 8.6, h: H, floor, wall, tileF: [1.8, 1.8], tileW: [3, 3], roughF: .42, bumpF: .3, back: false, ceil: 0xd9d4c8 });
  // glass from wall to wall; the posts stand where no head is
  for (const x of [-4.4, -2.75, -1.15, 1.2, 2.8, 4.4]) P.add('metal', box(.06, H, .13, 0x23272b, x, H / 2, -4.22)); P.add('metal', box(9, .09, .16, 0x23272b, 0, .045, -4.22), box(9, .12, .16, 0x23272b, 0, H - .06, -4.22)); P.add('metal', box(8.8, .2, .24, 0x8f9498, 0, .1, -3.98));
  const sign = P.paint(1536, 192, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = "700 118px 'Archivo Narrow', 'Arial Narrow', sans-serif"; c.textAlign = 'center'; c.letterSpacing = '10px'; c.fillText(FIRM, w / 2, 134); }); P.panel(2.1, .2625, .02, 1.98, -4.19, 0, { map: sign, clear: true, glow: 1.15, color: 0xfff1dc });
  light(P, { sun: [-7.4, 2.35, -6.6], sunC: 0xffb878, sunK: 6.5, sky: 0xcfd6e6, ground: 0x8a7666, skyK: .8, key: 15, keyC: 0xfff3e6, keyAt: [1.5, 2.45, .75], rim: 5, rimAt: [-2.2, 2.3, -2.9], rimC: 0xffa868 });
  THING.table(P, 0, TABLE.z, TABLE.w, TABLE.d, 0x7a5236, 0x23272b); for (const x of [-.52, .56]) THING.chair(P, x, -1.0, Math.PI, 0x3b4148, 0x6a4a32); THING.chair(P, GUEST.x, GUEST.z + .05, 0, 0x3b4148, 0x6a4a32);
  THING.glassOf(P, -.86, -.22, TOP); THING.glassOf(P, -.26, .30, TOP); THING.jug(P, .98, -.1, TOP); P.add('gloss', at(THING.mug(0x2b5f86), .84, -.34, 2.4, TOP)); THING.notebook(P, .5, -.36, .12, TOP, 0x1d3b5c); THING.paper(P, -.36, -.3, -.12, TOP, 2);
  THING.plant(P, -3.5, -3.3, 1.35, 1, 0xd9d2c4); THING.plant(P, 3.4, -3.3, 1.5, 0, 0xd9d2c4); THING.shelf(P, 4.28, -1.1, -Math.PI / 2, 1.9, 2.0, 0x6a4a32, 5);
  P.add('metal', rod([0, 2.3, .1], [0, H, .1], .006, 0x23272b), put(lathe([[.03, .2], [.05, .17], [.24, 0], [.246, 0], [.056, .18], [.03, .21]], 0x23272b, 32), { at: [0, 2.12, .1] })); P.add('glow', ball(.05, 0xffd8a0, 0, 2.18, .1));
  // the plate: crumbs of the others are all that is left beside the last one
  P.add('gloss', put(lathe([[0, .006], [.062, .006], [.078, .012], [.108, .021], [.11, .024], [.076, .017], [.06, .011], [0, .011]], 0xf1ede4, 48), { at: PLATE.toArray() }), put(torus(.1, .0016, 0x2b5f86), { at: [PLATE.x, PLATE.y + .0215, PLATE.z], rot: [Math.PI / 2, 0, 0] }));
  for (let i = 0; i < 26; i++) { const a = hash(i, 1) * 6.28, r = .02 + .05 * hash(i, 2); P.add('matte', ball(.0006 + .0014 * hash(i, 3) ** 2, 0xb8803f, PLATE.x + Math.cos(a) * r, PLATE.y + .0125, PLATE.z + Math.sin(a) * r)); }
  return P.done();
}
/** A biscuit with chocolate in it, 7 cm. */
function biscuit() {
  const n = 40, m = 18, P = [], C = [], I = [], c = new THREE.Color(), chips = Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = .027 * Math.sqrt((i + .4) / 9); return [Math.cos(a) * r, Math.sin(a) * r, .0036 + .0018 * hash(i, 7)]; });
  for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) { const u = i / m, a = j / n * 6.2832, top = u < .72, w = top ? u / .72 : 1 - (u - .72) / .28 * .35, R = .0345 * (1 + .035 * Math.sin(a * 3 + 1) + .02 * Math.sin(a * 7)), r = R * (top ? Math.sin(w * Math.PI / 2) : w), x = Math.cos(a) * r, z = Math.sin(a) * r; let y = top ? .0125 * (1 - w ** 5 * .62) : .0047 * (1 - (u - .72) / .28), k = 0; const g = Math.sin(x * 900 + z * 500) * Math.sin(z * 1100 - x * 300); y += top ? .0007 * g : 0; for (const [cx, cz, cr] of chips) { const d = Math.hypot(x - cx, z - cz) / cr; if (top && d < 1) { y += .0022 * Math.sqrt(1 - d * d); k = 1; } } P.push(x, y, z); c.setRGB(...(k ? [.035, .016, .009] : [.50 + .07 * g, .27 + .05 * g, .095 + .02 * g])); c.multiplyScalar(top ? 1 - .28 * w ** 6 : .7); C.push(c.r, c.g, c.b); }
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const q = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82, side: THREE.DoubleSide })); q.castShadow = q.receiveShadow = true; return q;
}

// ---------- the two who ask
/** Which moves of the mouth belong to a letter: [jaw, wide, round, press]. */
const MOUTH = { a: [.95, .15, 0], e: [.6, .5, 0], i: [.35, .8, 0], y: [.35, .8, 0], o: [.65, 0, .85], u: [.35, 0, .9], w: [.2, 0, 1], m: [0, .1, 0, 1], b: [0, .1, 0, 1], p: [0, .1, 0, 1], f: [.12, .3, 0, .4], v: [.12, .3, 0, .4], l: [.4, .3, 0], r: [.3, 0, .45], s: [.14, .55, 0], t: [.2, .4, 0], n: [.22, .35, 0], d: [.22, .35, 0], k: [.35, .2, 0], c: [.3, .3, 0], g: [.35, .2, 0], h: [.4, .2, 0], x: [.2, .5, 0], '?': [.2, .2, 0] };
/** A spoken line: loudness of the sound sixty times a second, and the letters laid along it by how much of the sound has gone by. */
class Line {
  constructor(l, sound) { this.at = l.at; this.secs = sound.secs; this.loud = sound.loud; this.L = [...l.words.toLowerCase()].filter(c => MOUTH[c]); let s = 0; this.sum = this.loud.map(v => s += v); this.all = s || 1; }
  level(t) { const x = (t - this.at) * 60; if (x < 0 || x >= this.loud.length) return 0; const i = Math.floor(x); return lerp(this.loud[i], this.loud[i + 1] ?? 0, x - i); }
  shape(t) { const x = Math.floor((t - this.at) * 60); if (x < 0 || x >= this.loud.length) return [0, 0, 0, 0]; const k = Math.min(1, this.level(t) * 1.25), m = MOUTH[this.L[Math.min(this.L.length - 1, Math.floor(this.sum[x] / this.all * this.L.length))]]; return [m[0] * k, m[1] * k, m[2] * k, (m[3] || 0) * Math.min(1, k * 2)]; }
}
const HANDS = { // hand from the shoulder: x outwards, y up, z forwards; palm, elbow, fingers, as in HOLD
  desk: { p: [-.10, -.245, .44], n: [0, -1, 0], e: [.9, -.4, -.3], f: [-.75, -.05, .65], g: [0, .08] }, paper: { p: [-.055, -.17, .33], n: [-.75, .15, -.4], e: [.75, -1, -.25], f: [-.15, .55, .75], g: [.25, .55] }, pen: { p: [-.12, -.25, .36], n: [-.55, -.7, .1], e: [.85, -.7, -.3], f: [-.35, -.25, .85], g: [.55, .8] }, open: { p: [.06, -.21, .36], n: [-.3, .9, .1], e: [.5, -1, -.3], f: [.25, .2, .9], g: [-.1, .05] }, chin: { p: [-.15, .02, .2], n: [-.3, .5, -.8], e: [.5, -1, .3], f: [-.5, .8, .1], g: [.6, .9] },
};
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), blendHand = (a, b, k) => ({ p: mix3(a.p, b.p, k), n: mix3(a.n, b.n, k), e: mix3(a.e, b.e, k), f: mix3(a.f, b.f, k), g: mix3(a.g, b.g, k) });
/** keys: [[t, name], ...]: from second t the arm goes to that place, in `d` seconds. */
const handAt = (keys, t, d = .45) => { let h = HANDS[keys[0][1]]; for (const [a, n] of keys.slice(1)) if (t > a) h = blendHand(h, HANDS[n], smoother((t - a) / d)); return h; };

class Sitter {
  /** q: { id, at: [x, z], yaw, look: [[t, who or place], ...], smile, brow, frown, squint, press, lean, tilt, nod: tracks, L, R: hands, blink: seconds } */
  constructor(q, lines) { this.q = q; this.lines = lines; this.face = face(q.id, { copy: true, lively: false, seed: q.seed }); this.face.position.set(q.at[0], 0, q.at[1]); this.face.rotation.y = -q.yaw * RAD; this.T = Object.fromEntries(['smile', 'brow', 'frown', 'squint', 'press', 'lean', 'tilt', 'nod', 'twist'].map(k => [k, track(q[k] ?? 0)])); }
  async load() { await this.face.ready; this.face.pose({ sit: .475, t: 1 }); this.eye = this.face.eyes(); return this; }
  /** where somebody's eyes are: they rise and sink with the body, and it is enough to know that roughly */
  gaze(t, spot, wait, d) { let y = 0, p = 0, first = true; for (const [a, who] of this.q.look) { if (!first && t < a + wait) break; const v = spot(who, t), x = v.x - this.eye.x, z = v.z - this.eye.z, w = this.q.yaw * RAD; let to = Math.atan2(x, -z) - w; to = -Math.atan2(Math.sin(to), Math.cos(to)); const up = Math.atan2(v.y - this.eye.y, Math.hypot(x, z)), k = first ? 1 : smoother((t - a - wait) / d); y = lerp(y, to, k); p = lerp(p, up, k); first = false; } return [y, p]; }
  set(t, spot) {
    const T = this.T, f = this.face, q = this.q, eyes = this.gaze(t, spot, 0, .075), head = this.gaze(t, spot, .05, .42), M = [0, 0, 0, 0]; let loud = 0;
    for (const l of this.lines) for (let i = -2; i <= 2; i++) { const s = l.shape(t + .015 + i * .022), w = [.12, .23, .3, .23, .12][i + 2]; for (let k = 0; k < 4; k++) M[k] += s[k] * w; loud += l.level(t + i * .05) * w; }
    const look = head[0] * .78 + .025 * drift(t * .8, q.seed), nod = -head[1] * .62 + T.nod(t) + .05 * loud * Math.sin(t * 9 + q.seed) + .012 * drift(t, q.seed + 3), n = f.now, blink = Math.max(0, ...(q.blink || []).map(b => { const d = t - b; return d < 0 || d > .24 ? 0 : d < .07 ? d / .07 : d < .1 ? 1 : 1 - (d - .1) / .14; }));
    for (const [k, side] of [['L', 'filmL' + q.id], ['R', 'filmR' + q.id]]) { const h = handAt(q[k] || [[0, 'desk']], t); HOLD[side] = h; GRIP[side] = h.g; }
    f.s.look = look; f.s.nod = nod; Object.assign(f.s, { sit: .475, sway: .3, seed: q.seed, L: 'filmL' + q.id, R: 'filmR' + q.id, lean: T.lean(t) + .012 * drift(t * .6, q.seed + 5), tilt: T.tilt(t) + .012 * drift(t * .7, q.seed + 8), twist: T.twist(t) }); f.t = t + 3;
    const dart = [.018 * (hash(Math.floor(t * 1.9 + q.seed), 3) - .5), .014 * (hash(Math.floor(t * 1.9 + q.seed), 4) - .5)], sm = T.smile(t);
    Object.assign(n, { jaw: M[0] * .62, wide: M[1] * .7, round: M[2] * .8, press: Math.max(M[3], T.press(t)), smile: sm, brow: T.brow(t) + .16 * loud, frown: T.frown(t), squint: T.squint(t), blink, open: 0, grin: 0, sad: 0, lookX: clamp((eyes[0] - look + dart[0]) / .5, -1.1, 1.1), lookY: clamp((eyes[1] + nod + dart[1]) / .36, -1.1, 1) }); f.lid = 0; f.dart = [0, 0]; f.pose(); f.apply();
  }
  /** where a hand holds things, in the world */
  hand(k, out = V()) { const m = this.face.M, o = (k === 'R' ? 22 : 23) * 12; this.face.updateMatrixWorld(); return out.set(m[o + 3], m[o + 7], m[o + 11]).applyMatrix4(this.face.matrixWorld); }
}

// ---------- the guest: only ever a shoulder, a scarf, a sleeve and a glove
class Guest {
  constructor(q) { this.q = q; this.reach = track(q.reach); this.s = new Santa(); }
  async load(scene) { await this.s.load(scene); this.s.role({ who: 'hidden', cuff: this.q.cuff, wind: 0, tray: [] }); return this; }
  /** The left hand in the air over the plate, on the biscuit, and back towards the mouth: reach is 0 at rest, 1 on the biscuit, 2 at the mouth. */
  set(t) {
    const s = this.s, k = this.reach(t), a = clamp(k, 0, 1), b = clamp(k - 1, 0, 1), H = SIDE.L, q0 = turn(H.d, H.n, V(.35, -.15, -.92).normalize(), V(.35, -.9, .2)), q1 = turn(H.d, H.n, V(.42, -.62, -.66).normalize(), V(.62, -.5, .6)), q2 = turn(H.d, H.n, V(.55, .8, -.1).normalize(), V(.35, -.1, .95)), pinch = H.pt(11.2, 2.2, -4.6).sub(H.pt(0, 0, 0)), grab = PLATE.clone().sub(GUEST).add(V(.044, .024, -.002)), hold = (p, q) => ({ p: p.clone().sub(pinch.clone().applyQuaternion(q)), q }), A = { p: V(-.27, .80, -.30), q: q0 }, B = hold(grab, q1), C = hold(V(-.02, 1.21, -.21), q2), mixA = (x, y, u, up) => ({ p: x.p.clone().lerp(y.p, u).add(V(0, up * Math.sin(u * Math.PI), 0)), q: x.q.clone().slerp(y.q, u) }), G = b > 0 ? mixA(B, C, b, .03) : mixA(A, B, a, .07), shut = this.shut = smooth((t - this.q.grab + .1) / .14);
    const grip = u => ({ thumb: [lerp(.05, .32, u), lerp(.1, .42, u), lerp(.1, .3, u), 0], index: [lerp(.25, .72, u), lerp(.35, .72, u), lerp(.2, .35, u), 0], middle: [lerp(.3, .8, u), lerp(.4, .8, u), lerp(.25, .4, u), 0], ring: [lerp(.4, 1, u), lerp(.5, 1, u), .4, 0], little: [lerp(.45, 1.1, u), lerp(.5, 1.1, u), .4, 0] });
    s.show(t); s.bike.visible = s.M.helmet.visible = false; s.root.position.copy(GUEST); s.root.quaternion.identity(); const breath = .006 * Math.sin(t * 1.5);
    s.pose({ x: 0, y: 0, z: 0, v: 0, crank: 0, steer: 0, lean: 0, pedal: 0 }, t, null, { P: P => {
      const E = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ')); P.hip.set(0, .60, .06); P.hips.copy(E(0, 0, 0)); P.chest.copy(E(-.05 - .16 * a * (1 - b) + breath, -.10 * a * (1 - b), 0)); P.head.copy(E(-.06 - .2 * a * (1 - b), .12 * a * (1 - b), 0));
      P.handL = { p: G.p, q: G.q, pole: V(-.75, -.7, .35), grip: grip(this.q.grab && t > this.q.grab - .1 ? shut : 0), lift: 0 }; P.handR = { p: V(.25, .80, -.32), q: turn(SIDE.R.d, SIDE.R.n, V(-.45, -.1, -.9).normalize(), V(-.1, -1, 0)), pole: V(.7, -.8, .3), grip: grip(.15), lift: 0 };
      for (const [f, m] of [['footL', -1], ['footR', 1]]) P[f] = { p: V(m * .13, .096, -.38), q: E(0, -m * .1, 0), toe: 0, pole: V(m * .2, .4, -1) }; } });
    s.root.updateMatrixWorld(true);
  }
  /** a strand of wool is never drawn thinner than a pixel, nor thicker than it is */
  sharp(cam, H) { const px = 2 * Math.tan(cam.fov * RAD / 2) / H; for (const [n, m] of Object.entries(this.s.M)) if (n[0] === '~') m.material.userData.u.uPx.value = px; }
}

/** S.play: { lines, marta, oriol, guest: { reach, cuff, grab }, bite, stamp }: seconds of the shot. */
export async function office(L, S) {
  const back = alone(), scene = new THREE.Scene(), P = room(), q = S.play, [sound, out] = await Promise.all([fetch('./data/film-voices.json').then(r => r.json()), view(scene, true)]); scene.add(P.g);
  const says = who => q.lines.filter(l => l.who === who).map(l => new Line(l, sound[l.id])), M = await new Sitter({ id: 'film-marta', seed: 4, at: [-.52, -.93], yaw: 170, ...q.marta }, says('Marta')).load(), O = await new Sitter({ id: 'film-oriol', seed: 7, at: [.56, -.92], yaw: 190, ...q.oriol }, says('Oriol')).load(), G = await new Guest(q.guest).load(scene); scene.add(M.face, O.face);
  out.show({ kind: 'sunset', height: 66, turn: S.turn ?? 0 }); out.u.uSun.value.set(-.70, .15, -.70).normalize(); out.u.uSunC.value.multiplyScalar(1.15);
  // things that move: the biscuit, the paper, the stamp; and the helmet that lies there
  const cookie = biscuit(), cv = P.paint(840, 1188, CV), paper = P.panel(.21, .297, 0, 0, 0, 0, { map: cv, rough: .9 }); paper.castShadow = true; { const back = new THREE.Mesh(paper.geometry, P.keep(new THREE.MeshStandardMaterial({ color: 0xf2eee4, roughness: .9, side: THREE.BackSide }))); back.receiveShadow = true; paper.add(back); } const ink = P.panel(.112, .047, 0, 0, 0, 0, { map: P.paint(720, 302, INK), clear: true, rough: .6 }); ink.rotation.set(-Math.PI / 2, 0, .15, 'YXZ'); ink.position.copy(PAPER).add(V(.034, .0012, .062)); scene.add(cookie);
  const stampM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4 }), stamp = new THREE.Group(); for (const g of [rbox(.122, .014, .057, .003, 0x7d1519, 0, .007, 0), rbox(.126, .024, .061, .005, 0x5a3520, 0, .026, 0), lathe([[.0, .036], [.017, .038], [.012, .055], [.011, .075], [.020, .1], [.024, .125], [.018, .145], [0, .152]], 0x5a3520, 28)]) { const m = new THREE.Mesh(g, stampM); m.castShadow = true; stamp.add(m); } stamp.rotation.y = .15; scene.add(stamp);
  const lid = new THREE.Mesh(G.s.M.helmet.geometry, G.s.M.helmet.material.clone()); lid.material.onBeforeCompile = G.s.M.helmet.material.onBeforeCompile; lid.material.customProgramCacheKey = () => 'santa-shell-still'; lid.castShadow = lid.receiveShadow = true; lid.frustumCulled = false; const helmet = new THREE.Group(); lid.position.set(0, -1.655, 0); helmet.add(lid); helmet.position.set(.60, TOP - .003, .33); helmet.rotation.set(-.06, 2.5, .05, 'YXZ'); scene.add(helmet);
  const crumbs = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(ball(.0011 + .0016 * hash(i, 5), 0xc08a48), stampM); scene.add(m); return m; });
  // what shines in eyes, glasses and varnish is this very room with its window
  const pm = new THREE.PMREMGenerator(L.renderer), hidden = [M.face, O.face, G.s.root, stamp, cookie, ...crumbs]; for (const o of hidden) o.visible = false; const tone = L.renderer.toneMapping; L.renderer.toneMapping = THREE.NoToneMapping; out.g.visible = true; const rt0 = L.renderer.getRenderTarget(); let env = null; for (let i = 0; i < 2; i++) { const e = pm.fromScene(scene, .01, .05, 6000, { size: 256, position: V(0, 1.25, -.2) }); env?.dispose(); env = e; scene.environment = env.texture; } scene.environmentIntensity = .85; L.renderer.setRenderTarget(rt0); L.renderer.toneMapping = tone; pm.dispose(); for (const o of hidden) o.visible = true;
  const spots = { guest: () => V(.02, 1.27, .92), glove: t => t < q.guest.grab ? PLATE.clone().add(V(-.05, .06, .1)) : PLATE.clone().add(V(-.05, .06, .1)).lerp(V(-.02, 1.2, .8), smooth((t - q.guest.grab) / .5)), plate: () => PLATE.clone(), marta: () => M.eye, oriol: () => O.eye, notes: () => V(.5, TOP, -.4), cv: () => V(-.5, 1.0, -.62), away: () => V(1.6, 1.0, 1.5) }, spot = (n, t) => Array.isArray(n) ? V(...n) : spots[n](t);
  return { scene, dispose() { back(); out.dispose(); P.dispose(); env.dispose(); for (const s of [M, O]) s.face.dispose(); scene.clear(); },
    arrange(t, cam) {
      M.set(t, spot); O.set(t, spot); G.set(t); G.sharp(cam, L.film.print.H); out.update(cam); if (L.film.eye.cam(t).alone) G.s.root.visible = false; // the lens stands where the guest sits
      // the paper is in Marta's hands, then on the table, turned so that the guest can read it
      if (t < q.down) { paper.position.copy(M.hand('L')).add(M.hand('R', V())).multiplyScalar(.5).add(V(.005, .06, .012)); paper.rotation.set(-.5, M.face.rotation.y, 0, 'YXZ'); } else { paper.position.copy(PAPER); paper.rotation.set(-Math.PI / 2, 0, .04, 'YXZ'); }
      const hand = G.s.body.bones[INDEX.handL]; if (t < q.guest.grab) { cookie.visible = true; cookie.position.copy(PLATE).add(V(0, .0125, 0)); cookie.quaternion.identity(); } else { if (!this.held) { const u = t; G.set(q.guest.grab); this.held = hand.matrixWorld.clone().invert().multiply(new THREE.Matrix4().makeTranslation(PLATE.x, PLATE.y + .0125, PLATE.z)); G.set(u); } hand.matrixWorld.clone().multiply(this.held).decompose(cookie.position, cookie.quaternion, cookie.scale); cookie.visible = t < q.bite + .1; }
      const u = t - q.stamp, y = u < 0 ? .30 * smooth(-u / .13) ** 1.4 : u < .1 ? 0 : .34 * smooth((u - .1) / .24); stamp.visible = u > -.16 && u < .36; stamp.position.copy(ink.position).add(V(0, y - .0005, 0)); ink.visible = u >= 0;
      crumbs.forEach((m, i) => { const a = t - q.bite - .04 - .22 * hash(i, 2); m.visible = a > 0 && a < .5; m.position.set(-.05 + .1 * hash(i, 1), 1.14 + .03 * hash(i, 3) - .12 * a - 4.4 * a * a, .74 + .05 * hash(i, 4)); });
    } };
}
