// The lie of the land. The game itself is flat (road y = 0, pavement .12 everywhere); this file adds the height of the ground when things are drawn. Read docs/LAND.md first.
// Import it before anything that builds a shader: src/light/chunks.js does.
import * as THREE from 'three';
import { unpack, heightOf } from './land-grid.js';

/** ?flat in the address: the town as flat as a table, to compare. */
export const FLAT = typeof location !== 'undefined' && /[?&]flat\b/.test(location.search);
const TILT = 200, none = () => ({ x0: -16, z0: -16, step: 16, nx: 3, nz: 3, h: new Float32Array(9) });
let G = none();

const picture = (nx, nz, a) => { const t = new THREE.DataTexture(a, nx, nz, THREE.RGIntegerFormat, THREE.UnsignedShortType); t.internalFormat = 'RG16UI'; t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.unpackAlignment = 4; t.needsUpdate = true; return t; };
/** For a ShaderMaterial of one's own that uses LAND: put these among its uniforms. Everything built into three.js has them already. */
export const landUniforms = { lLand: { value: picture(3, 3, new Uint16Array(18).map((_, i) => i & 1 ? 0x8080 : 1280)) }, lLandG: { value: new THREE.Vector4(-16, -16, 1 / 16, 0) } };

/** Reads public/data/land.json. Until then, and with ?flat, the land is flat at nought. */
export async function loadLand(url = './data/land.json') {
  if (FLAT) return; const r = await fetch(url); if (!r.ok) throw new Error('land ' + r.status); set(await unpack(await r.json()));
}
export function set(g) {
  G = g; const { nx, nz, h, step: STEP } = g, a = new Uint16Array(nx * nz * 2), at = (i, j) => h[Math.min(nz - 1, Math.max(0, j)) * nx + Math.min(nx - 1, Math.max(0, i))], byte = v => Math.min(255, Math.max(0, Math.round(v * TILT) + 128));
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = (j * nx + i) * 2; a[k] = Math.round((h[j * nx + i] + 20) * 64); a[k + 1] = byte((at(i + 1, j) - at(i - 1, j)) / (2 * STEP)) << 8 | byte((at(i, j + 1) - at(i, j - 1)) / (2 * STEP)); }
  landUniforms.lLand.value.dispose(); landUniforms.lLand.value = picture(nx, nz, a); landUniforms.lLandG.value.set(g.x0, g.z0, 1 / STEP, 0);
}
/** Height of the ground in metres at world x, z. */
export const H = (x, z) => heightOf(G, x, z);
/** How steeply the ground rises along a unit direction, measured over `reach` metres to either side: .1 is ten in a hundred. */
export const rise = (x, z, dx, dz, reach = 3) => (H(x + dx * reach, z + dz * reach) - H(x - dx * reach, z - dz * reach)) / (2 * reach);
/** Lowest and highest ground within r metres. */
export function span(x, z, r) {
  let lo = H(x, z), hi = lo; const { nx, nz, h, step: STEP } = G, s = Math.max(1, Math.floor(r / STEP / 10)), i0 = Math.max(0, Math.floor((x - r - G.x0) / STEP)), i1 = Math.min(nx - 1, Math.ceil((x + r - G.x0) / STEP)), j0 = Math.max(0, Math.floor((z - r - G.z0) / STEP)), j1 = Math.min(nz - 1, Math.ceil((z + r - G.z0) / STEP));
  for (let j = j0; j <= j1; j += s) for (let i = i0; i <= i1; i += s) { const v = h[j * nx + i]; if (v < lo) lo = v; if (v > hi) hi = v; } return [lo, hi];
}
/** Where a ray from o along d meets the ground: [x, z], or null. */
export function strike(o, d) {
  if (d.y >= 0) return null; let a = 0, b = (o.y + 1) / -d.y; for (let t = 0, s = Math.max(2, b / 400); t < b; t += s) { if (o.y + d.y * t < H(o.x + d.x * t, o.z + d.z * t)) { b = t; break; } a = t; }
  for (let i = 0; i < 20; i++) { const t = (a + b) / 2; if (o.y + d.y * t < H(o.x + d.x * t, o.z + d.z * t)) b = t; else a = t; } return [o.x + d.x * b, o.z + d.z * b];
}

