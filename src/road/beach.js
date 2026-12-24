// The beaches. The map gives them as flat triangles (numbers 22 to 25 of a tile's row in ground.json); here they are cut finer towards the water and bent down into it.
// The sand is dry and trodden above, raked in places, dark and smooth where the waves run up.
import * as THREE from 'three';
import { Grid } from '../streets.js';
import { patch } from './shade.js';
import { WATER, SWASH, W } from './water.js';
const FALL = 22, TOP = .02; // metres from the water at which the beach is level; its height there

/** Edges that belong to one triangle only, as [x, z, x, z]. */
function rim(v, I) { const m = new Map(), key = i => Math.round(v[i * 2] * 50) + ',' + Math.round(v[i * 2 + 1] * 50); for (let i = 0; i < I.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const p = I[i + a], q = I[i + b], A = key(p), B = key(q); if (A === B) continue; const k = A < B ? A + '|' + B : B + '|' + A; m.set(k, m.has(k) ? null : [v[p * 2], v[p * 2 + 1], v[q * 2], v[q * 2 + 1]]); } return [...m.values()].filter(Boolean); }
const off = (x, z, s) => { const dx = s[2] - s[0], dz = s[3] - s[1], t = Math.max(0, Math.min(1, ((x - s[0]) * dx + (z - s[1]) * dz) / (dx * dx + dz * dz || 1e-9))); return Math.hypot(s[0] + dx * t - x, s[1] + dz * t - z); };

/** All sand of the map in world metres. ground.json keeps it tile by tile: numbers 22 to 25 of a tile's row are first point, points, first index, indices. */
function sandOf(gp) {
  const V = gp.get('v'), J = gp.get('i'), v = [], I = [], T = gp.head.tile; for (const t of gp.head.tiles) { const [vo, vn, io, ii] = t.slice(22, 26), n = v.length / 2; if (!ii) continue; for (let i = vo; i < vo + vn; i++) v.push((V[i * 2] - 2000) / 100 + t[0] * T, (V[i * 2 + 1] - 2000) / 100 + t[1] * T); for (let i = io; i < io + ii; i++) I.push(J[i] + n); } return { v, I };
}

