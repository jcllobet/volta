// The night over the city for the end of the film: a clear sky, a true moon, stars, a star with rays, and sparks. All of it hangs on the shot's time alone.
// Colours here are light, not paint: they go through the same exposure and print as the town.
import * as THREE from 'three';
import { U, hash } from '../data.js';
import { track } from './track.js';
const RAD = Math.PI / 180, FAR = 9000;
/** A direction from a compass bearing and a height above the horizon, both in degrees. */
export const towards = (az, el) => new THREE.Vector3(Math.sin(az * RAD) * Math.cos(el * RAD), Math.sin(el * RAD), -Math.cos(az * RAD) * Math.cos(el * RAD));
const sky = (geometry, uniforms, vertexShader, fragmentShader, o = {}) => { const m = new THREE.Mesh(geometry, new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, fog: false, depthWrite: false, ...o })); m.frustumCulled = false; m.userData.film = 1; return m; };
const v = value => ({ value });
/** A square that stands far off in direction dir, `r` degrees from its middle to its side. It keeps its place in the sky wherever the camera goes. */
const FARAWAY = `uniform vec3 dir; uniform float r; varying vec2 q; void main() { q = position.xy * 2.; vec3 x = normalize(cross(dir, vec3(0., 1., 0.))), y = cross(x, dir); vec3 d = dir + (x * q.x + y * q.y) * tan(r); gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * d * ${FAR}., 1.); }`;
let moonMap = null;
const picture = url => new Promise((ok, no) => new THREE.TextureLoader().load(url, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; ok(t); }, undefined, () => no(new Error('no ' + url))));

