// Smooth fine meshes for faces: Catmull-Clark over any number of values per point, so that shape, bone weights and every movement of the face are rounded in the same way.
import { V } from '../geo.mjs';
/** quads: [[point, uv] x 4]; A: values per point, D of them each; uv: pairs. Gives the same again, four times as many quads. */
export function smoothQuads({ quads, A, D, uv }) {
  const n = A.length / D, E = new Map(), key = (a, b) => a < b ? a * 1048576 + b : b * 1048576 + a, F = new Float64Array(quads.length * D), deg = new Uint16Array(n), sumF = new Float64Array(n * D), sumE = new Float64Array(n * D), bord = new Float64Array(n * D), nb = new Uint8Array(n), degE = new Uint16Array(n);
  quads.forEach((q, f) => { for (const [a] of q) for (let d = 0; d < D; d++) F[f * D + d] += A[a * D + d] / 4; for (const [a] of q) { deg[a]++; for (let d = 0; d < D; d++) sumF[a * D + d] += F[f * D + d]; } for (let i = 0; i < 4; i++) { const a = q[i][0], b = q[(i + 1) % 4][0], k = key(a, b), e = E.get(k); if (e) e.f.push(f); else E.set(k, { a, b, f: [f] }); } });
  let id = n; const fp = quads.map(() => id++); for (const e of E.values()) e.id = id++; const O = new Float64Array(id * D);
  quads.forEach((_, f) => { for (let d = 0; d < D; d++) O[fp[f] * D + d] = F[f * D + d]; });
  for (const { a, b, f, id: o } of E.values()) { const open = f.length !== 2; for (let d = 0; d < D; d++) { const m = (A[a * D + d] + A[b * D + d]) / 2; O[o * D + d] = open ? m : m / 2 + (F[f[0] * D + d] + F[f[1] * D + d]) / 4; sumE[a * D + d] += m; sumE[b * D + d] += m; if (open) { bord[a * D + d] += m; bord[b * D + d] += m; } } degE[a]++; degE[b]++; if (open) { nb[a]++; nb[b]++; } }
  for (let i = 0; i < n; i++) for (let d = 0; d < D; d++) { const k = i * D + d; if (nb[i] >= 2) O[k] = A[k] * .5 + bord[k] / nb[i] * .5; else { const m = deg[i] || 1; O[k] = (sumF[k] / m + 2 * sumE[k] / (degE[i] || 1) + (m - 3) * A[k]) / m; } }
  const U = Array.from(uv), ue = new Map(), Q = []; const mid = (a, b) => { const k = key(a, b); if (!ue.has(k)) { ue.set(k, U.length / 2); U.push((uv[a * 2] + uv[b * 2]) / 2, (uv[a * 2 + 1] + uv[b * 2 + 1]) / 2); } return ue.get(k); };
  quads.forEach((q, f) => { const uc = U.length / 2; U.push((uv[q[0][1] * 2] + uv[q[1][1] * 2] + uv[q[2][1] * 2] + uv[q[3][1] * 2]) / 4, (uv[q[0][1] * 2 + 1] + uv[q[1][1] * 2 + 1] + uv[q[2][1] * 2 + 1] + uv[q[3][1] * 2 + 1]) / 4); const e = q.map((c, i) => { const d = q[(i + 1) % 4]; return [E.get(key(c[0], d[0])).id, mid(c[1], d[1])]; }); for (let i = 0; i < 4; i++) Q.push([q[i], e[i], [fp[f], uc], e[(i + 3) % 4]]); });
  return { quads: Q, A: O, D, uv: U };
}
/** Normals of points P (3 each) under quads; off adds a movement: P + off * k */
export function quadNormals(quads, get, n) { const N = new Float64Array(n * 3); for (const q of quads) { const a = get(q[0][0]), b = get(q[1][0]), c = get(q[2][0]), d = get(q[3][0]), x = V.cross(V.sub(c, a), V.sub(d, b)); for (const [i] of q) { N[i * 3] += x[0]; N[i * 3 + 1] += x[1]; N[i * 3 + 2] += x[2]; } } for (let i = 0; i < n; i++) { const l = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1; N[i * 3] /= l; N[i * 3 + 1] /= l; N[i * 3 + 2] /= l; } return N; }
