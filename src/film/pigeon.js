// The pigeon as an actor: the bird of src/pigeon/model.js, but every pose a plain function of the shot's time. It can be the lead of a shot (lead: { who: 'pigeon', ways }), or sit in the rider's tray (build: ['tray', ...]).
import * as THREE from 'three';
import { clamp, lerp, hash } from '../data.js';
import { based, baseDepth, H } from '../land.js';
import { Model, STAND } from '../pigeon/model.js';
import { tube, merge } from '../shapes.js';
import { track, smooth, drift } from './track.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), LONG = 10; // the model glides to its pose: given ten seconds it is there

/** A small loose feather, curved along and across, narrow at the quill. */
const quill = () => { const g = new THREE.PlaneGeometry(1, 1, 6, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getY(i) + .5, x = p.getX(i), w = .0085 * Math.sin(Math.PI * Math.min(1, u * .86 + .1)) ** .7; p.setXYZ(i, x * w, (u - .5) * .034, .0042 * (u - .5) ** 2 * 4 - x * x * .006); } g.computeVertexNormals(); return g; };
/** One churro, bitten at one end, lying across the beak. */
function churro() { const m = new THREE.Mesh(merge([tube([[-.075, -.006, 0], [-.03, .003, .004], [.03, .003, .002], [.08, -.008, -.006]], .0095, 0xb06a2c, 24, 7)]), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 })); m.castShadow = true; return m; }

export class Pigeon {
  constructor(scene) {
    const m = this.m = new Model(scene), lidM = new THREE.MeshStandardMaterial({ color: 0x8d8480, roughness: .6, side: THREE.DoubleSide }); this.scene = scene;
    // lids: two half shells round each eye that turn about the line from beak to nape
    this.lids = [1, -1].flatMap(s => [1, -1].map(k => { const g = new THREE.Mesh(new THREE.SphereGeometry(.0058, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), lidM); g.position.set(.0153 * s, .0146, -.0197); g.userData = { s, k }; g.castShadow = false; m.bones[2].add(g); return g; }));
    // the model's pupils look straight out to the side; close up, and from in front, one wants to see where it looks
    const amber = new THREE.MeshStandardMaterial({ color: 0xc2560c, roughness: .25 }), jet = new THREE.MeshPhysicalMaterial({ color: 0x040303, roughness: .05, clearcoat: 1 }); for (const s of [1, -1]) for (const [r, d, mat] of [[.0043, .0002, amber], [.0031, .00205, jet]]) { const e = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat); e.position.set((.0168 + d * .80) * s, .0147 + d * .1, -.0198 - d * .60); m.bones[2].add(e); }
    this.food = churro(); this.food.position.set(0, .0015, -.052); m.bones[2].add(this.food); m.own.removeFromParent(); this.eyes = new THREE.Group(); this.eyes.add(m.own); scene.add(this.eyes);
    for (const r of [m.root, this.eyes]) r.traverse(q => { if (q.material && q !== m.own) { based(q.material); q.customDepthMaterial = baseDepth(); q.frustumCulled = false; } q.userData.film = 1; });
    m.own.matrixAutoUpdate = false; const at = new THREE.Matrix4().compose(m.own.position, m.own.quaternion, m.own.scale); m.own.onBeforeRender = (r, s, c) => { m.own.matrixWorld.multiplyMatrices(c.matrixWorld, at); }; this.role({});
  }
  /** o: { flap: how hard it beats its wings 0..1, rate: beats a second, fold: wings drawn in for a dive, brake, sits: 1 on its feet, watch: [right, up] radians the head turns, stretch, blink: 0..1, food: 1 a churro in the beak, bow }: numbers or [[t, value], ...] in the shot's story time */
  role(o) { const T = (k, d) => track(o[k] ?? d); this.T = { flap: T('flap', .8), fold: T('fold', 0), brake: T('brake', 0), sits: T('sits', 0), watch: T('watch', [0, 0]), blink: T('blink', 0), food: T('food', 0), bow: T('bow', 0), fan: T('fan', 0), size: T('size', 1), tall: T('tall', 0) }; this.rate = o.rate ?? 6.4; if (o.plumes) import('./keyart.js').then(K => K.plumes(this.m, o.plumes)); }
  /** q: { x, y (over the ground), z, yaw, pitch, lean, v, t } */
  set(q) {
    const T = this.T, t = q.t, m = this.m, sits = T.sits(t) > .5, F = { beat: t * this.rate, flap: T.flap(t), v: Math.max(3, Math.min(q.v || 0, 16)), fold: T.fold(t), brake: T.brake(t), fan: T.fan(t), x: 0, paces: 0, walk: 0, peck: 0 }, w = T.watch(t); m.watch = [w[0], w[1]]; m.through(false); m.root.scale.setScalar(T.size(t)); m.own.visible = false; m.show(true);
    m.pose(LONG, { mode: sits ? 'perch' : 'air', pos: V(q.x, q.y + H(q.x, q.z), q.z), pitch: q.pitch || 0, yaw: q.yaw, roll: q.lean || 0 }, F, t); const tall = T.tall(t), bow = T.bow(t); if (tall || bow) { m.bones[1].position.y += .012 * tall; m.bones[1].rotation.x += .22 * tall; m.bones[2].rotation.x -= .2 * tall; m.body.position.y += .010 * tall - .022 * bow; m.body.rotation.x -= .16 * bow; } this.food.visible = T.food(t) > .5; this.wink(T.blink(t)); m.root.updateMatrixWorld(true);
  }
  wink(k) { for (const g of this.lids) { const { s, k: up } = g.userData, open = 1 - clamp(k, 0, 1); g.visible = k > .02; g.rotation.set(0, 0, -s * (up > 0 ? lerp(.12, -.95, open) + 0 : lerp(Math.PI - .1, Math.PI + .95, open))); } }
  /** Through its own eyes only the beak is seen. */
  see(q) { const m = this.m; m.show(false); m.through(true); m.own.visible = true; void q; return true; }
  hide() { this.m.show(false); this.m.own.visible = false; }
}

