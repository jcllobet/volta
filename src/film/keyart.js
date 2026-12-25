// The three pictures of the game's first screen: what they need beyond a shot of the film. The pages are src/film/shots/key_*.js.
import * as THREE from 'three';
import { hash } from '../data.js';
import { H, aloof } from '../land.js';
const E = ([x = 0, y = 0, z = 0]) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));

/** Lays a bearing of its own over a pose of Rosie (src/hero/acts.js).
 *  o: { smile, brow, wide, squint, open, blink: her face; lens: 0..1 how far head and eyes turn to `lens`, the camera in her own frame, and at: [x, y, z] another place there; hip: [x, y, z] metres; hips, chest, head: [nod, turn, tilt] radians on top; hands: { L: { by: [x, y, z] }, R } metres on top } */
export function strike(P, o, lens, look) {
  if (o.hip) P.hip.add(new THREE.Vector3(...o.hip)); if (o.hips) P.hips.multiply(E(o.hips)); if (o.chest) P.chest.multiply(E(o.chest));
  if (o.at) look(P, new THREE.Vector3(...o.at), o.k ?? 1, o.body ?? 0); else if (o.lens && lens) look(P, lens, o.lens, o.body ?? 0);
  if (o.head) P.head.multiply(E(o.head)); if (o.eyes) P.face.look = [P.face.look[0] + o.eyes[0], P.face.look[1] + o.eyes[1]];
  for (const s of ['L', 'R']) if (o.hands?.[s]?.by) P['hand' + s].p.add(new THREE.Vector3(...o.hands[s].by));
  for (const k of ['smile', 'brow', 'wide', 'squint', 'open', 'blink', 'crook']) if (o[k] !== undefined) P.face[k] = o[k]; return P;
}

/** Dust in the low sun: n grains in a box round `at` [x, metres up, z], `size` [x, y, z] metres, `r` metres across, k how bright. They hang still but for a slow drift, and only their own light is drawn. */
export function motes(L, { at, size = [8, 3, 8], n = 300, r = .012, k = 1, color = 0xffc070 }) {
  const P = [], S = []; for (let i = 0; i < n; i++) { P.push((hash(i, 1) - .5) * size[0], hash(i, 2) ** 1.6 * size[1], (hash(i, 3) - .5) * size[2]); S.push(.35 + 1.9 * hash(i, 4) ** 4, .3 + .7 * hash(i, 5)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(S, 2));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { r: { value: r }, h: { value: 1 }, c: { value: new THREE.Color(color).multiplyScalar(k) } }, vertexShader: 'attribute vec2 a; uniform float r, h; varying float v; void main() { vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; float s = r * a.x * projectionMatrix[1][1] * h / -p.z; gl_PointSize = max(s, 1.5); v = a.y * min(1., s * s / 2.25) * smoothstep(.15, .6, -p.z); }', fragmentShader: 'uniform vec3 c; varying float v; void main() { float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(c * v * (1. - smoothstep(.55, 1., d)), 1.); }' }));
  m.position.set(at[0], at[1] + H(at[0], at[2]), at[2]); m.frustumCulled = false; m.onBeforeRender = r => { const s = r.getRenderTarget(); m.material.uniforms.h.value = s ? s.height : r.domElement.height; }; aloof(m.material); return m;
}
