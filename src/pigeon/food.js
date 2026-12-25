// Food that lies about: under terraces, by the bins, on tables, and what an old lady throws. It is laid out afresh round the bird from the lists of the moment, because parts of the city come and go.
import * as THREE from 'three'; import { hash, project } from '../data.js'; import { KERB } from '../ground.js'; import { district } from '../facade/quarters.js';
import { merge, box, rbox, ball, cyl, lathe, tube, torus, rod } from '../shapes.js';
const FAR = 85, AGAIN = 80, TABLE = .74;
const bits = (n, r, f, seed) => Array.from({ length: n }, (_, i) => { const a = hash(i, seed) * 6.283, d = Math.sqrt(hash(i, seed + 1)) * r; return f(Math.cos(a) * d, Math.sin(a) * d, i, hash(i, seed + 2)); });
const croissant = whole => { const P = [], n = 7, end = whole ? n : 4; for (let i = 0; i < end; i++) { const a = -1.15 + i / (n - 1) * 2.3, r = .013 + .017 * Math.sin((i + .6) / n * Math.PI); P.push(ball(1, i & 1 ? 0xc07a34 : 0xd2913f).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(Math.sin(a) * .058, r * .85, .05 - Math.cos(a) * .058), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a), new THREE.Vector3(.0165, r, r * 1.12)))); } if (!whole) P.push(cyl(.024, .026, .008, 0xf0dcae, 10, .012, .023, -.008, 0, 0, Math.PI / 2)); return P; };
/** id: name on the card, how much it fills, what colour it gives the drop, how many may be seen at once. */
export const LYING = {
  crumbs: { name: 'Crumbs', fill: 9, mix: 0xe6d3a4, parts: () => bits(16, .13, (x, z, i, k) => box(.007 + k * .014, .006 + k * .008, .008 + k * .01, i % 3 ? 0xd9b377 : 0xb98546, x, .005, z, 0, k * 6), 3) },
  chips: { name: 'Patates fregides', fill: 18, mix: 0xe9c24c, parts: () => bits(9, .1, (x, z, i, k) => rbox(.011, .01, .05 + k * .03, .003, i % 4 ? 0xe5b647 : 0xc98f31, x, .008 + (i % 3) * .008, z, 0, k * 6), 13) },
  churro: { name: 'A bit of churro', fill: 20, mix: 0x7a4a26, parts: () => [tube([[-.07, .012, .01], [-.02, .013, -.014], [.03, .012, .006], [.07, .013, -.01]], .011, 0xb9793a, 10, 6), tube([[-.03, .012, .05], [.01, .012, .055], [.04, .012, .04]], .01, 0xa8692f, 6, 6), ...bits(9, .08, (x, z) => box(.004, .003, .004, 0xfaf6ea, x, .003, z), 23)] },
  croissant: { name: 'Half a croissant', fill: 26, mix: 0xd9b06a, parts: () => croissant(false) },
  seeds: { name: 'Seeds', fill: 14, mix: 0xcfc08a, parts: () => bits(34, .24, (x, z, i, k) => box(.006, .005, .009, [0xd9a93c, 0xc8b27a, 0x6b4a2c][i % 3], x, .004, z, 0, k * 6), 33) },
  curry: { name: 'Curry from the bin', fill: 28, mix: 0xd98a16, parts: () => [rbox(.17, .035, .13, .01, 0xc9ccd0, 0, .018, 0), box(.15, .006, .11, 0xd98a16, 0, .035, 0), ...bits(12, .05, (x, z, i, k) => ball(.008 + k * .008, i % 3 ? 0xf0dfae : 0xa9551c, x, .038, z), 43), ...bits(8, .05, (x, z) => box(.012, .004, .009, 0xe0a02c, x + .13, .003, z), 44)] },
  paella: { name: 'Rice from the paella', fill: 32, mix: 0xe8b52a, parts: () => [lathe([[0, 0], [.15, .002], [.172, .032], [.166, .032], [.147, .01], [0, .01]], 0x2c2d30, 22), cyl(.15, .15, .012, 0xe2ac2e, 22, 0, .018, 0), torus(.02, .005, 0xb8b9ba, .19, .03, 0, Math.PI / 2), torus(.02, .005, 0xb8b9ba, -.19, .03, 0, Math.PI / 2), ...bits(26, .13, (x, z, i, k) => ball(.007 + k * .004, i % 5 ? 0xefc552 : 0x5d8a3a, x, .026, z), 53), ...bits(5, .1, (x, z, i, k) => torus(.017, .006, 0xe8744a, x, .031, z, Math.PI / 2, 0, k * 6), 63), rod([.06, .03, .02], [.15, .06, .1], .005, 0xd8c79a)] },
};
const TERRACE = ['crumbs', 'crumbs', 'chips', 'croissant', 'churro', 'crumbs'], KINDS = Object.keys(LYING), MAX = 36;

