// The town as a film set: settled before the camera rolls, detailed everywhere it looks, and the same on every take.
import * as THREE from 'three';
import { lerp, hash } from '../data.js';
import { smooth } from './track.js';
import { casting } from './folk.js';
import { L as LIT } from '../light/chunks.js';
import { H, under } from '../land.js';
import { CELL } from '../pack.js';
const TREES = ['plane_tree', 'park_tree', 'willow'];

/** A crowd that can hold more. */
function grow(c, n) { if (!c || c.max >= n || !c.meshes) return; for (const m of c.meshes) { m.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(n * 16), 16); m.instanceColor = null; } c.max = n; }
/** Remembers the numbers and small states of everything alive, so a take can start again from the same second. */
function keep(o) { const S = []; for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === 'number' || typeof v === 'string') S.push(() => { o[k] = v; }); else if (Array.isArray(v) && v.length < 5000 && v.every(q => q && typeof q === 'object' && !q.isObject3D && !q.isBufferAttribute)) { const L = v.slice(), c = L.map(q => Object.entries(q).filter(([, x]) => typeof x !== 'object' && typeof x !== 'function')), st = L.map(q => q.state && { ...q.state }); S.push(() => { v.length = 0; v.push(...L); L.forEach((q, i) => { for (const f of Object.keys(q)) if (typeof q[f] !== 'object' && typeof q[f] !== 'function' && !c[i].some(e => e[0] === f)) delete q[f]; for (const [f, x] of c[i]) q[f] = x; if (st[i]) { for (const f in q.state) delete q.state[f]; Object.assign(q.state, st[i]); } }); }); } } return () => S.forEach(f => f()); }