/** The water's edge of a whole map: flat list x, z, x, z. Slow; tools/cells.mjs gives every cell its part. */
export function shoreOf(gp) {
  const { v, I } = sandOf(gp), shore = []; if (!I.length) return shore; const wet = new Grid(16), sea = rim(gp.get('river.v'), gp.get('river.i')); for (const s of sea) wet.add(s, s[0], s[1], s[2], s[3]);
  for (const s of rim(v, I)) { const n = Math.max(1, Math.ceil(Math.hypot(s[2] - s[0], s[3] - s[1]) / 8)); for (let i = 0; i < n; i++) { const c = [0, 1].flatMap(k => [s[0] + (s[2] - s[0]) * (i + k) / n, s[1] + (s[3] - s[1]) * (i + k) / n]), x = (c[0] + c[2]) / 2, z = (c[1] + c[3]) / 2; if (wet.near(x, z, 1.2).some(q => off(x, z, q) < 1.2)) shore.push(...c); } } return shore;
}
/** Builds the beaches of one cell, or returns null where it has none. The cell's shore reaches 70 m past its rim, so that neighbours bend their sand alike. */
export function beach(gp, T, group) {
  const { v, I } = sandOf(gp); if (!I.length) return null; const shore = gp.get('shore'), G = new Grid(16); for (let i = 0; i < shore.length; i += 4) { const c = shore.subarray(i, i + 4); G.add(c, c[0], c[1], c[2], c[3]); }
  const dist = (x, z) => { for (const r of [16, 64]) { let d = 1e9; for (const s of G.near(x, z, r)) d = Math.min(d, off(x, z, s)); if (d < r) return d; } return 64; };
  const height = d => { const t = Math.min(1, d / FALL); return WATER + .012 + (TOP - WATER - .012) * (1 - (1 - t) ** 2.2); };
  // finer and finer towards the water. Whether an edge is cut depends on that edge alone, so neighbours always agree
  const P = Array.from(v), D = []; for (let i = 0; i < P.length; i += 2) D.push(dist(P[i], P[i + 1])); const mids = new Map(), n0 = P.length / 2, own = new Map(), id = Array.from({ length: n0 }, (_, i) => { const k = Math.round(P[i * 2] * 50) + ',' + Math.round(P[i * 2 + 1] * 50); if (!own.has(k)) own.set(k, i); return own.get(k); });
  const cut = (a, b) => { const k = a < b ? a * 4194304 + b : b * 4194304 + a; if (mids.has(k)) return mids.get(k); const L = Math.hypot(P[a * 2] - P[b * 2], P[a * 2 + 1] - P[b * 2 + 1]), x = (P[a * 2] + P[b * 2]) / 2, z = (P[a * 2 + 1] + P[b * 2 + 1]) / 2, d = L > 2.4 ? dist(x, z) : 0; let m = -1; if (L > 2.4 && L > Math.max(2.4, Math.min(40, (Math.min(d, D[a], D[b]) - 4) * .55))) { m = P.length / 2; P.push(x, z); D.push(d); } mids.set(k, m); return m; };
  let todo = []; for (let i = 0; i < I.length; i += 3) { const t = [id[I[i]], id[I[i + 1]], id[I[i + 2]]]; if (t[0] !== t[1] && t[1] !== t[2] && t[0] !== t[2]) todo.push(t); } const done = [];
  while (todo.length) { const next = []; for (const [a, b, c] of todo) { const p = cut(a, b), q = cut(b, c), r = cut(c, a), n = (p >= 0) + (q >= 0) + (r >= 0); if (!n) done.push(a, b, c); else if (n === 3) next.push([a, p, r], [p, b, q], [r, q, c], [p, q, r]); else { const [A, B, C, x, y] = n === 1 ? (p >= 0 ? [a, b, c, p] : q >= 0 ? [b, c, a, q] : [c, a, b, r]) : p < 0 ? [a, b, c, q, r] : q < 0 ? [b, c, a, r, p] : [c, a, b, p, q]; if (n === 1) next.push([A, x, C], [x, B, C]); else next.push([A, B, x], [A, x, y], [y, x, C]); } } todo = next; if (P.length > 1.2e6) { for (const t of todo) done.push(...t); break; } }
  const n = P.length / 2, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), ad = new Float32Array(n); for (let i = 0; i < n; i++) { const x = P[i * 2], z = P[i * 2 + 1]; pos[i * 3] = x; pos[i * 3 + 1] = height(D[i]); pos[i * 3 + 2] = z; ad[i] = D[i]; const h = .5, near = D[i] < FALL + 1, sx = near ? (height(dist(x + h, z)) - height(dist(x - h, z))) / (2 * h) : 0, sz = near ? (height(dist(x, z + h)) - height(dist(x, z - h))) / (2 * h) : 0, l = Math.hypot(sx, 1, sz); nor[i * 3] = -sx / l; nor[i * 3 + 1] = 1 / l; nor[i * 3 + 2] = -sz / l; }
  for (let i = 0; i < done.length; i += 3) { const [a, b, c] = [done[i], done[i + 1], done[i + 2]], up = (P[b * 2 + 1] - P[a * 2 + 1]) * (P[c * 2] - P[a * 2]) - (P[b * 2] - P[a * 2]) * (P[c * 2 + 1] - P[a * 2 + 1]); if (up < 0) { done[i + 1] = c; done[i + 2] = b; } }
  // in blocks, so that a beach behind you costs nothing
  const mat = sandMat(T), blocks = new Map(), all = { position: [pos, 3], normal: [nor, 3], aD: [ad, 1] }; for (let i = 0; i < done.length; i += 3) { const k = Math.floor(P[done[i] * 2] / 256) + ',' + Math.floor(P[done[i] * 2 + 1] / 256); if (!blocks.has(k)) blocks.set(k, []); blocks.get(k).push(done[i], done[i + 1], done[i + 2]); }
  const at = Object.fromEntries(Object.entries(all).map(([k, [a, s]]) => [k, new THREE.BufferAttribute(a, s)])); for (const L of blocks.values()) { const g = new THREE.BufferGeometry(); for (const k in at) g.setAttribute(k, at[k]); g.setIndex(L); const b = new THREE.Box3(), p = new THREE.Vector3(); for (const i of L) b.expandByPoint(p.fromArray(pos, i * 3)); g.boundingBox = b; g.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; group.add(m); }
  return { shore, triangles: done.length / 3, height: (x, z) => height(dist(x, z)) };
}