// ---------- in the shaders
/** landAt(xz): the height; landSlope(xz): how it rises to the east and to the south, without the edges of the triangles, for light. */
export const LAND = /* glsl */`
#ifndef LAND_PARS
#define LAND_PARS
uniform highp usampler2D lLand; uniform highp vec4 lLandG;
float landAt(highp vec2 p) { highp vec2 q = clamp((p - lLandG.xy) * lLandG.z, vec2(0.), vec2(textureSize(lLand, 0)) - 1.001); ivec2 c = ivec2(q); highp vec2 f = q - vec2(c); highp float a = float(texelFetch(lLand, c, 0).r), m = float(texelFetch(lLand, c + (f.x > f.y ? ivec2(1, 0) : ivec2(0, 1)), 0).r), e = float(texelFetch(lLand, c + 1, 0).r); return (a + (m - a) * max(f.x, f.y) + (e - m) * min(f.x, f.y)) / 64. - 20.; }
vec2 landTilt(ivec2 c) { uint v = texelFetch(lLand, c, 0).g; return (vec2(float(v >> 8u), float(v & 255u)) - 128.) / ${TILT}.; }
vec2 landSlope(highp vec2 p) { highp vec2 q = clamp((p - lLandG.xy) * lLandG.z, vec2(0.), vec2(textureSize(lLand, 0)) - 1.001); ivec2 c = ivec2(q); vec2 f = q - vec2(c); return mix(mix(landTilt(c), landTilt(c + ivec2(1, 0)), f.x), mix(landTilt(c + ivec2(0, 1)), landTilt(c + 1), f.x), f.y); }
#endif
`;
// Which height a vertex takes is a matter of its material:
//   nothing said    the ground at the origin of the object or of its copy: things stand upright and whole
//   LAND_EACH       the ground at the vertex itself: whatever lies on the ground
//   LAND_OWN        what the shader says in `landOwn` (a float), worked out before <project_vertex>
//   LAND_BASE       its matrix is lifted already (on the processor); for heavy things that never move, because it asks the graphics card for nothing
//   LAND_NONE       no height: sky, sea, things that know their true height
const C = THREE.ShaderChunk, swap = (k, a, b) => { if (!C[k].includes(a)) throw new Error('land: three.js changed ' + k); C[k] = C[k].replace(a, b); };
C.common += LAND + 'varying highp float vLand;\n#define landEye (cameraPosition - vec3(0., vLand, 0.))\n'; // vLand: how far this point was lifted. True height less vLand is the height above the street, by which all the rules of light and dirt go
swap('project_vertex', 'mvPosition = modelViewMatrix * mvPosition;', /* glsl */`
#if defined(LAND_NONE)
  vLand = 0.;
#elif defined(LAND_BASE)
  vLand = modelMatrix[3].y;
#elif defined(LAND_EACH)
  vLand = landAt((modelMatrix * mvPosition).xz);
#elif defined(LAND_OWN)
  vLand = landOwn;
#else
  { vec4 lO = vec4(0., 0., 0., 1.);
  #ifdef USE_BATCHING
    lO = batchingMatrix * lO;
  #endif
  #ifdef USE_INSTANCING
    lO = instanceMatrix * lO;
  #endif
    vLand = landAt((modelMatrix * lO).xz); }
#endif
mvPosition = modelViewMatrix * mvPosition;
#ifndef LAND_BASE
mvPosition.xyz += viewMatrix[1].xyz * vLand;
#endif`); // the model and the eye are multiplied on the processor, in double precision, so that hands near the eye do not tremble
swap('worldpos_vertex', 'worldPosition = modelMatrix * worldPosition;', 'worldPosition = modelMatrix * worldPosition;\n#ifndef LAND_BASE\nworldPosition.y += vLand;\n#endif\n');
C.defaultnormal_vertex += /* glsl */`
#ifdef LAND_EACH
{ vec4 lP = vec4(position, 1.);
  #ifdef USE_INSTANCING
    lP = instanceMatrix * lP;
  #endif
  vec2 lT = landSlope((modelMatrix * lP).xz); transformedNormal -= (viewMatrix * vec4(lT.x, 0., lT.y, 0.)).xyz * dot(transformedNormal, viewMatrix[1].xyz); }
#endif
`;
{ const clone = THREE.UniformsUtils.clone; THREE.UniformsUtils.clone = s => Object.assign(clone(s), landUniforms); } // uniforms are copied when a material is first compiled: every copy gets the same shared objects

