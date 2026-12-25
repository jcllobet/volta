// The three pictures of the game's first screen: what they need beyond a shot of the film. The pages are src/film/shots/key_*.js.
import * as THREE from 'three';
import { hash } from '../data.js';
import { H, aloof, based, baseDepth } from '../land.js';
import { rod, cyl, merge, paint } from '../shapes.js';
import { Pigeon } from './pigeon.js';
const E = ([x = 0, y = 0, z = 0]) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));

/** Lays a bearing of its own over a pose of Rosie (src/hero/acts.js).
 *  o: { smile, brow, wide, squint, open, blink: her face; lens: 0..1 how far head and eyes turn to `lens`, the camera in her own frame, and at: [x, y, z] another place there; hip: [x, y, z] metres; hips, chest, head: [nod, turn, tilt] radians on top; hands: { L: { by: [x, y, z] }, R } metres on top, or to: [outwards, up, back] from her hips, with elbow and grip } */
export function strike(P, o, lens, look) {
  if (o.hip) P.hip.add(new THREE.Vector3(...o.hip)); if (o.hips) P.hips.multiply(E(o.hips)); if (o.chest) P.chest.multiply(E(o.chest));
  if (o.at) look(P, new THREE.Vector3(...o.at), o.k ?? 1, o.body ?? 0); else if (o.lens && lens) look(P, lens, o.lens, o.body ?? 0);
  if (o.head) P.head.multiply(E(o.head)); if (o.eyes) P.face.look = [P.face.look[0] + o.eyes[0], P.face.look[1] + o.eyes[1]];
  for (const s of ['L', 'R']) if (o.hands?.[s]?.by) P['hand' + s].p.add(new THREE.Vector3(...o.hands[s].by));
  for (const [s, m] of [['L', -1], ['R', 1]]) { const h = o.hands?.[s]; if (!h?.to) continue; const y = Math.atan2(-new THREE.Vector3(0, 0, -1).applyQuaternion(P.chest).x, -new THREE.Vector3(0, 0, -1).applyQuaternion(P.chest).z), v = a => new THREE.Vector3(a[0] * m, a[1], a[2]).applyAxisAngle(new THREE.Vector3(0, 1, 0), y); P['hand' + s] = { p: P.hip.clone().add(v(h.to)), q: null, pole: v(h.elbow ?? [.5, -1, .3]), grip: h.grip ?? P['hand' + s].grip, lift: h.lift ?? 0 }; }
  for (const k of ['smile', 'brow', 'wide', 'squint', 'open', 'blink', 'crook']) if (o[k] !== undefined) P.face[k] = o[k]; return P;
}

/** Dust in the low sun: n grains in a box round `at` [x, metres up, z], `size` [x, y, z] metres, `r` metres across, k how bright. They hang still but for a slow drift, and only their own light is drawn. */
export function motes(L, { at, size = [8, 3, 8], n = 300, r = .012, k = 1, color = 0xffc070 }) {
  const P = [], S = []; for (let i = 0; i < n; i++) { P.push((hash(i, 1) - .5) * size[0], hash(i, 2) ** 1.6 * size[1], (hash(i, 3) - .5) * size[2]); S.push(.35 + 1.9 * hash(i, 4) ** 4, .3 + .7 * hash(i, 5)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(S, 2));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { r: { value: r }, h: { value: 1 }, c: { value: new THREE.Color(color).multiplyScalar(k) } }, vertexShader: 'attribute vec2 a; uniform float r, h; varying float v; void main() { vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; float s = r * a.x * projectionMatrix[1][1] * h / -p.z; gl_PointSize = max(s, 1.5); v = a.y * min(1., s * s / 2.25) * smoothstep(.15, .6, -p.z); }', fragmentShader: 'uniform vec3 c; varying float v; void main() { float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(c * v * (1. - smoothstep(.55, 1., d)), 1.); }' }));
  m.position.set(at[0], at[1] + H(at[0], at[2]), at[2]); m.frustumCulled = false; m.onBeforeRender = r => { const s = r.getRenderTarget(); m.material.uniforms.h.value = s ? s.height : r.domElement.height; }; aloof(m.material); return m;
}

