// The three pictures of the game's first screen: what they need beyond a shot of the film. The pages are src/film/shots/key_*.js.
import * as THREE from 'three';
import { hash } from '../data.js';
import { H, aloof } from '../land.js';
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
  model.mat.color.set(tint); model.skin.material.color.set(tint);
  patch(model.mat, '-lit', f => f.replace('#include <common>', '#include <common>\nuniform vec3 sunW, thru;').replace('#include <opaque_fragment>', '{ float t = max(0., dot(-normal, normalize((viewMatrix * vec4(sunW, 0.)).xyz))); outgoingLight += thru * t * (diffuseColor.rgb + .10); }\n#include <opaque_fragment>'));
  patch(model.skin.material, '-sheen', f => f.replace('#include <common>', '#include <common>\nuniform float sheenK;').replace('#include <opaque_fragment>', '{ float l = clamp(dot(normal, normalize(vViewPosition)), 0., 1.); vec3 c = mix(vec3(.62, .08, .50), vec3(.05, .62, .34), smoothstep(.35, .8, l + .15 * sin(vF.x * 25. + vF.y * 40.))); outgoingLight += c * gSheen * sheenK * (.25 + .75 * dot(outgoingLight, vec3(.33)) * 4.); }\n#include <opaque_fragment>'));
}
export function probe(L, px) { const G = new THREE.Object3D(); let n = 0; G.userData.tick = () => { if (n++ !== 3) return; const c = L.camera, R = new THREE.Raycaster(); R.far = 400; const out = []; L.scene.updateMatrixWorld(true); for (const [x, y] of px) { R.setFromCamera(new THREE.Vector2(x * 2 - 1, 1 - y * 2), c); let h = []; for (const o of L.scene.children) { try { h.push(...R.intersectObject(o, true).filter(q => q.distance > 5)); } catch {} } h.sort((a, b) => a.distance - b.distance); const q = h[0]; out.push(q ? [x, y, q.point.x.toFixed(1), (q.point.y + H(q.point.x, q.point.z)).toFixed(1), q.point.z.toFixed(1), q.distance.toFixed(0), q.object.name].join(' ') : 'none'); } console.error('PROBE ' + out.join(' | ')); }; return G; }