const say = (m, k) => { const d = m.defines ??= {}; for (const q of ['LAND_EACH', 'LAND_OWN', 'LAND_BASE', 'LAND_NONE']) delete d[q]; if (k) d[k] = ''; m.landKind = { LAND_EACH: 1, LAND_OWN: 2, LAND_BASE: 3, LAND_NONE: 3 }[k] || 0; m.needsUpdate = true; return m; };
/** This material lies on the ground: every vertex takes the height under it. Cut its triangles with cut() first if they are larger than a metre or two. */
export const lies = m => say(m, 'LAND_EACH');
/** This material's shader sets `landOwn` itself. */
export const owns = m => say(m, 'LAND_OWN');
/** Its mesh stands on H(x, z) by its own matrix. Give the mesh baseDepth() as customDepthMaterial if it throws a shadow. */
export const based = m => say(m, 'LAND_BASE');
let dark; export const baseDepth = () => dark ??= based(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }));
/** This material knows true heights already. */
export const aloof = m => say(m, 'LAND_NONE');
const kind = m => (Array.isArray(m) ? m[0] : m)?.landKind || 0; // 0 at its origin, 1 lies, 2 owns, 3 knows its height
/** Its shadow must follow the ground too: the depth material for a mesh whose own material lies on it. */
let depth; export const lyingDepth = () => depth ??= lies(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }));

// ---------- what the processor must know: which things are in the picture
{ const F = THREE.Frustum.prototype, S = new THREE.Sphere();
  F.intersectsObject = function (o) {
    let b = o.boundingSphere; if (b === null) { o.computeBoundingSphere(); b = o.boundingSphere; } if (b === undefined) { const g = o.geometry; if (g.boundingSphere === null) g.computeBoundingSphere(); b = g.boundingSphere; }
    S.copy(b).applyMatrix4(o.matrixWorld); const k = kind(o.material), e = o.matrixWorld.elements; if (k === 3 || FLAT) return this.intersectsSphere(S);
    if (!k && !o.isInstancedMesh && !o.isBatchedMesh) { S.center.y += H(e[12], e[14]); return this.intersectsSphere(S); }
    const c = S.center, q = o.userData.land; if (q && q[0] === c.x && q[1] === c.z && q[2] === S.radius && q[5] === G) { c.y += q[3]; S.radius += q[4]; return this.intersectsSphere(S); }
    if (!(S.radius < 1e5)) return true; const [lo, hi] = span(c.x, c.z, S.radius); o.userData.land = [c.x, c.z, S.radius, (lo + hi) / 2, (hi - lo) / 2, G]; c.y += (lo + hi) / 2; S.radius += (hi - lo) / 2; return this.intersectsSphere(S);
  };
  const B = THREE.BatchedMesh.prototype, get = B.getMatrixAt, before = B.onBeforeRender; let drawing = false; // three.js asks each copy for its place when it sorts and culls them
  B.getMatrixAt = function (i, m) { get.call(this, i, m); if (drawing) { const e = m.elements; e[13] += H(e[12], e[14]); } return m; };
  B.onBeforeRender = function (...a) { drawing = !FLAT && !kind(this.material); try { return before.apply(this, a); } finally { drawing = false; } }; }