/** aD: metres to the water's edge. */
const SAND = `
  vec2 w = vP.xz; float far = length(vP - cameraPosition), px = length(fwidth(w)), kd = 9.; vec4 n1 = texture2D(tN, w / 61.), n2 = texture2D(tN, w / 13.), n3 = texture2D(tN, w / 2.3), n4 = texture2D(tN, w / .61);
  float run = swash(w), damp = smoothstep(5.6, 3.4, vD + (n2.r - .5) * 2.2), film = smoothstep(run + .15, run - .5, vD), dry = 1. - damp, near = smoothstep(26., 6., far), e = .012; vec3 h3 = vec3(0.);
  if (near > .01) { h3 = vec3(tread(w), tread(w + vec2(e, 0.)), tread(w + vec2(0., e))); }
  float rake = smoothstep(.52, .60, texture2D(tN, w / 90. + .4).r) * smoothstep(12., 18., vD) * smoothstep(.06, .015, px), rs = cos(vD * 25.13 + n2.r * 5.) * rake; vec2 soft = (texture2D(tN, w / 3.1 + vec2(.01, 0.)).rg - texture2D(tN, w / 3.1).rg) * vec2(3.) + (n3.rg - .5) * .5;
  vec3 c = mix(vec3(.335, .265, .172), vec3(.440, .356, .238), smoothstep(.3, .7, n1.r * .5 + n2.r * .5)); float gr = texture2D(tN, w / .19).b; c *= .90 + .20 * mix(.5, gr, smoothstep(.006, .001, px)); c *= 1. + 9. * h3.x * near * dry; c *= .93 + .14 * n4.r; c = mix(c, vec3(.50, .47, .42), step(.993, hs(floor(w * 90.))) * smoothstep(.006, .002, px) * .7); // bits of shell
  c *= mix(vec3(1.), vec3(.50, .47, .45), damp); float weed = smoothstep(.62, .70, n2.g * .5 + n3.r * .5) * smoothstep(1.2, .2, abs(vD - 6.2 - (n2.r - .5) * 3.)); c = mix(c, vec3(.060, .050, .030), weed * .6);
  float rim = smoothstep(.30, .0, abs(vD - run + (n3.r - .5) * .5)) * smoothstep(.35, .6, n3.g * .5 + n4.r * .5), lace = film * smoothstep(.55, .66, texture2D(tN, w / 1.3 + uTime * .01).r * .6 + n4.g * .4) * .6; c = mix(c, vec3(.70, .72, .70), max(rim * .85, lace)); c = mix(c, c * vec3(.80, .92, .92), film * .6);
  diffuseColor.rgb = c; gRough = mix(mix(.96, .50, damp), .20, film * (1. - rim)); vec2 t = -(h3.yz - h3.x) / e * near * mix(1., .25, damp) + soft * .16 * dry + vec2(rs) * .12 * dry; vec3 nw = normalize((vec4(normalize(vNormal), 0.) * viewMatrix).xyz); gN = normalize(nw + vec3(t.x, 0., t.y) * (1. - film)); gGloss = 0.;
  if (uWet > .01) { diffuseColor.rgb *= mix(1., .58, uWet * dry); gRough = mix(gRough, .55, uWet * dry); }`;
export function sandMat(T) {
  return patch(new THREE.MeshStandardMaterial(), 'sand', { vary: 'varying float vD;', vhead: 'attribute float aD;', vert: 'vD = aD;', uniforms: W, colour: SAND, head: `${SWASH}
  // footprints: in every cell of 34 cm perhaps a heel and a ball of a foot, pressed in with a small lip round them; trodden over and over they become the soft hollows of dry sand
  float tread(vec2 w) { float h = (texture2D(tN, w / 1.7).r - .5) * .050 + (texture2D(tN, w / .53).g - .5) * .020; for (int k = 0; k < 2; k++) { vec2 g = w / .34 + float(k) * vec2(.5, .37), c0 = floor(g); for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) { vec2 c = c0 + vec2(x, y) - step(fract(g), vec2(.5)) * 1., s = c + float(k) * 71.; float r = hs(s); if (r > .8) continue; float an = floor(hs(s + 9.) * 5.) * 1.2566 + hs(floor(s / 6.)) * 6.28; vec2 d = (g - c - .3 - .4 * vec2(hs(s + 3.), hs(s + 5.))) * .34; d = vec2(dot(d, vec2(cos(an), sin(an))), dot(d, vec2(-sin(an), cos(an)))); float q1 = length((d - vec2(.045, .006)) / vec2(.082, .050)), q2 = length((d + vec2(.062, 0.)) / vec2(.056, .040)), q = -log(exp(-q1 * 5.) + exp(-q2 * 5.)) / 5. + (texture2D(tN, w / .37).r - .5) * .9; h += (-.013 * smoothstep(1.15, .25, q) + .004 * smoothstep(2., 1.3, q) * smoothstep(.9, 1.3, q)) * (1. - .8 * r); } } return h; }` });
}
