// What stands round the two openings in the pavement: red-brown granite, a white frieze and iron bars in the square, panes of green glass at the corner of Jonqueres.
import * as THREE from 'three';
import { aloof } from '../../../land.js'; import { Bag } from './mesh.js';

const RUST = { c: 0x5d3831, gl: .6 }, PALE = { c: 0xc4beb2, gl: .3 }, IRON = { c: 0x5a5650, gl: .4 }, GREY = { c: 0x8d8f90, gl: .6 }, BOX = { c: 0x141416, gl: .5 };
const range = (a, b, d) => { const r = []; for (let v = a; v < b - 1e-6; v += d) r.push(v); return r; };
/** Each in the frame of its opening: x across, z from the edge over the foot of the steps (0) to their head (-long), y 0 the pavement. */
export function square(B, half, long) {
  for (const s of [1, -1]) { const x = s * (half + .16); B.box([x - .16, -.1, -long], [x + .16, .8, .3], RUST, 'y-'); B.box([x - .13, .8, -long + .05], [x + .13, 1.05, .3], PALE, 'y-'); for (const z of range(-long + .1, .3, .13)) B.box([x - .011, 1.05, z - .011], [x + .011, 1.5, z + .011], IRON, 'y-y+'); B.box([x - .03, 1.5, -long + .05], [x + .03, 1.535, .3], IRON); B.box([x - .22, -.1, -long - .42], [x + .22, .92, -long + .02], RUST, 'y-'); }
  B.box([-half - .32, -.1, 0], [half + .32, .8, .3], RUST, 'y-'); B.box([-half - .3, .8, .03], [half + .3, 1.05, .27], PALE, 'y-'); for (const x of range(-half - .2, half + .2, .13)) B.box([x - .011, 1.05, .14], [x + .011, 1.5, .16], IRON, 'y-y+'); B.box([-half - .3, 1.5, .12], [half + .3, 1.535, .18], IRON);
}
export function corner(B, G, half, long) {
  const pane = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 1.5), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], to = [-d[1], 0, d[0]]; for (let i = 0; i <= n; i++) { const p = [a[0] + d[0] * L * i / n, a[1] + d[1] * L * i / n]; B.box([p[0] - .03, -.05, p[1] - .03], [p[0] + .03, 1.1, p[1] + .03], GREY, 'y-'); if (i < n) { const q = [p[0] + d[0] * L / n, p[1] + d[1] * L / n]; G.quad([[p[0], .08, p[1]], [q[0], .08, q[1]], [q[0], 1.06, q[1]], [p[0], 1.06, p[1]]], to, { c: 0x7fa596, gl: .95 }); } } };
  pane([-half - .08, -long], [-half - .08, .1]); pane([-half - .08, .1], [half + .08, .1]); pane([half + .08, .1], [half + .08, -long]);
}
export function add(S, below, wells) {
  if (!below?.street) return; const B = new Bag(), G = new Bag(); for (const w of wells) B.frame([w.x, w.y, w.z], w.yaw, () => G.frame([w.x, w.y, w.z], w.yaw, () => w.kind === 'square' ? square(B, w.half, w.long) : corner(B, G, w.half, w.long)));
  const shape = q => { const m = q.mesh(null, 'round the stairs of Urquinaona'); m.geometry.setAttribute('color', m.geometry.attributes.tint); m.matrixAutoUpdate = true; return m; }, a = shape(B), b = shape(G); a.material = aloof(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55 })); b.material = aloof(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .08, transparent: true, opacity: .38, side: THREE.DoubleSide, depthWrite: false }));
  // three.js reads four numbers as colour and opacity: the fourth here is gloss
  for (const m of [a, b]) { const t = m.geometry.attributes.tint, c = new Uint8Array(t.count * 3); for (let i = 0; i < t.count; i++) for (let k = 0; k < 3; k++) c[i * 3 + k] = Math.round(255 * Math.pow(t.array[i * 4 + k] / 255, 2.2)); m.geometry.setAttribute('color', new THREE.BufferAttribute(c, 3, true)); m.castShadow = m === a; m.receiveShadow = true; }
  const g = new THREE.Group(); g.position.copy(S.group.position); g.rotation.copy(S.group.rotation); g.add(a, b); below.street.add(g); const old = S.dispose; S.dispose = () => { g.removeFromParent(); for (const m of [a, b]) { m.geometry.dispose(); m.material.dispose(); } old(); };
}