/** Something in several pieces that turn on their own (a bike, a landmark with a wheel) stands on one height, that of its root, and its lamps rise with it. Without this each piece would take the ground under its own middle. */
export function whole(root) {
  if (FLAT || root.userData.whole) return root; root.userData.whole = true;
  root.updateMatrixWorld = function () { THREE.Object3D.prototype.updateMatrixWorld.call(this, true); const e = this.matrixWorld.elements, h = H(e[12], e[14]); if (kind(this.material) !== 3) this.traverse(o => { const m = o.matrixWorld.elements; if (o.isLight) { m[13] += h; const t = o.target; if (t?.parent) lifted(t, h); } else if (o !== this && (o.isMesh || o.isPoints || o.isLine || o.isSprite)) { const d = h - H(m[12], m[14]); m[13] += d; } }); };
  return root;
}
const lifted = (t, h) => { t.updateWorldMatrix(true, false); t.matrixWorld.elements[13] += h; };
/** How something on wheels stands at x, z, heading for the compass bearing yaw: its axles `reach` metres before and behind, its wheels `half` metres to either side (0: it leans by itself). Moves a matrix of the flat town to the true place; take the ground under the result off again with sink(). */
export function stance(x, z, yaw, reach, half, out = new THREE.Matrix4()) {
  const fx = Math.sin(yaw), fz = -Math.cos(yaw), a = H(x + fx * reach, z + fz * reach), b = H(x - fx * reach, z - fz * reach), f = (a - b) / (2 * reach), r = half ? rise(x, z, -fz, fx, half) : 0;
  let nx = -(f * fx - r * fz), ny = 1, nz = -(f * fz + r * fx); const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l; const k = 1 / (1 + ny), m00 = 1 - nx * nx * k, m02 = -nx * nz * k, m22 = 1 - nz * nz * k; // the shortest turn that brings the upright onto the slope
  return out.set(m00, nx, m02, x - m00 * x - m02 * z, -nx, ny, -nz, (a + b) / 2 + nx * x + nz * z, m02, nz, m22, z - m02 * x - m22 * z, 0, 0, 0, 1);
}
/** Takes the height that the shader will add off a matrix (sixteen numbers) that is in its true place. */
export const sink = e => { e[13] -= H(e[12], e[14]); return e; };

// ---------- the eye
const soft = (v, a, b) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** The height the eye is lifted by. The game keeps its camera over the flat town; only while something is drawn does it go up. From the saddle it is the height of the bike, on foot that of the ground below, from the air that of the country round about. */
export function under(cam) {
  if (FLAT) return 0; const { x, y, z } = cam.position, r = cam.userData.rider; let h = H(x, z); const up = soft(y, 25, 140); if (up > 0) { let s = 0; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) s += H(x + i * 150, z + j * 150); h += (s / 25 - h) * up; }
  if (r) h += (r.h - h) * (1 - soft(Math.hypot(x - r.x, y - 1.6, z - r.z), 7, 30)); return h;
}
/** Lifts the camera; returns what to give to lower() afterwards. */
export function lift(cam) { if (!FLAT) refine(cam.position.x, cam.position.z, cam.position.y > 60); const h = under(cam); cam.position.y += h; cam.updateMatrixWorld(); return h; }
export function lower(cam, h) { cam.position.y -= h; cam.updateMatrixWorld(); }

// ---------- cutting
const BEND = .012; // metres a straight edge may lie off the ground
/** Splits triangles where the ground bends, always on the lines of its grid, so that what is laid on the ground lies on it (within `tol`, and three times that in the middle of a large piece). Where the ground is even nothing is cut. Whether and where an edge is cut depends on that edge alone, so neighbours always agree.
 *  P: x, y, z of every corner; I: three corners to a triangle; more: { name: [array, size] } of what else belongs to a corner. ox, oz: where the mesh stands. tol: how far off the ground an edge may lie. rim: the size of a square tile whose outline is always cut finely, so that a coarse tile meets a fine one without a gap. -> { P, I, more } */