/** o: { low, high, band: colours of the sky at the horizon, overhead and just above the roofs; moon: { az, el, r (degrees from middle to edge), k (strength), halo }, stars: how bright, seed } . Any strength may be [[t, value], ...]. */
export async function heaven(L, o = {}) {
  const G = new THREE.Group(), C = c => new THREE.Color(c), M = o.moon, ticks = [], print = L.film?.print;
  { const u = { low: v(C(o.low ?? 0x3d3350)), band: v(C(o.band ?? 0x27305f)), high: v(C(o.high ?? 0x081233)), k: v(1), moon: v(M ? towards(M.az, M.el) : new THREE.Vector3(0, -1, 0)), mk: v(M?.halo ?? 1) }, kT = track(o.k ?? 1); ticks.push(t => { u.k.value = kT(t); });
    const d = sky(new THREE.SphereGeometry(1, 64, 48), u, `varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position * ${FAR + 900}., 1.); }`, `varying vec3 d; uniform vec3 low, band, high, moon; uniform float k, mk;
      void main() { vec3 n = normalize(d); float y = max(n.y, 0.); vec3 c = mix(low, band, smoothstep(0., .16, y)); c = mix(c, high, smoothstep(.08, .75, y)); float g = max(dot(n, moon), 0.); c += vec3(.16, .2, .32) * mk * (pow(g, 60.) * .16 + pow(g, 700.) * .3); gl_FragColor = vec4(c * k, 1.); }`, { side: THREE.BackSide }); d.renderOrder = -60; G.add(d); }
  if (o.stars !== 0) { const n = 3400, at = new Float32Array(n * 3), b = new Float32Array(n * 3), s = o.seed ?? 3; for (let i = 0; i < n; i++) { const y = hash(i, s), a = hash(i, s + 1) * 6.2832, c = Math.sqrt(1 - y * y); at.set([Math.cos(a) * c, y, Math.sin(a) * c], i * 3); const m = Math.min(9, .16 * hash(i, s + 2) ** -.62); b.set([m, hash(i, s + 3), hash(i, s + 4)], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(at, 3)); g.setAttribute('b', new THREE.BufferAttribute(b, 3)); const u = { t: v(0), k: v(1), px: v(1), moon: v(M ? towards(M.az, M.el) : new THREE.Vector3(0, -1, 0)), mr: v(Math.cos((M?.r ?? 0) * 1.02 * RAD)) }, kT = track(o.stars ?? 1); ticks.push(t => { u.t.value = t; u.k.value = kT(t); u.px.value = (print?.H || 1080) / 2160; });
    const p = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, vertexShader: `attribute vec3 b; varying vec3 c; uniform float t, k, px, mr; uniform vec3 moon; void main() { float s = 2.1 + 1.15 * sqrt(b.x), tw = .78 + .22 * sin(t * (3. + 7. * b.y) + b.z * 40.); c = mix(vec3(1., .8, .62), vec3(.7, .82, 1.), b.z) * b.x * tw * k * smoothstep(.015, .2, position.y) * step(dot(position, moon), mr); gl_PointSize = s * px * 1.5; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position * ${FAR - 10}., 1.); }`, fragmentShader: 'varying vec3 c; void main() { float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(c * exp(-r * r * 4.5) * smoothstep(1., .8, r), 1.); }' })); p.frustumCulled = false; p.renderOrder = -58; p.userData.film = 1; G.add(p); }
  if (M) { moonMap ??= await picture('./data/film-moon.webp'); const dir = towards(M.az, M.el), kT = track(M.k ?? 1);
    const u = { dir: v(dir), r: v((M.r ?? 3) * RAD), map: v(moonMap), k: v(1) }; ticks.push(t => { u.k.value = kT(t); });
    const halo = sky(new THREE.PlaneGeometry(1, 1), { dir: u.dir, r: v((M.r ?? 3) * RAD * 4), k: u.k, h: v(M.halo ?? 1) }, FARAWAY, 'varying vec2 q; uniform float k, h; void main() { float d = length(q) * 4.; if (d > 4.) discard; float a = exp(-max(d - 1., 0.) * 2.1) * smoothstep(4., 2.2, d); gl_FragColor = vec4(vec3(.42, .53, .85) * a * .16 * k * h, 1.); }', { transparent: true, blending: THREE.AdditiveBlending }); halo.renderOrder = -57;
    const disc = sky(new THREE.PlaneGeometry(1, 1), u, FARAWAY, `varying vec2 q; uniform sampler2D map; uniform float k; void main() { vec2 p = q; float d = length(p), e = fwidth(d) * .75 + 1e-5, a = smoothstep(.985 + e, .985 - e, d); if (a <= 0.) discard; vec3 c = texture2D(map, p * .5 + .5).rgb; float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, .5) * vec3(1.03, 1., .94); c = c * .86 + .035; c *= 1. - .16 * pow(min(d, 1.), 7.); gl_FragColor = vec4(c * 1.35 * k, a); }`, { transparent: true }); disc.renderOrder = -56; G.add(halo, disc); }
  G.userData.tick = t => { for (const f of ticks) f(t); }; G.userData.tick(0); return G;
}

/** A star with long thin rays at a place in the town (the lit star of the Sagrada Familia). k: its strength, a number or [[t, value], ...]; size in metres. */
export function flare(L, at, o = {}) {
  const u = { c: v(new THREE.Vector3(...at)), s: v(o.size ?? 60), k: v(1), t: v(0), col: v(new THREE.Color(o.color ?? 0xdfeaff)) }, kT = track(o.k ?? 1);
  const m = sky(new THREE.PlaneGeometry(1, 1), u, 'uniform vec3 c; uniform float s; varying vec2 q; void main() { q = position.xy * 2.; vec4 m = viewMatrix * vec4(c, 1.); m.xyz += normalize(-m.xyz) * 14.; m.xy += q * s; gl_Position = projectionMatrix * m; }',
    'varying vec2 q; uniform float k, t; uniform vec3 col; float ray(vec2 p, float l, float w) { return exp(-abs(p.x) * l) * exp(-abs(p.y) * w); } void main() { float r = length(q); if (r > 1.) discard; vec2 e = vec2(q.x + q.y, q.x - q.y) * .7071; float tw = .9 + .1 * sin(t * 9.) * sin(t * 5.3 + 1.), a = exp(-r * 46.) * 14. + (ray(q, 7., 260.) + ray(q.yx, 5., 260.)) * 2.2 + (ray(e, 17., 330.) + ray(e.yx, 17., 330.)) * .9 + exp(-r * 9.) * .05; gl_FragColor = vec4(mix(col, vec3(1.), exp(-r * 40.)) * a * k * tw * smoothstep(1., .6, r), 1.); }', { transparent: true, blending: THREE.AdditiveBlending });
  m.renderOrder = 40; m.userData.tick = t => { u.k.value = kT(t); u.t.value = t; m.visible = u.k.value > 0; }; m.userData.tick(0); return m;
}

