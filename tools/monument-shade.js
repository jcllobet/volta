// Runs in the page of tools/monument.mjs: how open each corner of a model is to the sky all round (ao) and to falling rain, by rays against the model itself and the ground.
import * as THREE from 'three'; import { MeshBVH } from '/node_modules/three-mesh-bvh/build/index.module.js';
const pts = (n, f) => Array.from({ length: n }, (_, i) => f((i + .5) / n, i * 2.399963));
const HEMI = pts(40, (t, a) => { const r = Math.sqrt(t); return [Math.cos(a) * r, Math.sin(a) * r, Math.sqrt(1 - t)]; }), RAIN = pts(20, (t, a) => { const e = 1 - t * .42, r = Math.sqrt(1 - e * e); return [Math.cos(a) * r, e, Math.sin(a) * r]; });
/** parts: [{ geo, mat }]; fills aS.xy of each. reach = how far (m) something still takes light away. Returns { bytes, ms } */
export function bakeShade(parts, { reach = 9, ground = 0 } = {}) {
  const t0 = performance.now(), solid = parts.filter(p => !p.mat.transparent); let n = 0, m = 0; for (const p of solid) { n += p.geo.attributes.position.count; m += p.geo.index.count; } const P = new Float32Array(n * 3), I = new Uint32Array(m); let a = 0, b = 0; for (const p of solid) { P.set(p.geo.attributes.position.array, a * 3); const t = p.geo.index.array; for (let i = 0; i < t.length; i++) I[b + i] = t[i] + a; b += t.length; a += p.geo.attributes.position.count; }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setIndex(new THREE.BufferAttribute(I, 1)); const bvh = new MeshBVH(G, { maxLeafTris: 6 }), ray = new THREE.Ray(), X = new THREE.Vector3(), Y = new THREE.Vector3(), N = new THREE.Vector3(), d = ray.direction, out = [], memo = new Map(); let rays = 0;
  for (const p of parts) {
    const pos = p.geo.attributes.position.array, nor = p.geo.attributes.normal, S = p.geo.attributes.aS.array, c = pos.length / 3, buried = new Uint8Array(c);
    for (let i = 0; i < c; i++) {
      N.set(nor.getX(i), nor.getY(i), nor.getZ(i)).normalize(); const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], key = `${Math.round(x * 50)},${Math.round(y * 50)},${Math.round(z * 50)},${Math.round(N.x * 5)},${Math.round(N.y * 5)},${Math.round(N.z * 5)}`, was = memo.get(key); if (was) { S[i * 4] = was[0]; S[i * 4 + 1] = was[1]; buried[i] = was[2]; continue; }
      X.set(Math.abs(N.y) > .9 ? 1 : 0, Math.abs(N.y) > .9 ? 0 : 1, 0).cross(N).normalize(); Y.crossVectors(N, X); ray.origin.set(x + N.x * .02, y + N.y * .02, z + N.z * .02); let open = 0, inside = 0;
      for (const [u, v, w] of HEMI) { d.set(X.x * u + Y.x * v + N.x * w, X.y * u + Y.y * v + N.y * w, X.z * u + Y.z * v + N.z * w); rays++; const h = bvh.raycastFirst(ray, THREE.DoubleSide, 0, reach); if (h && h.face.normal.dot(d) > 0) { inside++; continue; } let q = h ? Math.pow(h.distance / reach, .8) * .75 : 1; if (d.y < -.02) { const g = (y - ground) / -d.y; if (g < (h ? h.distance : 1e9)) q = .55 + .35 * Math.min(1, g / reach); } open += q; }
      let rain = 0, all = 0; if (N.y > -.25) for (const [u, v, w] of RAIN) { d.set(u, v, w); if (d.dot(N) < .02) continue; all++; rays++; if (!bvh.raycastFirst(ray, THREE.DoubleSide, .01, 60)) rain++; } const A = Math.round(Math.min(1, open / Math.max(1, HEMI.length - inside)) * 255), R = Math.round((all ? rain / all : 0) * Math.min(1, .6 + .5 * Math.max(0, N.y)) * 255), hid = inside > HEMI.length * .4 ? 1 : 0; S[i * 4] = A; S[i * 4 + 1] = R; buried[i] = hid; memo.set(key, [A, R, hid]);
    }
    // corners that stick in other stone take the shade of their neighbours outside
    const T = p.geo.index.array; for (let k = 0; k < 3; k++) { const s = new Map(); for (let i = 0; i < T.length; i += 3) for (let e = 0; e < 3; e++) { const q = T[i + e]; if (!buried[q]) continue; for (const w of [T[i + (e + 1) % 3], T[i + (e + 2) % 3]]) if (!buried[w]) { const r = s.get(q) || [0, 0, 0]; r[0] += S[w * 4]; r[1] += S[w * 4 + 1]; r[2]++; s.set(q, r); } } if (!s.size) break; for (const [q, r] of s) { S[q * 4] = r[0] / r[2]; S[q * 4 + 1] = r[1] / r[2]; buried[q] = 0; } } p.geo.attributes.aS.needsUpdate = true;
    for (let i = 0; i < c; i++) out.push(S[i * 4], S[i * 4 + 1]);
  } return { bytes: Uint8Array.from(out), corners: out.length / 2, rays, ms: Math.round(performance.now() - t0) };
}