export function cut(P, I, more = {}, ox = 0, oz = 0, tol = BEND, rim = 0) {
  if (FLAT) return { P, I, more }; const STEP = G.step, n0 = P.length / 3, names = Object.keys(more), A = [[P, 3], ...names.map(k => more[k])], out = A.map(([a, s]) => { const b = new Float32Array(Math.max(64, n0 * 1.5 | 0) * s); b.set(a); return b; }), ix = [], seen = new Map(), slack = new Map(), name = (a, b) => a < b ? a * 67108864 + b : b * 67108864 + a; let n = n0, p = out[0], room = p.length / 3 | 0;
  const put = (x, z, w) => { if (n >= room) { room *= 2; for (let j = 0; j < out.length; j++) { const o = out[j]; out[j] = new Float32Array(room * A[j][1]); out[j].set(o); } p = out[0]; } for (let j = 0; j < out.length; j++) { const o = out[j], s = A[j][1]; for (let c = 0; c < s; c++) { let v = 0; for (const [i, k] of w) v += o[i * s + c] * k; o[n * s + c] = v; } } p[n * 3] = x; p[n * 3 + 2] = z; return n++; };
  const mid = (a, b) => { // the place on this edge where the ground lies farthest off it, as a new corner; -1 where it is straight enough
    const key = name(a, b), old = seen.get(key); if (old !== undefined) return old; let xa = p[a * 3], za = p[a * 3 + 2], xb = p[b * 3], zb = p[b * 3 + 2]; if (xb < xa || xb === xa && zb < za) { [a, b, xa, za, xb, zb] = [b, a, xb, zb, xa, za]; } // from the western end, whichever way the triangle runs
    const X = xa + ox, Z = za + oz, dx = xb - xa, dz = zb - za, h0 = H(X, Z), dh = H(xb + ox, zb + oz) - h0; const edge = rim && (Math.abs(dx) < .01 && (xa < .02 || xa > rim - .02) || Math.abs(dz) < .01 && (za < .02 || za > rim - .02)); let best = slack.get(key) ?? (edge ? BEND / 3 : tol), at = -1; for (let f = 0; f < 3; f++) { const u = (f === 0 ? X : f === 1 ? Z : X - Z) / STEP, d = (f === 0 ? dx : f === 1 ? dz : dx - dz) / STEP; if (Math.abs(d) < 1e-6) continue; const lo = Math.min(u, u + d), hi = Math.max(u, u + d); for (let k = Math.ceil(lo); k <= hi; k++) { const t = (k - u) / d; if (t < 1e-3 || t > .999) continue; const e = Math.abs(H(X + dx * t, Z + dz * t) - h0 - dh * t); if (e > best) { best = e; at = t; } } }
    const m = at < 0 ? -1 : put(xa + dx * at, za + dz * at, [[a, 1 - at], [b, at]]); seen.set(key, m); return m; };
  if (rim) { const once = new Set(); for (let i = 0; i < I.length; i++) { const k = name(I[i], I[i % 3 === 2 ? i - 2 : i + 1]); if (!once.delete(k)) once.add(k); } for (const k of once) slack.set(k, BEND / 3); } // outlines finer still: beyond them lies another layer with corners of its own
  const todo = []; for (let t = 0; t < I.length; t += 3) { todo.push(I[t], I[t + 1], I[t + 2]); while (todo.length) {
    const c = todo.pop(), b = todo.pop(), a = todo.pop(); let l = -1, cut = null; for (const [q, r, s] of [[a, b, c], [b, c, a], [c, a, b]]) { const m = mid(q, r); if (m < 0) continue; const e = (p[q * 3] - p[r * 3]) ** 2 + (p[q * 3 + 2] - p[r * 3 + 2]) ** 2; if (e > l) { l = e; cut = [q, m, s, m, r, s]; } } // the longest side first: the new edge is shorter than it. But a splinter beside an edge that is only just straight enough would be cut for ever; so inside splinters each new edge is allowed a little more than the ones around it. What an edge is allowed is settled when it is made, for the triangles on both its sides: no slits
    if (cut) {
      const [q, m, s, , r] = cut, give = slack.get(name(q, r)); if (give) { slack.set(name(q, m), give); slack.set(name(m, r), give); } const thin = Math.abs((p[b * 3] - p[a * 3]) * (p[c * 3 + 2] - p[a * 3 + 2]) - (p[c * 3] - p[a * 3]) * (p[b * 3 + 2] - p[a * 3 + 2])) < .6 * Math.sqrt(l);
      if (thin) slack.set(name(m, s), 1.5 * Math.max(tol, give || 0, slack.get(name(r, s)) || 0, slack.get(name(s, q)) || 0)); todo.push(...cut); }
    else { const xa = p[a * 3], xb = p[b * 3], xc = p[c * 3], za = p[a * 3 + 2], zb = p[b * 3 + 2], zc = p[c * 3 + 2], area = Math.abs((xb - xa) * (zc - za) - (xc - xa) * (zb - za)); if (area > 300) { const x = (xa + xb + xc) / 3, z = (za + zb + zc) / 3; if (Math.abs(H(x + ox, z + oz) - (H(xa + ox, za + oz) + H(xb + ox, zb + oz) + H(xc + ox, zc + oz)) / 3) > tol * 3) { const m = put(x, z, [[a, 1 / 3], [b, 1 / 3], [c, 1 / 3]]); todo.push(a, b, m, b, c, m, c, a, m); continue; } } ix.push(a, b, c); } } }
  return { P: p.slice(0, n * 3), I: ix, more: Object.fromEntries(names.map((k, j) => [k, [out[j + 1].slice(0, n * A[j + 1][1]), A[j + 1][1]]])) };
}
/** Makes the triangles of a level piece of ground compact, by turning the diagonal of any two that would be better the other way (Lawson). The map comes in splinters up to a tile long, and a splinter crosses a hundred bends of the ground. Only corners of the same height take part. Gives a new list of corners; the outline stays. */
export function compact(P, I) {
  const n = P.length / 3, spot = new Map(), one = Int32Array.from({ length: n }, (_, i) => { const k = P[i * 3] + ',' + P[i * 3 + 1] + ',' + P[i * 3 + 2]; if (!spot.has(k)) spot.set(k, i); return spot.get(k); }), T = Int32Array.from(I, i => one[i]), E = new Map(), key = (a, b) => a < b ? a * n + b : b * n + a, todo = []; for (let i = 0; i < T.length; i++) { const t = i / 3 | 0, k = key(T[i], T[i % 3 === 2 ? i - 2 : i + 1]), e = E.get(k); if (!e) E.set(k, [t, -1]); else if (e[1] < 0) { e[1] = t; todo.push(k); } else { e[0] = e[1] = -1; } }
  const X = i => P[i * 3], Z = i => P[i * 3 + 2], turn = (a, b, c) => (X(b) - X(a)) * (Z(c) - Z(a)) - (X(c) - X(a)) * (Z(b) - Z(a)), other = (t, a, b) => { for (let i = 0; i < 3; i++) { const v = T[t * 3 + i]; if (v !== a && v !== b) return v; } return -1; }; let left = T.length * 6;
  while (todo.length && left-- > 0) { const k = todo.pop(), e = E.get(k); if (!e || e[0] < 0 || e[1] < 0) continue; let a = k / n | 0, b = k - a * n; const [t, u] = e, c = other(t, a, b), d = other(u, a, b); if (c < 0 || d < 0 || c === d || P[a * 3 + 1] !== P[b * 3 + 1] || P[c * 3 + 1] !== P[a * 3 + 1] || P[d * 3 + 1] !== P[a * 3 + 1]) continue;
    for (let i = 0; i < 3; i++) if (T[t * 3 + i] === b && T[t * 3 + (i + 1) % 3] === a) { const q = a; a = b; b = q; break; } // t runs a, b, c and u runs b, a, d
    const s = turn(a, b, c) < 0 ? -1 : 1, w1 = turn(c, a, d) * s, w2 = turn(d, b, c) * s; if (w1 <= 1e-4 || w2 <= 1e-4) continue; // the two do not make a convex shape
    const ax = X(a) - X(d), az = Z(a) - Z(d), bx = X(b) - X(d), bz = Z(b) - Z(d), cx = X(c) - X(d), cz = Z(c) - Z(d), inside = ((ax * ax + az * az) * (bx * cz - cx * bz) - (bx * bx + bz * bz) * (ax * cz - cx * az) + (cx * cx + cz * cz) * (ax * bz - bx * az)) * s; if (inside <= 1e-3 || E.has(key(c, d))) continue;
    T.set([c, a, d], t * 3); T.set([d, b, c], u * 3); E.delete(k); E.set(key(c, d), [t, u]); const m = E.get(key(a, d)), q = E.get(key(b, c)); if (m) m[m[0] === u ? 0 : 1] = t; if (q) q[q[0] === t ? 0 : 1] = u; todo.push(key(a, d), key(b, c), key(a, c), key(b, d)); }
  return T;
}
/** More points on a flat line [x, z, x, z, ...] wherever the ground bends away from it. */
export function follow(l, tol = BEND) {
  if (FLAT) return l; const out = [l[0], l[1]], add = (x, z, X, Z, n) => { const dx = X - x, dz = Z - z, h = H(x, z), dh = H(X, Z) - h, S = G.step; let best = tol, at = -1; for (let f = 0; f < 3; f++) { const u = (f === 0 ? x : f === 1 ? z : x - z) / S, d = (f === 0 ? dx : f === 1 ? dz : dx - dz) / S; if (Math.abs(d) < 1e-6) continue; for (let k = Math.ceil(Math.min(u, u + d)), e = Math.max(u, u + d); k <= e; k++) { const t = (k - u) / d; if (t < 1e-3 || t > .999) continue; const b = Math.abs(H(x + dx * t, z + dz * t) - h - dh * t); if (b > best) { best = b; at = t; } } } if (at >= 0 && n < 24) { const mx = x + dx * at, mz = z + dz * at; add(x, z, mx, mz, n + 1); add(mx, mz, X, Z, n + 1); } else out.push(X, Z); };
  for (let i = 2; i < l.length; i += 2) add(l[i - 2], l[i - 1], l[i], l[i + 1], 0); return out;
}