/** Sparks: each is born at its own second and place, flies off, slows down and falls. list: flat numbers, twelve for each: birth, life, size (m), seed, place x y z, speed x y z, weight (how hard it falls), heat */
export class Sparks {
  constructor(L, list, k = 1) {
    this.L = L; const n = list.length / 12, F = Float32Array.from(list), b = new THREE.InterleavedBuffer(F, 12), g = new THREE.BufferGeometry(); this.n = n; g.setAttribute('a', new THREE.InterleavedBufferAttribute(b, 4, 0)); g.setAttribute('position', new THREE.InterleavedBufferAttribute(b, 3, 4)); g.setAttribute('w', new THREE.InterleavedBufferAttribute(b, 3, 7)); g.setAttribute('h', new THREE.InterleavedBufferAttribute(b, 2, 10)); const u = this.u = { t: v(0), k: v(k), px: v(1000) };
    this.m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, vertexShader: `attribute vec4 a; attribute vec3 w; attribute vec2 h; varying vec3 c; uniform float t, k, px; void main() { float g = t - a.x, u = g / a.y; if (u < 0. || u > 1.) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 0.; c = vec3(0.); return; } float s = (1. - exp(-2.6 * g)) / 2.6; vec3 p = position + w * s; p.y -= h.x * (g - s) * 1.1; p.xz += .05 * vec2(sin(g * 5. + a.w * 50.), cos(g * 4.3 + a.w * 31.)) * min(g, 1.);
      vec4 m = viewMatrix * vec4(p, 1.); float z = a.z * px / max(-m.z, .1), tw = .35 + 1.3 * pow(.5 + .5 * sin(t * (9. + 16. * a.w) + a.w * 77.), 2.); c = mix(vec3(1., .86, .6), vec3(1., .46, .13), smoothstep(.15, 1., u)) * h.y * tw * k * (1. - u * u) * min(1., z * z / 5.); gl_PointSize = max(z, 2.2) * 1.7; gl_Position = projectionMatrix * m; }`, fragmentShader: 'varying vec3 c; void main() { float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(c * exp(-r * r * 5.) * smoothstep(1., .75, r), 1.); }' })); this.m.frustumCulled = false; this.m.renderOrder = 45; this.m.userData.film = 1;
  }
  set(t) { this.u.t.value = t; const P = this.L.film.print, c = this.L.camera; this.u.px.value = (P.H || 1080) / 2 / Math.tan(c.fov * RAD / 2); }
}
/** The trail behind the flying bike. path(t) gives { x, y, z }; from..to: seconds of the shot; rate: sparks a second; back: metres behind the point to be born. */
export function trail(L, { from = 0, to = 3, rate = 1500, size = .035, spread = .22, k = 1, life = 1.5, weight = 1.2 } = {}) {
  const F = L.film, O = new THREE.Group(), list = [], n = Math.round((to - from) * rate); for (let i = 0; i < n; i++) { const t = from + (i + hash(i, 1)) / rate, q = F.pose(t), g = (s, d = 1) => (hash(i, s) + hash(i, s + 1) + hash(i, s + 2) - 1.5) * d, p = q.out([g(3, spread), .3 + g(6, spread * 1.6), -.55 + g(9, spread)]), dir = q.out([0, 0, -1]); const vx = (dir[0] - q.x) * 1.5, vz = (dir[2] - q.z) * 1.5; list.push(t, life * (.35 + .9 * hash(i, 12)), size * (.4 + 1.1 * hash(i, 13) ** 2), hash(i, 14), ...p, vx + g(15, 1.5), g(18, 1.5) + .1, vz + g(21, 1.5), weight * (.5 + hash(i, 24)), 5 + 9 * hash(i, 25)); }
  const S = new Sparks(L, list, k); O.add(S.m); O.userData.tick = t => S.set(t); return O;
}
