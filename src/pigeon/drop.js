// The drop: how it falls, what it lands on, and what it leaves. The fall is plain numbers, so that tools/mischief-check.mjs can try it without a picture.
import * as THREE from 'three'; import { hash } from '../data.js'; import { LAND, landUniforms } from '../land.js';
export const G = 9.81, DRAG = G / 13 ** 2; // a drop this size falls no faster than 13 m/s
/** One step of the fall, in place. d: { x, y, z, vx, vy, vz }. */
export function fall(d, dt) { const v = Math.hypot(d.vx, d.vy, d.vz), k = Math.exp(-DRAG * v * dt); d.vx *= k; d.vz *= k; d.vy = d.vy * k - G * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; return d; }
/** Where a drop let go now would come down. cut(a, b) is the first solid thing between two places, { x, y, z }, or null; it is asked for a fifth of a second at a time. hx, hz, ht: where and when it passes the height of a head. */
export function aim(d, cut, out = {}) { const q = { ...d }, a = { x: d.x, y: d.y, z: d.z }; let t = 0, w = null; while (t < 6 && !w) { a.x = q.x; a.y = q.y; a.z = q.z; for (let i = 0; i < 6; i++) fall(q, 1 / 30); t += .2; w = cut(a, q); } if (w) t -= .2 * (1 - Math.min(1, (a.y - w.y) / (a.y - q.y || 1))); out.x = (w || q).x; out.y = (w || q).y; out.z = (w || q).z; out.t = t; const k = 1.62 / Math.max(1, -q.vy); out.hx = out.x - q.vx * k; out.hz = out.z - q.vz * k; out.ht = Math.max(.1, t - k); return out; }
/** What part of somebody a drop at x, z meets. p: { x, z, yaw, top (height of the crown), hands: [[x, y, z, what]] }, easy: how much larger a head is for a beginner. */
export function part(p, d, easy = 1) {
  const r = Math.hypot(d.x - p.x, d.z - p.z); if (!p.shade) for (const [x, y, z, what] of p.hands || []) { const h = Math.hypot(d.x - x, d.z - z); if (h < .17 * easy && h < r) return d.y < y + .25 && d.y > y - .5 ? what : null; } /* nearer to the hand than to the head: it falls past the one onto the other */
  if (d.y > p.top + .06) return null; if (p.shade && r < .56) return 'umbrella'; if (r < .19 * easy && d.y > p.top - .45) return 'head'; if (r < .36 * easy && d.y > p.top - .75) return 'shoulder'; return null;
}