export class Food {
  /** o: { scene, props, streets, place } */
  constructor(o) {
    Object.assign(this, o); this.items = []; this.eaten = new Map(); this.t = 0; this.at = -9; this.thrown = []; this.meshes = {}; const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75 }); m.name = 'food';
    for (const id of KINDS) { const q = this.meshes[id] = new THREE.InstancedMesh(merge(LYING[id].parts().map(g => g.index ? g.toNonIndexed() : g)), m, MAX); q.name = 'food-' + id; q.count = 0; q.frustumCulled = false; q.receiveShadow = true; o.scene.add(q); } this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.P = new THREE.Vector3(); this.S = new THREE.Vector3(1.25, 1.25, 1.25); this.U = new THREE.Vector3(0, 1, 0);
  }
  /** What there is to eat round x, z: crumbs by the tables, something on a table now and then, and what falls beside a bin. */
  lay(x, z) {
    const L = this.props.L, T = L.things || {}, out = [], near = (list, f) => { (list || []).forEach((q, i) => { if (Math.abs(q.x - x) < FAR && Math.abs(q.z - z) < FAR) f(q, i); }); }, add = (key, kind, px, py, pz, yaw, table) => { const k = key + kind; if ((this.eaten.get(k) || -1e9) > this.t - AGAIN) return; out.push({ k, kind, x: px, y: py, z: pz, yaw, table }); }, floor = (px, pz) => this.streets.height(px, pz);
    near(T.terrassa, q => { const s = Math.round(q.x * 10) * 31 + Math.round(q.z * 10), rice = district(q.x, q.z) === 'barceloneta', fx = Math.sin(q.yaw), fz = -Math.cos(q.yaw), at = (lx, lz) => [q.x - fz * lx - fx * lz, q.z + fx * lx - fz * lz]; for (let j = 0; j < 5; j++) { const lx = (j - 2) * 1.03; if (hash(s, j) < .5) { const [px, pz] = at(lx + (hash(s, j + 5) - .5) * .8, (hash(s, j + 9) - .5) * 1.9); add('t' + s + j, TERRACE[Math.floor(hash(s, j + 14) * TERRACE.length)], px, floor(px, pz), pz, hash(s, j) * 9); } if (hash(s, j + 21) < .3) { const [px, pz] = at(lx, 0); add('t' + s + 't' + j, rice ? 'paella' : hash(s, j + 25) < .5 ? 'croissant' : 'chips', px, KERB + TABLE, pz, hash(s, j) * 7, true); } } });
    for (const [name, list] of [['c', L.cafe_set], ['b', T.bistro]]) near(list, (q, i) => { const s = Math.round(q.x * 10) * 31 + Math.round(q.z * 10), rice = district(q.x, q.z) === 'barceloneta'; for (let j = 0; j < 2; j++) if (hash(s, j) < .55) { const a = hash(s, j + 5) * 6.283, r = .75 + hash(s, j + 7) * .7, px = q.x + Math.cos(a) * r, pz = q.z + Math.sin(a) * r; if (this.streets.surface(px, pz) > 0) add(name + s + j, TERRACE[Math.floor(hash(s, j + 9) * TERRACE.length)], px, floor(px, pz), pz, a); } if (hash(s, 21) < .4) add(name + s + 't', rice ? 'paella' : 'croissant', q.x + (hash(s, 22) - .5) * .14, KERB + TABLE, q.z + (hash(s, 23) - .5) * .14, hash(s, 24) * 6, true); });
    for (const [name, list] of [['p', L.litter_bin], ['w', T.bin_bags], ['v', T.waste], ['k', T.contenidors], ['s', T.bin_side], ['r', T.trade_bin]]) near(list, q => { const s = Math.round(q.x * 10) * 31 + Math.round(q.z * 10); if (hash(s, 1) > (name === 'r' ? .12 : .45)) return; const a = hash(s, 2) * 6.283, px = q.x + Math.cos(a) * 1.1, pz = q.z + Math.sin(a) * 1.1; if (this.streets.surface(px, pz) > 0) add(name + s, hash(s, 3) < .35 ? 'curry' : hash(s, 3) < .7 ? 'chips' : 'crumbs', px, floor(px, pz), pz, a); });
    this.items = out;
  }
  /** Something lands on the ground and may be eaten for a minute. */
  toss(kind, x, z, y = this.streets.height(x, z)) { this.thrown.push({ k: 'toss' + this.t + x, kind, x, y, z, yaw: x * 7 % 6, till: this.t + 60 }); if (this.thrown.length > 24) this.thrown.shift(); this.at = -9; }
  /** The nearest thing within r of a beak at pos. */
  near(pos, r) { let b = null, bd = r; for (const L of [this.items, this.thrown]) for (const q of L) { const d = Math.hypot(q.x - pos.x, (q.y - pos.y) * .7, q.z - pos.z); if (d < bd) { bd = d; b = q; } } return b; }
  take(q) { this.eaten.set(q.k, this.t); this.items = this.items.filter(o => o !== q); this.thrown = this.thrown.filter(o => o !== q); this.draw(); return LYING[q.kind]; }
  update(dt, x, z) { this.t += dt; const n = this.thrown.length; this.thrown = this.thrown.filter(q => q.till > this.t); if (this.t - this.at < 1.5 && n === this.thrown.length) return; this.at = this.t; for (const [k, t] of this.eaten) if (t < this.t - AGAIN) this.eaten.delete(k); this.lay(x, z); this.draw(); }
  draw() { for (const id of KINDS) this.meshes[id].count = 0; for (const L of [this.thrown, this.items]) for (const q of L) { const m = this.meshes[q.kind]; if (m.count >= MAX) continue; m.setMatrixAt(m.count++, this.M.compose(this.P.set(q.x, q.y, q.z), this.Q.setFromAxisAngle(this.U, q.yaw), this.S)); } for (const id of KINDS) this.meshes[id].instanceMatrix.needsUpdate = true; }
  clear() { this.items = []; this.thrown = []; this.at = -9; this.draw(); }
}
/** The squares where somebody always feeds the pigeons. */
export const FEEDERS = [[41.38705, 2.17005], [41.38425, 2.17590], [41.40020, 2.15765], [41.37595, 2.17760], [41.40310, 2.17330]].map(q => project(...q));
