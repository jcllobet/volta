// Something for the head, won with dares: the helmet src/hero.js already has, and a barretina, the red cap of Catalan shepherds, porters and one squatting figure.
import * as THREE from 'three';
export const HATS = [['', 'None'], ['helmet', 'Helmet'], ['barretina', 'Barretina']];
function barretina() {
  const red = new THREE.MeshStandardMaterial({ color: 0xb3121d, roughness: .95 }), dark = new THREE.MeshStandardMaterial({ color: 0x17171a, roughness: .95 }), g = new THREE.Group(), N = 30, M = 28, P = [], I = []; // a soft bag that goes up, tips over and hangs down in front
  const way = new THREE.CatmullRomCurve3([[0, 0, 0], [0, .055, .004], [0, .1, -.012], [0, .118, -.062], [0, .088, -.118], [0, .04, -.142]].map(q => new THREE.Vector3(...q))), wide = u => u < .4 ? .1 + .006 * Math.sin(u / .4 * Math.PI) : .1 * Math.cos((u - .4) / .6 * 1.5) ** .75 + .004, X = new THREE.Vector3(1, 0, 0), t = new THREE.Vector3(), n = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i <= N; i++) { const u = i / N, r = wide(u), deep = 1.17 - .3 * u; way.getPoint(u, c); way.getTangent(u, t); n.crossVectors(X, t); for (let j = 0; j <= M; j++) { const a = j / M * Math.PI * 2, f = 1 + .025 * Math.sin(a * 5 + u * 9) * u; P.push(c.x + Math.cos(a) * r * .95 * f, c.y + n.y * Math.sin(a) * r * deep * f, c.z + n.z * Math.sin(a) * r * deep * f); if (i < N && j < M) { const q = i * (M + 1) + j; I.push(q, q + M + 1, q + 1, q + 1, q + M + 1, q + M + 2); } } }
  const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setIndex(I); b.computeVertexNormals(); red.side = THREE.DoubleSide; const bag = new THREE.Mesh(b, red), band = new THREE.Mesh(new THREE.TorusGeometry(.1, .016, 10, 36).rotateX(Math.PI / 2).scale(.95, 1.5, 1.17), dark); bag.castShadow = band.castShadow = true; g.add(bag, band); return g;
}
export function wear(hero, id) {
  if (!hero?.helmet || !hero.skel) return; hero.helmet(id === 'helmet'); if (id === 'barretina' && !hero.cap) { const c = hero.cap = barretina(), b = hero.body.bones[4]; c.position.set(0, 1.712, -.004); c.rotation.x = .1; c.updateMatrix(); c.applyMatrix4(hero.skel.boneInverses[4]); b.add(c); }
  hero.capOn = id === 'barretina'; if (hero.cap) hero.cap.visible = hero.capOn && hero.on;
}