const SHAPES = 4, gap = (a, b) => (a - b + Math.PI * 3) % (Math.PI * 2) - Math.PI;
/** A splash as a body: a middle that stands a few millimetres proud, tongues, and drops that flew on. Lies on y = 0, about one metre across at scale 1. */
function splash(seed) {
  const P = [], C = [], I = [], r = i => hash(seed * 37 + i, 517), dark = [.13, .15, .1], blob = (cx, cz, R, h, n, lobes) => { const o = P.length / 3, rows = 3; P.push(cx, h, cz); const mid = lobes ? .55 : 0; C.push(1 - mid * (1 - dark[0]), 1 - mid * (1 - dark[1]), 1 - mid * (1 - dark[2])); for (let k = 1; k <= rows; k++) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, u = k / rows, w = lobes ? lobes(a, u) : 1; P.push(cx + Math.cos(a) * R * u * w, h * (1 - u * u) + .001, cz + Math.sin(a) * R * u * w); const g = lobes && k === 1 ? .8 + .2 * r(i + 90) : 1; C.push(g, g, g * .98); } for (let i = 0; i < n; i++) { const j = (i + 1) % n; I.push(o, o + 1 + j, o + 1 + i); for (let k = 0; k < rows - 1; k++) { const a = o + 1 + k * n, b = a + n; I.push(a + i, a + j, b + i, a + j, b + j, b + i); } } };
  const T = Array.from({ length: 7 }, (_, i) => [(i + r(i) * .8) / 7 * Math.PI * 2, .35 + r(i + 20) * .75, 5 + r(i + 40) * 9]); blob(0, 0, .3, .035, 42, (a, u) => 1 + u * u * T.reduce((s, [b, l, q]) => s + l * Math.exp(-2 * q * gap(a, b) ** 2), 0) - .08 * u * Math.sin(a * 3 + seed));
  T.forEach(([a, l], i) => { const d = .36 + l * .3 + r(i + 60) * .12, R = .022 + r(i + 70) * .035; blob(Math.cos(a) * d, Math.sin(a) * d, R, .014, 9); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
/** Lets a material win over whatever is less than so many metres before it: hair and cloth are uneven. */
export const proud = (m, by) => { m.customProgramCacheKey = () => 'proud' + by; m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\n{ vec4 near = projectionMatrix * (mvPosition + vec4(0., 0., ${by}, 0.)); gl_Position.z = near.z / near.w * gl_Position.w; }`); }; return m; };
const soup = () => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .32, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); m.name = 'splash'; return proud(m, .035); };

const BEND = .46; // how round a head is under a splash of size 1
/** The same splash, bent over a head. */
const bent = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), a = r / BEND, h = BEND + p.getY(i), k = r ? Math.sin(a) * h / r : 0; p.setXYZ(i, x * k, Math.cos(a) * h - BEND, z * k); } g.computeVertexNormals(); return g; };
/** All splashes that lie about, and those that ride along on somebody. */
export class Marks {
  constructor(scene, max = 60) {
    this.max = max; this.k = 0; this.moving = []; const m = soup(); this.sets = Array.from({ length: SHAPES + 2 }, (_, i) => { const q = new THREE.InstancedMesh(i < SHAPES ? splash(i + 1) : bent(splash(i + 1)), m, max); q.name = 'splash-' + i; q.count = 0; q.frustumCulled = false; q.receiveShadow = true; for (let j = 0; j < max; j++) q.setMatrixAt(j, NONE); q.setColorAt(0, new THREE.Color(1, 1, 1)); scene.add(q); return q; });
    this.M = new THREE.Matrix4(); this.N = new THREE.Matrix4(); this.C = new THREE.Color(); this.Q = new THREE.Quaternion(); this.P = new THREE.Vector3(); this.S = new THREE.Vector3(); this.U = new THREE.Vector3(0, 1, 0);
  }
  /** Lays a splash. at: Vector3, normal: Vector3, size in metres across; on: fn(matrix) that says where the thing it sticks to is now, or false once it is gone; round: bent over a head. */
  lay(at, normal, size, hex = 0xf6f4ec, on = null, round = false) {
    const k = this.k++, n = this.used ||= this.sets.map(() => 0), j = round ? SHAPES + k % 2 : k % SHAPES, set = this.sets[j], i = n[j]++ % this.max; set.count = Math.min(this.max, n[j]); this.moving = this.moving.filter(m => m.set !== set || m.i !== i); this.Q.setFromUnitVectors(this.U, normal).multiply(new THREE.Quaternion().setFromAxisAngle(this.U, hash(k, 3) * 6.283)); const mark = { set, i, on, local: null, size, t: 0, at: at.clone(), q: this.Q.clone() };
    set.setColorAt(i, this.C.set(hex)); set.instanceColor.needsUpdate = true; if (on) { if (on(this.M) === false) return null; mark.local = this.N.copy(this.M).invert().clone(); this.moving.push(mark); } this.fresh = this.fresh || []; this.fresh.push(mark); this.put(mark, .3); return mark;
  }
  put(m, k) { this.M.compose(m.at, m.q, this.S.setScalar(Math.max(1e-4, m.size * k))); if (m.local) { this.M.premultiply(m.local); if (m.on(this.N) === false) return this.wipe(m); this.M.premultiply(this.N); } m.set.setMatrixAt(m.i, this.M); m.set.instanceMatrix.needsUpdate = true; }
  wipe(m) { m.gone = true; m.set.setMatrixAt(m.i, NONE); m.set.instanceMatrix.needsUpdate = true; this.moving = this.moving.filter(q => q !== m); this.fresh = (this.fresh || []).filter(q => q !== m); }
  /** A splash spreads within a tenth of a second; those on somebody go where they go. */
  update(dt) { if (this.fresh?.length) { const L = this.fresh; for (const m of [...L]) { m.t += dt; if (!m.local) this.put(m, Math.min(1, .3 + m.t * 8)); } this.fresh = this.fresh.filter(m => m.t < .12); } for (const m of [...this.moving]) { m.life = (m.life || 0) + dt; this.put(m, Math.min(1, .3 + m.life * 8) * (m.shrink ?? 1)); } }
  clear() { for (const s of this.sets) { for (let i = 0; i < this.max; i++) s.setMatrixAt(i, NONE); s.instanceMatrix.needsUpdate = true; } this.moving = []; this.fresh = []; }
}
const NONE = new THREE.Matrix4().makeScale(0, 0, 0).setPosition(0, -999, 0);

/** The drops in the air: a head and a tail, stretched along the way they fall. */
export class Falling {
  constructor(scene, max = 24) { this.max = max; const g = new THREE.SphereGeometry(1, 9, 7), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0) { const k = 1 - y * .75; p.setXYZ(i, p.getX(i) * k, y * 2.6, p.getZ(i) * k); } } g.computeVertexNormals(); const m = new THREE.MeshStandardMaterial({ roughness: .3 }); m.name = 'falling'; this.mesh = new THREE.InstancedMesh(g, m, max); this.mesh.name = 'falling'; this.mesh.frustumCulled = false; this.mesh.count = 0; this.mesh.setColorAt(0, new THREE.Color(1, 1, 1)); scene.add(this.mesh); this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.A = new THREE.Vector3(); this.B = new THREE.Vector3(0, 1, 0); this.P = new THREE.Vector3(); this.S = new THREE.Vector3(); this.C = new THREE.Color(); }
  draw(L) { const n = this.mesh.count = Math.min(L.length, this.max); for (let i = 0; i < n; i++) { const d = L[i], v = Math.hypot(d.vx, d.vy, d.vz) || 1; this.Q.setFromUnitVectors(this.B, this.A.set(-d.vx / v, -d.vy / v, -d.vz / v)); const r = .026 * (d.size || 1); this.mesh.setMatrixAt(i, this.M.compose(this.P.set(d.x, d.y, d.z), this.Q, this.S.set(r, r * (1 + v * .06), r))); this.mesh.setColorAt(i, this.C.set(d.hex)); } if (n) { this.mesh.instanceMatrix.needsUpdate = true; this.mesh.instanceColor.needsUpdate = true; } }
}

/** The ring on the ground that shows a beginner where the drop would land. */
export class Ring {
  constructor(scene) { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6, uniforms: { hot: { value: 0 }, a: { value: 0 }, ...landUniforms }, vertexShader: LAND + 'varying vec2 q; void main() { q = position.xz; vec4 p = modelViewMatrix * vec4(position, 1.); p.xyz += viewMatrix[1].xyz * landAt((modelMatrix * vec4(position, 1.)).xz); gl_Position = projectionMatrix * p; }', fragmentShader: 'varying vec2 q; uniform float hot, a; void main() { float r = length(q), w = fwidth(r), k = smoothstep(.74 - w, .78, r) * (1. - smoothstep(.92, .96 + w, r)), s = (1. - smoothstep(.0, .75, r)) * .28, d = 1. - smoothstep(.1, .1 + w, r); gl_FragColor = vec4(mix(vec3(1.), vec3(1., .78, .12), hot) * max(k, d), a * max(max(k, d), s)); }' }); m.name = 'aim-ring'; this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), m); this.mesh.name = 'aim-ring'; this.mesh.renderOrder = 5; this.mesh.visible = false; this.mesh.frustumCulled = false; scene.add(this.mesh); }
  show(p, high, hot, dt) { const u = this.mesh.material.uniforms, on = !!p; u.a.value += ((on ? .85 : 0) - u.a.value) * Math.min(1, dt * 9); u.hot.value += ((hot ? 1 : 0) - u.hot.value) * Math.min(1, dt * 14); this.mesh.visible = u.a.value > .02; if (on) { this.mesh.position.set(p.x, p.y + .03, p.z); this.mesh.scale.setScalar(Math.max(.3, Math.min(1.6, .3 + high * .02)) * (hot ? 1.15 : 1)); } }
}