/** The low sun itself: a small burning disc far off, hidden by whatever stands before it, and its glare, which lies over everything. az, el: degrees; k: how strong the glare is, disc: the disc; size: how far the glare reaches, degrees. */
export function sunglow(L, { az, el, k = .5, disc = 14, size = 26, color = 0xffa650 }) {
  const a = az * Math.PI / 180, e = el * Math.PI / 180, dir = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)), G = new THREE.Group();
  const one = (deg, depthTest, strength, frag) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), aloof(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest, fog: false, blending: THREE.AdditiveBlending, uniforms: { d: { value: dir }, s: { value: Math.tan(deg * Math.PI / 180) * 9000 }, k: { value: strength }, c: { value: new THREE.Color(color) } }, vertexShader: 'uniform vec3 d; uniform float s; varying vec2 q; void main() { q = position.xy; vec4 m = vec4(mat3(viewMatrix) * d * 9000., 1.); m.xy += q * s; gl_Position = projectionMatrix * m; }', fragmentShader: `varying vec2 q; uniform float k; uniform vec3 c; void main() { float r = length(q); if (r > 1.) discard; ${frag} }` }))); m.frustumCulled = false; m.renderOrder = 50; G.add(m); };
  one(6, true, disc, 'gl_FragColor = vec4(mix(c, vec3(1., .93, .78), smoothstep(.3, .1, r)) * k * (smoothstep(.17, .11, r) + .10 * exp(-r * 6.) * smoothstep(1., .5, r)), 1.);'); one(size, false, k, 'float g = exp(-r * 7.) + .22 * exp(-r * 2.6); gl_FragColor = vec4(c * k * g * smoothstep(1., .55, r), 1.);'); return G;
}

/** Other pigeons in the air: [{ at: [x, metres above the sea, z], yaw, roll, pitch (degrees), flap, beat: where in the stroke 0..1, watch }, ...]. */
export function birds(L, list) {
  const G = new THREE.Group(), R = Math.PI / 180, B = list.map(o => { const p = new Pigeon(L.scene); p.rate = 6.6; p.role({ flap: o.flap ?? .8, rate: 6.6, plumes: o.plumes, watch: o.watch ?? [0, 0] }); return p; });
  G.userData.tick = t => B.forEach((p, i) => { const o = list[i], [x, y, z] = o.at; p.set({ x, y: y - H(x, z), z, yaw: (o.yaw || 0) * R, pitch: (o.pitch || 0) * R, lean: (o.roll || 0) * R, v: 9, t: t + (o.beat || 0) / 6.6 }); });
  G.dispose = () => { for (const p of B) { p.hide(); p.m.root.removeFromParent(); p.eyes.removeFromParent(); } }; return G;
}

/** One more lamp of the studio beside the film's own (`key` of a shot), for an edge of light: p and at: [right, up, ahead] of the lead. */
export function lamp(L, { p, at = [0, 1.2, 0], k = 40, c = 0xffa050, angle = .5, reach = 14, soft = .8, shadow = false }) {
  const G = new THREE.Group(), s = new THREE.SpotLight(c, k, reach, angle, soft, 2); s.castShadow = shadow; if (shadow) { s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -.0004; s.shadow.normalBias = .01; } G.add(s, s.target);
  G.userData.tick = t => { const q = L.film.pose(t); s.position.set(...q.out(p)); s.target.position.set(...q.out(at)); s.target.updateMatrixWorld(); }; return G;
}