export class Town {
  constructor(L) {
    this.L = L; this.c = { x: 0, z: 0 }; this.reach = 120; const { traffic: T, life: F, props: P, world: W, sky: S } = L, me = this;
    { const p = L.pigeon, h0 = p?.hold.bind(p), C = L.camera; if (p) p.hold = dt => { const k = C.userData.hold, h = h0(dt); if (C.userData.hold === undefined) C.userData.hold = k; return h; }; } // the film's camera says itself how high the land lies under it
    { const T = L.city, u0 = T.update.bind(T); T.relief.k = 1.7; T.relief.stores.keep = true; T.update = () => { while (u0(me.c.x, me.c.z, false, 200)); }; } // mouldings of every house round the film's centre are there before the picture is drawn, however high the camera flies
    // everyone lives round the film's own centre, not round the camera, so nothing changes when the camera climbs
    const t0 = T.update.bind(T), l0 = F.update.bind(F), p0 = P.update.bind(P), w0 = W.update.bind(W); T.update = (dt, B, t) => t0(dt, me.c, t, true); F.update = (dt, x, z, t, high, v) => l0(dt, me.c.x, me.c.z, t, false, v); P.update = (x, z, t) => p0(me.c.x, me.c.z, t, false); W.update = (x, z, t, high, s) => w0(me.c.x, me.c.z, t, false, s);
    const y0 = F.stray?.bind(F); if (y0) F.stray = (list, ...a) => { if (me.nofox && list === F.fox || me.nodog && list === F.dogs) list.length = 0; else y0(list, ...a); }; // one fox is enough, and dogs stay out of some shots
    const g0 = P.signals?.bind(P); if (g0) P.signals = (...a) => { g0(...a); const c = P.lights?.instanceColor?.array; if (c) for (let i = 0, n = P.lights.count * 3, E = Math.max(1, S.exposure * 1.4); i < n; i += 3) { const m = Math.max(c[i], c[i + 1], c[i + 2]), k = m > .5 ? 1.5 / m / E : .008 / Math.max(m, .01) / E; c[i] *= k; c[i + 1] *= k; c[i + 2] *= k; } }; // on film a lamp that is off must look off
    S.follow = (at, fx, fz) => me.shadow(at, fx, fz); this.undo = [keep(T), keep(F)]; T.clear();
    for (const f of [...W.fleets, ...(P.fleets || [])]) this.fine(f); for (const f of F.live || []) if (f.o.far < 200) { f.o.near *= 1.6; f.o.far *= 1.6; }
    for (const t of T.types || []) if (t.fleet) { t.fleet.o.near = 85; t.fleet.o.far = 700; t.fleet.o.maxNear = 22; t.fleet.o.maxFar = 60; grow(t.fleet.a, 22); grow(t.fleet.b, 60); }
    for (const s of P.far || []) if (s.r && s.r < 2600) s.r = 2600; this.marks = W.marks; for (const m of W.marks) { m.sight = 1e9; m.reach0 = m.reach; m.lazy0 = m.lazy; m.reach = -1; }
  }
  fine(f) { const o = f.o, tree = TREES.includes(f.id); if (o.live) return; if (tree) { o.near = Math.max(o.near, 75); o.maxNear = Math.max(o.maxNear, 60); o.far = Math.max(o.far, 165); o.maxFar = Math.max(o.maxFar, 900); } else { o.near *= 1.8; o.maxNear = Math.min(260, o.maxNear * 3); if (o.maxFar) { o.far *= 2.4; o.maxFar = Math.min(3600, o.maxFar * 4); } } grow(f.a, o.maxNear); grow(f.b, o.maxFar); f.dirty = true; }
  /** What the shot sees. views: cameras at many moments, near: [x, z] of all that is close to lens and rider. Cells: a ring round every such place, and all that lie in the picture up to `reach` metres; at most `max`, the nearest first. */
  async stand(views, near, { reach = 1500, max = 90, ring = 1, add = [] } = {}) {
    const C = this.L.cells, d = new Map(), F = new THREE.Frustum(), M = new THREE.Matrix4(), S = new THREE.Sphere(), put = (cx, cz, v) => { const k = cx + '_' + cz; if (C.all.has(k)) d.set(k, Math.min(v, d.get(k) ?? 1e9)); }; for (const k of add) d.set(k, 0);
    for (const [x, z] of near) { const a = Math.floor(x / CELL), b = Math.floor(z / CELL); for (let i = -ring; i <= ring; i++) for (let j = -ring; j <= ring; j++) put(a + i, b + j, Math.hypot(i, j)); }
    for (const c of views) { F.setFromProjectionMatrix(M.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); const p = c.position, n = Math.ceil(reach / CELL), a = Math.floor(p.x / CELL), b = Math.floor(p.z / CELL); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const x = (a + i + .5) * CELL, z = (b + j + .5) * CELL, l = Math.hypot(x - p.x, z - p.z); if (l > reach + 362) continue; S.center.set(x, H(x, z) + 20, z); S.radius = 385; if (F.intersectsSphere(S)) put(a + i, b + j, 2 + l / CELL); } }
    const L = [...d].sort((p, q) => p[1] - q[1]).slice(0, max).map(q => q[0]), t = performance.now(), [x, z] = near[0]; C.pin(L, x, z); await C.stand(); this.cellCount = L.length; this.cellTime = Math.round(performance.now() - t);
  }
  /** Every landmark that is in the picture up to `reach` metres, or close by, is built in full and stays; the others keep to their plain shapes for the whole shot. */
  async landmarks(views, near, { reach = 3000, max = 70 } = {}) {
    await casting(); const W = this.L.world, want = [], F = new THREE.Frustum(), M = new THREE.Matrix4(), S = new THREE.Sphere(), best = new Map(); for (const c of views) { F.setFromProjectionMatrix(M.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); for (const m of W.marks) { const d = Math.max(0, Math.hypot(m.cx - c.position.x, m.cz - c.position.z) - m.r); S.center.set(m.cx, H(m.cx, m.cz) + m.h / 2, m.cz); S.radius = Math.hypot(m.r, m.h / 2); if (d < reach && F.intersectsSphere(S)) best.set(m, Math.min(d, best.get(m) ?? 1e9)); } }
    for (const m of W.marks) { m.reach = -1; let d = best.get(m) ?? 1e9; for (const [x, z] of near) { const l = Math.hypot(m.cx - x, m.cz - z) - m.r; if (l < Math.max(260, m.reach0 * 1.25)) d = Math.min(d, l); } if (d < 1e9) want.push([d, m]); } want.sort((a, b) => a[0] - b[0]); want.length = Math.min(want.length, max);
    for (const m of W.marks) if (m.near && !want.some(w => w[1] === m)) m.near.visible = false; for (const [, m] of want) { if (!m.near) await W.bring(m); if (m.near) m.reach = 1e9; } this.near = want.map(w => w[1].id);
  }
  /** Fronts of shops and mouldings along the way of the film's centre, so that none of them comes while the camera runs. */
  async fronts(way) { const R = this.L.city.relief, G = R.stores; for (const [x, z] of [...way, way[0]]) { this.centre(x, z); for (const t = performance.now(); performance.now() - t < 15000;) { const a = R.update(x, z, false, 200), b = G.update(R.near, x, z); if (!a && !b) break; await new Promise(r => setTimeout(r, 4)); } } }
  reset(seed = 1, clock = 40) { this.undo.forEach(f => f()); const { traffic: T, props: P, world: W } = this.L; T.clear(); T.k = seed * 7919 + 1; this.calm(seed); this.L.clock = clock; P.last = null; W.last = null; }
  /** Whatever ran on while the game was loading goes back to a known start: dogs and foxes, birds, boats. */
  calm(seed) { const F = this.L.life; F.k = seed * 101 + 1; for (const k of ['dogs', 'fox', 'strays']) if (Array.isArray(F[k])) F[k].length = 0; for (const [i, b] of (F.birds || []).entries()) if (b.home) { b.x = b.home[0]; b.z = b.home[1]; b.f = 0; b.y = .12; b.yaw = hash(i, 12) * 6.283; if (b.state) b.state.fly = 0; } for (const [i, b] of (F.boats || []).entries()) if (F.rl) { b.s = hash(i, seed + 13) * F.rl * 2; b.first = 0; } if (F.barge?.[0]) F.barge[0].first = 0; }
  centre(x, z) { this.c.x = x; this.c.z = z; }
  /** Shadows that open out smoothly as the camera climbs. */
  shadow(at, fx, fz) {
    const S = this.L.sky, high = this.L.camera.position.y, k = smooth((Math.log(Math.max(6, high)) - Math.log(14)) / (Math.log(420) - Math.log(14))), h = lerp(this.reach, 900, k), a = h * .6 * (1 - k * .75), d = S.dir, cam = S.sun.shadow.camera, n = S.sun.shadow.mapSize.x, s = h * 2 / n; if (Math.abs(cam.right - h) > .01 * h || cam.far !== 2400) { S.half = h; cam.left = cam.bottom = -h; cam.right = cam.top = h; cam.far = 2400; cam.updateProjectionMatrix(); S.sun.shadow.bias = -.00018 * lerp(.6, 1.2, k); S.sun.shadow.normalBias = Math.max(.03, S.half * 2 / n * 1.6); }
    const dn = d.y > .02 ? d : new THREE.Vector3(d.x, .02, d.z).normalize(), r = new THREE.Vector3(0, 1, 0).cross(dn).normalize(), u = new THREE.Vector3().crossVectors(dn, r), c = new THREE.Vector3(at.x + fx * a, H(at.x + fx * a, at.z + fz * a), at.z + fz * a), cr = Math.round(c.dot(r) / s) * s, cu = Math.round(c.dot(u) / s) * s, cd = c.dot(dn); c.copy(r).multiplyScalar(cr).addScaledVector(u, cu).addScaledVector(dn, cd); S.sun.target.position.copy(c); S.sun.position.copy(c).addScaledVector(dn, 1100); if (S.town) while (S.town.job !== null || S.town.gen || S.town.todo.length) S.town.tick(); S.far?.update(at.x + fx * 200, at.z + fz * 200, S.dir); S.sun.shadow.needsUpdate = true; LIT.lSh.value.x = .5 / h; LIT.lSh.value.y = 1 / 2399; LIT.lQ.value.set(3, S.far ? 1 : 0, 1, 1); // what Sky.follow does in the game: a new shadow map (the sun draws it only when asked), bounced light and far shade for this hour, all of it at once
    S.scene.fog.density = lerp(S.fog, Math.max(S.fog * .45, .0002), smooth((high - 20) / 160)) * (this.haze ?? 1);
  }
  /** After the game's own step: the game leaves out houses far away, the film does not. */
  houses() { const C = this.L.cells; for (const m of this.L.city.meshes) if (m.parent !== C.stage) m.visible = true; }
  /** Keeps the lead's path free: whoever is in the way is moved off before the take, and slows down for us during it. lane: f(t) -> pose; gap: how much empty road the lead wants ahead */
  clearWay(lane, t, len, before, gap = 0) {
    const T = this.L.traffic; for (let i = T.v.length - 1; i >= 0; i--) { const v = T.v[i], hw = T.types[v.t].w + .75, hl = T.types[v.t].L / 2; let bad = 0; for (let k = 0; k <= 14 && !bad; k++) { const u = before ? k / 14 * len : t + k * .16; if (!before && u > len + .4) break; const q = lane(u), fx = Math.sin(v.yaw), fz = -Math.cos(v.yaw), ahead = before ? 0 : v.v * (u - t), rx = q.x - v.x - fx * ahead, rz = q.z - v.z - fz * ahead, f = rx * fx + rz * fz, s = -rx * fz + rz * fx; if (Math.abs(f) < hl + 1.1 + (before ? 1.5 : 0) && Math.abs(s) < hw) bad = 1; }
      if (before && !bad && gap) { const q = lane(0), fx = Math.sin(q.yaw), fz = -Math.cos(q.yaw), rx = v.x - q.x, rz = v.z - q.z, f = rx * fx + rz * fz; if (f > -6 && f < gap && Math.abs(rx * -fz + rz * fx) < 1.9 && Math.sin(v.yaw) * fx - Math.cos(v.yaw) * fz > 0) bad = 1; } if (bad && before) { T.types[v.t].n--; T.v.splice(i, 1); } else if (bad) { v.v *= .9; v.film = 1; } }
  }
  /** Kinds of vehicle that have no business in this street. */
  /** Parked vehicles and clutter in the way of the lead or the lens are towed for the shot. path: [[x, z, metres to keep clear], ...]; zones: the same, by hand. */
  tow(path) {
    for (const q of this.towed || []) q.gone = false; this.towed = []; const P = this.L.props, F = [], big = new Set(); for (const f of this.L.streets.parking?.fleets || []) if (f && !/marks/.test(f.id)) { F.push(f.grid); if (/shade/.test(f.id) || /car|taxi|van|suv|saloon|hatch/.test(f.id)) big.add(f.grid); } for (const f of P.stills || []) if (f.grid && !F.includes(f.grid)) F.push(f.grid); if (P.clutter) F.push(P.clutter.grid);
    for (const L of F) for (const [x, z, r] of path) for (const q of L.near(x, z, r + 5)) { if (q.gone || (q.y || 0) > 1) continue; for (;;) { let dx = q.x - x, dz = q.z - z; if (big.has(L)) { const f = [Math.sin(q.yaw), -Math.cos(q.yaw)], a = dx * f[0] + dz * f[1], b = -dx * f[1] + dz * f[0]; if (Math.max(0, Math.abs(a) - 2.4) ** 2 + Math.max(0, Math.abs(b) - 1) ** 2 > r * r) break; } else if (Math.hypot(dx, dz) > r + .5) break; q.gone = true; this.towed.push(q); break; } }
    for (const f of [...(this.L.streets.parking?.fleets || []), ...(P.stills || [])]) f.dirty = true; if (P.clutter) P.clutter.dirty = true; return this.towed.length;
  }
  ban(ids) { if (!ids) return; const T = this.L.traffic; for (let i = T.v.length - 1; i >= 0; i--) { const v = T.v[i]; if (ids.includes(T.types[v.t].id)) { T.types[v.t].n--; T.v.splice(i, 1); } } }
  empty(zones) { const T = this.L.traffic; for (const [x, z, r, who = 'cars'] of zones) { if (who !== 'people') for (let i = T.v.length - 1; i >= 0; i--) { const v = T.v[i]; if (Math.hypot(v.x - x, v.z - z) < r) { T.types[v.t].n--; T.v.splice(i, 1); } } if (who !== 'cars' && T.p) for (let i = T.p.length - 1; i >= 0; i--) if (Math.hypot(T.p[i].x - x, T.p[i].z - z) < r) { T.people.free.push(T.p[i].row); T.p.splice(i, 1); } } }
}