/** The pigeon in the rider's tray, on the parcel: o as in Pigeon.role, with yaw: where it faces (degrees from straight ahead), up: the second at which it flies off, away: [right, up, ahead] metres a second. */
export function tray(L, o) {
  const G = new THREE.Group(), p = new Pigeon(L.scene); p.role(o); const down = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(quill(), new THREE.MeshStandardMaterial({ color: [0x6f757e, 0x8f959c, 0x4d5562][i % 3], roughness: .8, side: THREE.DoubleSide })); m.frustumCulled = false; based(m.material); G.add(m); return m; });
  G.userData.tick = t => {
    const q = L.film.pose(t), y0 = .916 + .132 + STAND, u = Math.max(0, t - (o.up ?? 1e9)), k = smooth(u / .25), a = o.away || [.5, 2.2, .8], go = u * u * 1.5 + u * .3 * k, at = q.out([(o.side ?? 0) + a[0] * go, y0 + a[1] * go, .495 + a[2] * go]), yaw = q.yaw + (lerp(o.yaw ?? 0, o.yawTo ?? o.yaw ?? 0, smooth(u / .35))) * Math.PI / 180;
    p.set({ x: at[0], y: at[1] - H(at[0], at[2]), z: at[2], yaw, pitch: .55 * k, lean: 0, v: 4, t });
    down.forEach((m, i) => { const w = u - .03 * i; m.visible = w > .02; const s = q.out([a[0] * .1 + (hash(i, 1) - .5) * .32 + .06 * drift(t * 2, i), y0 + .06 + .22 * hash(i, 2) * (1 - Math.exp(-w * 5)) - .22 * w, .495 + (hash(i, 3) - .5) * .3]); m.position.set(...s); m.rotation.set(w * (3 + 4 * hash(i, 4)), i, w * 5 * hash(i, 5)); });
  };
  G.dispose = () => { p.hide(); p.m.root.removeFromParent(); p.eyes.removeFromParent(); }; return G;
}

/** What it drops: from one place to another (true heights) between two seconds. */
export function drop(L, { from, to, t0, t1, size = .013 }) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(size, 20, 14), new THREE.MeshPhysicalMaterial({ color: 0xf6f4ec, roughness: .25, clearcoat: .6 })); m.frustumCulled = false; m.castShadow = true; based(m.material);
  m.userData.tick = t => { const u = (t - t0) / (t1 - t0); m.visible = u > 0 && u < 1; const f = typeof from === 'function' ? from(t0) : from, k = clamp(u, 0, 1); m.position.set(lerp(f[0], to[0], k), lerp(f[1], to[1], .3 * k + .7 * k * k), lerp(f[2], to[2], k)); m.scale.set(1, 1.5 + .5 * Math.sin(t * 40), 1); }; return m;
}
/** The splash on a bald crown, draped over the skull it lands on: lobes, drops round it, thick in the middle. skin: the geometry of the head at rest; the splash is drawn in the same place and goes with the bone of the head. */
export function splash(skin) {
  const p = skin.attributes.position, ix = skin.index.array; let top = 0, tz = 0; for (let i = 0; i < p.count; i++) if (p.getY(i) > top) { top = p.getY(i); tz = p.getZ(i); }
  const near = []; for (let i = 0; i < ix.length; i += 3) if (Math.max(p.getY(ix[i]), p.getY(ix[i + 1]), p.getY(ix[i + 2])) > top - .1) near.push(ix[i], ix[i + 1], ix[i + 2]); const g0 = new THREE.BufferGeometry(); g0.setAttribute('position', p); g0.setIndex(near); const crown = new THREE.Mesh(g0, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), R = new THREE.Raycaster(), D = V(0, -1, 0), at = (x, z) => { R.set(V(x, top + .1, z), D); return R.intersectObject(crown)[0]?.point.y ?? top - .1; };
  const n = 16, m = 72, cx = .012, cz = tz - .036, P = [], I = [], edge = a => .038 + .011 * Math.sin(a * 5 + 1) + .008 * Math.sin(a * 8 + 2.2) + .005 * Math.sin(a * 13) + .020 * Math.max(0, Math.cos(a + 1.5)) ** 6 + .012 * Math.max(0, Math.cos(a + .7)) ** 8;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const a = (j % m) / m * 6.2832, u = i / n, r = u * edge(a), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; P.push(x, at(x, z) + .0085 * Math.sqrt(Math.max(0, 1 - u * u)) * (1 + .3 * Math.sin(a * 3 + u * 7)) + .0008 - .0014 * u, z); }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  const M = new THREE.MeshPhysicalMaterial({ color: 0xffffff, emissive: 0x8f94a0, emissiveIntensity: .55, roughness: .28, clearcoat: .7, side: THREE.DoubleSide }), G = new THREE.Group(); G.add(new THREE.Mesh(g, M)); for (let i = 0; i < 18; i++) { const a = i * 2.4, r = .054 + .026 * hash(i, 3), d = new THREE.Mesh(new THREE.SphereGeometry(.0026 + .0042 * hash(i, 5), 12, 8), M), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; d.position.set(x, at(x, z), z); G.add(d); } G.traverse(q => { q.castShadow = q.receiveShadow = true; }); G.userData.at = V(cx, at(cx, cz), cz); return G;
}