/** The pigeon's best clothes, for a picture where it is as large as a person: feathers that let the low sun through, and a neck that shines green and purple. sun: towards it, in the world; k: how much comes through, sheen: how much the neck shines. */
export function plumes(model, { sun = [0, 1, 0], k = 1, sheen = 1, color = 0xffb880, tint = 0xb8ccff }) {
  const u = { sunW: { value: new THREE.Vector3(...sun).normalize() }, thru: { value: new THREE.Color(color).multiplyScalar(k) }, sheenK: { value: sheen } }, patch = (m, key, f) => { if (m.userData.plumes) { Object.assign(m.userData.plumes, u); return; } m.userData.plumes = u; const was = m.onBeforeCompile, id = m.customProgramCacheKey(); m.onBeforeCompile = (s, r) => { was.call(m, s, r); Object.assign(s.uniforms, m.userData.plumes); s.fragmentShader = f(s.fragmentShader); }; m.customProgramCacheKey = () => id + key; m.needsUpdate = true; };
  model.mat.color.set(tint).multiplyScalar(1.45); model.skin.material.color.set(tint);
  if (!model.skin.userData.slim) { model.skin.userData.slim = 1; model.skin.scale.set(.84, .92, 1); const a = model.skin.geometry.attributes, S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }; for (let i = 0; i < a.aI.count; i++) { const z = a.position.getZ(i); a.aI.setX(i, Math.max(a.aI.getX(i), S(-.02, -.055, z) * (1 - S(-.112, -.122, z)))); } a.aI.needsUpdate = true; } // seen from above it is slimmer, and the shine runs down on to the shoulders
  patch(model.mat, '-lit', f => f.replace('#include <common>', '#include <common>\nuniform vec3 sunW, thru;').replace('#include <opaque_fragment>', '{ float t = max(0., dot(-normal, normalize((viewMatrix * vec4(sunW, 0.)).xyz))); outgoingLight += thru * t * (diffuseColor.rgb + .10); }\n#include <opaque_fragment>'));
  patch(model.skin.material, '-sheen', f => f.replace('#include <common>', '#include <common>\nuniform float sheenK;').replace('#include <opaque_fragment>', '{ float l = clamp(dot(normal, normalize(vViewPosition)), 0., 1.); vec3 c = mix(vec3(.46, .10, .52), vec3(.04, .56, .36), smoothstep(.15, .75, l + .10 * sin(vF.x * 25. + vF.y * 40.))); outgoingLight += c * gSheen * sheenK * (.25 + .75 * dot(outgoingLight, vec3(.33)) * 4.); }\n#include <opaque_fragment>'));
}
/** Life on the flat roofs: washing on its lines, water tanks, a parasol. list: [[what, x, metres above the sea, z, bearing, seed], ...], what: 'washing' | 'tank' | 'parasol'. */
export function terraces(L, list) {
  const P = [], hues = [0xf4f1ea, 0xd9432f, 0xf4f1ea, 0x2f6fb4, 0xf2c14a, 0xf4f1ea, 0x3f9c86, 0xe88aa0, 0xeadfca], put = (g, x, y, z, a) => { g.rotateY(-a * Math.PI / 180); g.translate(x, y, z); P.push(g); };
  for (const [what, x, y, z, a, seed = 1] of list) {
    if (what === 'washing') for (const row of [0, 1]) { const w = 5.5, d = row * 1.3; for (const s of [-1, 1]) put(rod([s * w / 2, 0, d], [s * w / 2, 2.1, d], .035, 0x8b8f92, .035, 6), x, y, z, a); put(rod([-w / 2, 2.0, d], [w / 2, 2.0, d], .012, 0xe8e4da, .012, 4), x, y, z, a);
      for (let u = -w / 2 + .25, i = 0; u < w / 2 - .5; i++) { const c = .45 + 1.1 * hash(i, seed + row * 7), h = c > 1 ? 1.35 : .6 + .4 * hash(i, seed + 3), g = new THREE.PlaneGeometry(c, h, 8, 6), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const v = .5 - p.getY(k) / h; p.setZ(k, .32 * v * v * (1 + .4 * hash(i, 9)) + .07 * v * Math.sin(p.getX(k) * 7 + i * 2)); } g.translate(u + c / 2, 2.0 - h / 2, d); g.computeVertexNormals(); put(paint(g, hues[Math.floor(hash(i, seed + 5 + row) * hues.length)]), x, y, z, a); u += c + .1 + .25 * hash(i, seed + 4); } }
    if (what === 'tank') { put(cyl(.62, .62, 1.3, 0xd9d6cc, 24, 0, 1.25, 0), x, y, z, a); put(cyl(.66, .5, .12, 0xb9b5aa, 24, 0, 1.96, 0), x, y, z, a); for (const s of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) put(rod([s[0] * .42, 0, s[1] * .42], [s[0] * .42, .62, s[1] * .42], .04, 0x6f7275, .04, 6), x, y, z, a); }
    if (what === 'parasol') { put(cyl(.03, 1.5, .5, 0xf3efe4, 8, 0, 2.3, 0), x, y, z, a); put(rod([0, 0, 0], [0, 2.4, 0], .03, 0x7a5a3a, .03, 6), x, y, z, a); put(cyl(.5, .5, .05, 0xc98b4a, 16, 0, .74, 0), x, y, z, a); }
  }
  const G = new THREE.Group(), m = new THREE.Mesh(merge(P.map(g => g.index ? g.toNonIndexed() : g)), based(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: THREE.DoubleSide }))); m.position.y = 0; m.castShadow = m.receiveShadow = true; m.customDepthMaterial = baseDepth(); m.frustumCulled = false; G.add(m); return G;
}
