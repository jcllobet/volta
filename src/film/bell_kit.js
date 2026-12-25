// PROTOTYPE, proposal 4 (docs/FILM.md does not know them yet): what the bell pictures share. The guest on his feet with his helmet on, plates of the street, light to mirror.
import * as THREE from 'three';
import { SIDE, turn, RELAX } from '../hero/body.js';
import { REST } from '../hero/body.js';
import { INDEX } from '../hero/rig.js';
import { Santa } from './santa.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), E = (x, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ')), RAD = Math.PI / 180;
/** One finger out, the others in the fist. */
export const POINT = { thumb: [.55, .45, .5, 0], index: [-.04, .02, .0, 0], middle: [1.15, 1.45, .8, 0], ring: [1.3, 1.55, .85, 0], little: [1.35, 1.55, .85, 0] };
/** The guest: overcoat, scarf, wool cap, helmet. */
export class Guest extends Santa {
  put() {}
  pose(q, t, cam) { return super.pose(q, t, cam, { P: P => Object.assign(P, this.act) }); }
  place(P, x, y, z, yaw, t, wind = 0) { this.act = P; this.o.wind = wind; this.root.position.set(x, y, z); this.root.quaternion.copy(E(0, -yaw, 0)); this.set({ x: 0, y: 0, z: 0, v: 0, crank: 0, steer: 0, lean: 0, pedal: 0 }, t, null); this.bike.visible = false; this.root.updateMatrixWorld(true); }
  sharp(cam, H) { const px = 2 * Math.tan(cam.fov * RAD / 2) / H; for (const [n, m] of Object.entries(this.M)) if (n[0] === '~') m.material.userData.u.uPx.value = px; }
}
export async function guest(scene) { const g = new Guest(); await g.load(scene); g.role({ who: 'hidden', wind: 0, tray: [], cuff: 0 }); return g; }
/** The right or left hand with the tip of its forefinger at `tip` (his own frame), pointing along d with the palm to n. */
export function press(s, tip, d, n, pole, grip = POINT) { const H = SIDE[s], q = turn(H.d, H.n, d.clone().normalize(), n), at = H.fingers.index.P[3].clone().sub(H.pt(0, 0, 0)); return { p: tip.clone().sub(at.applyQuaternion(q)), q, pole, grip, lift: 0 }; }
export const picture = (url, srgb = true) => new THREE.TextureLoader().loadAsync(url).then(t => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; });
/** A picture of the game's own street far behind the scene; its lamps are given back the strength that a picture cannot hold. */
export function plate(map, w, h, x, y, z, { ry = 0, k = 1, lamp = 6 } = {}) { const m = new THREE.MeshBasicMaterial({ map, fog: false }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\n{ float l = max(diffuseColor.r, diffuseColor.g); diffuseColor.rgb *= ${k.toFixed(3)} * (1. + ${lamp.toFixed(2)} * smoothstep(.72, 1., l)); }`); }; m.customProgramCacheKey = () => 'plate' + k + '_' + lamp; const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(x, y, z); q.rotation.y = ry; return q; }
/** What brass, glove and helmet mirror. list: [x, y, z, w, h, d, [r, g, b]] round the origin. */
export function mirrored(r, list, blur = .01) { const S = new THREE.Scene(); for (const [x, y, z, w, h, d, c] of list) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), side: THREE.DoubleSide })); m.position.set(x, y, z); S.add(m); } const pm = new THREE.PMREMGenerator(r), rt = r.getRenderTarget(), tone = r.toneMapping; r.toneMapping = THREE.NoToneMapping; const e = pm.fromScene(S, blur, .05, 200); r.setRenderTarget(rt); r.toneMapping = tone; pm.dispose(); return e; }
export function sun(scene, c, k, from, at, half = 2, soft = 4) { const l = new THREE.DirectionalLight(c, k); l.position.set(...from); l.target.position.set(...at); l.castShadow = true; l.shadow.mapSize.set(4096, 4096); Object.assign(l.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: .1, far: 40 }); l.shadow.bias = -.0004; l.shadow.normalBias = .01; l.shadow.radius = soft; scene.add(l, l.target); return l; }
export function spot(scene, c, k, from, at, angle = .5, reach = 0, soft = .6, shadow = false) { const l = new THREE.SpotLight(c, k, reach, angle, soft, 2); l.position.set(...from); l.target.position.set(...at); if (shadow) { l.castShadow = true; l.shadow.mapSize.set(4096, 4096); l.shadow.camera.near = .05; l.shadow.bias = -.0006; l.shadow.normalBias = .01; l.shadow.radius = 3; } scene.add(l, l.target); return l; }
export { SIDE, turn, RELAX, INDEX, REST };
