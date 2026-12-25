// Puts the shapes of one room together, in the frame of its station: metres, y up, -z north before the station is turned. Everything ends up in one mesh.
import * as THREE from 'three';
import { surface } from './surface.js';
const A = new THREE.Vector3(), B = new THREE.Vector3(), N = new THREE.Vector3(), T = new THREE.Vector3(), W = new THREE.Vector3();

export class Shape {
  constructor() { this.p = []; this.n = []; this.u = []; this.f = []; this.k = []; this.t = []; this.i = []; this.tint = [1, 1, 1]; this.m = null; }
  /** Everything put in while fn runs is moved to x, y, z and turned by yaw (like a compass). */
  at(x, y, z, yaw, fn) { const was = this.m, m = new THREE.Matrix4().makeRotationY(-yaw).setPosition(x, y, z); this.m = was ? was.clone().multiply(m) : m; fn(this); this.m = was; return this; }
  dye(c, fn) { const was = this.tint; this.tint = Array.isArray(c) ? c : [c, c, c]; fn(this); this.tint = was; return this; }
  point(P, n, u, v, f, k) { if (this.m) { A.set(...P).applyMatrix4(this.m); W.set(...n).transformDirection(this.m); this.p.push(A.x, A.y, A.z); this.n.push(W.x, W.y, W.z); } else { this.p.push(...P); this.n.push(...n); } this.u.push(u, v); this.f.push(f); this.k.push(k); this.t.push(...this.tint); return this.f.length - 1; }
  /** Four corners, counter-clockwise from outside. o: k (openness, one number or four), uv: [[u, v] x 4]. */
  quad(a, b, c, d, f, o = {}) {
    A.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); B.set(d[0] - a[0], d[1] - a[1], d[2] - a[2]); N.crossVectors(A, B); if (N.lengthSq() < 1e-12) { A.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]); N.crossVectors(A, B); } N.normalize(); const n = [N.x, N.y, N.z];
    let U; if (o.uv) U = o.uv; else if (Math.abs(N.y) > .9) U = [a, b, c, d].map(p => [p[0], p[2]]); else { T.set(0, 1, 0).cross(N).normalize(); W.crossVectors(N, T); const t = [T.x, T.y, T.z], w = [W.x, W.y, W.z]; U = [a, b, c, d].map(p => [p[0] * t[0] + p[1] * t[1] + p[2] * t[2], p[0] * w[0] + p[1] * w[1] + p[2] * w[2]]); }
    const k = o.k ?? 1, q = [a, b, c, d].map((p, i) => this.point(p, n, U[i][0], U[i][1], f, Array.isArray(k) ? k[i] : k)); this.i.push(q[0], q[1], q[2], q[0], q[2], q[3]); return this;
  }
  /** A box; skip: letters of the sides that nobody sees (x X y Y z Z, small for the low side). */
  box(x0, y0, z0, x1, y1, z1, f, skip = '', o) {
    const s = c => !skip.includes(c); if (s('X')) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], f, o); if (s('x')) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], f, o); if (s('Y')) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], f, o); if (s('y')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], f, o); if (s('Z')) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], f, o); if (s('z')) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], f, o); return this;
  }
  /** Floor and ceiling and upright walls, each seen from inside. */
  floor(x0, z0, x1, z1, y, f, o) { return this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], f, o); }
  ceil(x0, z0, x1, z1, y, f, o) { return this.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], f, o); }
  /** An upright wall from a to b ([x, z]); its face looks to the right hand of whoever walks from a to b. */
  wall(a, b, y0, y1, f, o) { return this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], f, o); }
  /** A round bar from a to b. */
  rod(a, b, r, f, n = 8, r2 = r, caps = false) {
    A.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = A.length(); A.normalize(); T.set(0, 1, 0); if (Math.abs(A.y) > .9) T.set(1, 0, 0); const X = new THREE.Vector3().crossVectors(T, A).normalize(), Y = new THREE.Vector3().crossVectors(A, X), z = [], e = [];
    for (let i = 0; i <= n; i++) { const g = i / n * Math.PI * 2, c = Math.cos(g), s = Math.sin(g), m = [X.x * c + Y.x * s, X.y * c + Y.y * s, X.z * c + Y.z * s]; z.push(this.point([a[0] + m[0] * r, a[1] + m[1] * r, a[2] + m[2] * r], m, 0, g * r, f, 1)); e.push(this.point([b[0] + m[0] * r2, b[1] + m[1] * r2, b[2] + m[2] * r2], m, L, g * r, f, 1)); }
    for (let i = 0; i < n; i++) this.i.push(z[i], z[i + 1], e[i + 1], z[i], e[i + 1], e[i]); if (caps) for (const [c, s, q] of [[a, -1, r], [b, 1, r2]]) { const d = [A.x * s, A.y * s, A.z * s]; const o = []; for (let i = 0; i <= n; i++) { const g = i / n * Math.PI * 2 * s; o.push(this.point([c[0] + (X.x * Math.cos(g) + Y.x * Math.sin(g)) * q, c[1] + (X.y * Math.cos(g) + Y.y * Math.sin(g)) * q, c[2] + (X.z * Math.cos(g) + Y.z * Math.sin(g)) * q], d, 0, g * q, f, 1)); } for (let i = 1; i < n; i++) this.i.push(o[0], o[i], o[i + 1]); } return this;
  }
  /** A line of points as a bar with round corners. */
  pipe(P, r, f, n = 8) { for (let i = 1; i < P.length; i++) this.rod(P[i - 1], P[i], r, f, n, r, i === 1 || i === P.length - 1); return this; }
  /** A profile [[along the first axis, y], ...] drawn from z0 to z1 (or along x with axis 'x'); seen from the left of its line. */
  sweep(prof, z0, z1, f, o = {}) { const at = o.axis === 'x' ? (u, y, z) => [z, y, u] : (u, y, z) => [u, y, z]; let s = 0; for (let i = 1; i < prof.length; i++) { const [a, ya] = prof[i - 1], [b, yb] = prof[i], l = Math.hypot(b - a, yb - ya), F = Array.isArray(f) ? f[i - 1] : f, uv = [[z0, s], [z1, s], [z1, s + l], [z0, s + l]], q = [at(a, ya, z0), at(a, ya, z1), at(b, yb, z1), at(b, yb, z0)]; if (o.flip) this.quad(q[1], q[0], q[3], q[2], F, { uv: [uv[1], uv[0], uv[3], uv[2]], k: o.k }); else this.quad(...q, F, { uv, k: o.k }); s += l; } return this; }
  get size() { return this.f.length; }
  geometry() {
    const g = new THREE.BufferGeometry(), F = (k, a, n) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n)); F('position', this.p, 3); F('normal', this.n, 3); F('uv', this.u, 2); g.setAttribute('f', new THREE.BufferAttribute(new Uint8Array(this.f), 1)); g.setAttribute('k', new THREE.BufferAttribute(new Uint8Array(this.k.map(q => Math.max(0, Math.min(255, Math.round(q * 255))))), 1, true)); F('tint', this.t, 3);
    g.setIndex(new THREE.BufferAttribute(this.f.length > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); return g;
  }
  /** The finished mesh with the light of its room (surface.js). */
  mesh(finishes, light) { const m = new THREE.Mesh(this.geometry(), surface(finishes, light)); m.userData.land = null; return m; }
}