// ---------- far off the ground is cut coarsely; round the rider each tile gets a fine shape, made when it comes near and thrown away again
const NEAR = 80, COARSE = .05, tiles = new Set(); let at = [1e9, 1e9], left = false;
/** A tile of ground whose corner is at x, z, `size` metres wide. shape(tol) makes its geometry; the mesh starts with the coarse one. */
export function tile(mesh, x, z, size, shape) { if (FLAT) return; tiles.add({ mesh, x, z, size, shape, coarse: mesh.geometry, fine: null }); at[0] = 1e9; }
/** To be called when a tile's mesh is taken out for good. */
export function untile(mesh) { for (const q of tiles) if (q.mesh === mesh) { q.fine?.dispose(); tiles.delete(q); } }
export const coarse = COARSE;
function refine(x, z, high) {
  if (high || !left && Math.abs(x - at[0]) + Math.abs(z - at[1]) < 6) return; const jump = Math.hypot(x - at[0], z - at[1]) > 150, t0 = performance.now(); at = [x, z]; left = false; const L = [];
  for (const q of tiles) { const d = Math.hypot(Math.max(q.x - x, 0, x - q.x - q.size), Math.max(q.z - z, 0, z - q.z - q.size)); if (d < NEAR) { if (!q.fine) L.push([d, q]); } else if (q.fine && d > NEAR * 2) { q.mesh.geometry = q.coarse; q.fine.dispose(); q.fine = null; } }
  L.sort((a, b) => a[0] - b[0]); for (const [d, q] of L) { if (performance.now() - t0 > (jump ? 60 : 2)) { left = true; break; } q.fine = q.shape(BEND); q.fine.boundingSphere ??= q.coarse.boundingSphere; q.mesh.geometry = q.fine; }
}

/** The same for a finished geometry of plain float attributes; changes it and gives it back. */
export function cutGeometry(g, ox = 0, oz = 0) {
  if (FLAT) return g; const a = g.attributes, I = g.index ? g.index.array : Uint32Array.from({ length: a.position.count }, (_, i) => i), more = {}; for (const k in a) if (k !== 'position') more[k] = [a[k].array, a[k].itemSize]; const r = cut(a.position.array, I, more, ox, oz); if (r.P.length === a.position.array.length && r.I.length === I.length) return g;
  for (const k in a) { const [q, s] = k === 'position' ? [r.P, 3] : r.more[k], T = a[k].array.constructor; g.setAttribute(k, new THREE.BufferAttribute(T === Float32Array ? q : T.from(q, v => Math.round(v)), s, a[k].normalized)); } g.setIndex(new THREE.BufferAttribute(r.P.length / 3 > 65535 ? new Uint32Array(r.I) : new Uint16Array(r.I), 1)); g.boundingSphere = g.boundingBox = null; return g;
}