/** The game moves its people and cars sixty times a second. For slivers in between, every moving crowd is drawn part of the way from one step to the next. */
export class Between {
  constructor(L) { this.L = L; this.m = new Map(); }
  watch() { const still = new Set(this.L.world.fleets.flatMap(f => [...(f.a?.meshes || []), ...(f.b?.meshes || [])])); this.m.clear(); this.L.scene.traverse(o => { if (o.isInstancedMesh && !still.has(o) && o !== this.L.props.lights && !(this.L.props.far || []).some(s => s.m === o)) this.m.set(o, { v: -1, a: null, b: null, na: 0, nb: 0 }); }); }
  /** Before the game steps: put the true places back. After: remember them. */
  before() { for (const [m, s] of this.m) if (s.shown) { m.instanceMatrix.array.set(s.b.subarray(0, s.nb * 16)); s.shown = false; } }
  step() { for (const [m, s] of this.m) { const at = m.instanceMatrix; if (s.b?.length !== at.array.length) { s.a = new Float32Array(at.array.length); s.b = new Float32Array(at.array.length); s.na = s.nb = 0; } [s.a, s.b] = [s.b, s.a]; s.na = s.nb; s.b.set(at.array.subarray(0, m.count * 16)); s.nb = m.count; s.same = at.version === s.v; s.v = at.version; s.shown = false; } }
  show(a) { for (const [m, s] of this.m) { if (s.same || !m.visible || !s.nb) continue; const O = m.instanceMatrix.array, A = s.a, B = s.b, n = s.nb * 16; for (let i = 0; i < n; i += 16) { const far = i >= s.na * 16 || Math.abs(A[i + 12] - B[i + 12]) + Math.abs(A[i + 13] - B[i + 13]) + Math.abs(A[i + 14] - B[i + 14]) > 1.2; for (let k = i; k < i + 16; k++) O[k] = far ? B[k] : A[k] + (B[k] - A[k]) * a; } m.instanceMatrix.needsUpdate = true; s.v = m.instanceMatrix.version; s.shown = true; } }
}
