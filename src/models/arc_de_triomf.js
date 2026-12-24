// Arc de Triomf, Josep Vilaseca 1888, gate of the Universal Exhibition: bare red brick, stone reliefs, eight turrets crowned in glazed tile.
// Own frame: x across the way through (north-east), +z towards Ciutadella park, 0,0 in the middle of the arch.
const A = Math.atan2(.69, .72), OX = 3.6, OZ = 6.5, CA = Math.cos(A), SA = Math.sin(A);
const toMap = ([x, z]) => [+(x * CA + z * SA + OX).toFixed(2), +(-x * SA + z * CA + OZ).toFixed(2)];
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(toMap);
export const meta = {
  id: 'arc_de_triomf', name: 'Arc de Triomf',
  about: 'It marks no victory in war: it was the front gate of the 1888 world fair, and the stone frieze shows Barcelona greeting the nations.',
  kind: 'landmark',
  at: [41.3911, 2.1806],
  covers: [rect(-15.4, -6.2, 15.4, 6.2)],
  solid: [rect(-15.2, -6, -4.5, 6), rect(4.5, -6, 15.2, 6)],
};

// floodlit from the ground after dark
const own = {};
function flood(k, slot) {
  if (own[slot]) return own[slot]; const base = k.materials()[slot], m = own[slot] = base.clone(), was = base.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { was?.call(base, s, r); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if (uNight > .01) totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .8, .55) * (.08 + .34 * exp(-kP.y * .06)) * clamp(.85 - .45 * normalize(kN).y, .2, 1.2) * uNight;`); };
  m.customProgramCacheKey = () => 'arc-' + slot; m.name = 'arc-' + slot; return m;
}

export function build(k, detail) {
  const { THREE, hash } = k, far = detail > 0, PI = Math.PI, TAU = PI * 2;
  // ---------- a small mesher: quads straight into arrays, with a turning and moving frame
  const S = {}, rgb = new Map(), col = new THREE.Color(); let F = [0, 0, 0, 1, 0];
  const lin = (h, m = 1) => { let c = rgb.get(h); if (!c) { col.set(h); rgb.set(h, c = [col.r, col.g, col.b]); } return m === 1 ? c : [c[0] * m, c[1] * m, c[2] * m]; };
  const on = (x, y, z, a, f) => { const o = F, [X, Y, Z, C, s] = o; F = [X + x * C + z * s, Y + y, Z - x * s + z * C, C * Math.cos(a) - s * Math.sin(a), s * Math.cos(a) + C * Math.sin(a)]; f(); F = o; };
  const vtx = (b, p) => { const [X, Y, Z, C, s] = F; b.p.push(X + p[0] * C + p[2] * s, Y + p[1], Z - p[0] * s + p[2] * C); };
  const tri = (slot, a, b, c, hex, m = 1) => {
    const o = S[slot] ||= { p: [], n: [], c: [] }, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z); if (l < 1e-9) return; x /= l; y /= l; z /= l;
    const N = [x * F[3] + z * F[4], y, -x * F[4] + z * F[3]], q = lin(hex, m); vtx(o, a); vtx(o, b); vtx(o, c); for (let i = 0; i < 3; i++) { o.n.push(N[0], N[1], N[2]); o.c.push(q[0], q[1], q[2]); }
  };
  const quad = (slot, a, b, c, d, hex, m = 1) => { tri(slot, a, b, c, hex, m); tri(slot, a, c, d, hex, m); };
  const bx = (slot, w, h, d, hex, x, y, z, o = '') => { const a = x - w / 2, b = x + w / 2, c = y, e = y + h, f = z - d / 2, g = z + d / 2; quad(slot, [a, c, g], [b, c, g], [b, e, g], [a, e, g], hex); if (!o.includes('b')) quad(slot, [b, c, f], [a, c, f], [a, e, f], [b, e, f], hex); quad(slot, [b, c, g], [b, c, f], [b, e, f], [b, e, g], hex); quad(slot, [a, c, f], [a, c, g], [a, e, g], [a, e, f], hex); if (!o.includes('t')) quad(slot, [a, e, g], [b, e, g], [b, e, f], [a, e, f], hex); if (!o.includes('u')) quad(slot, [a, c, f], [b, c, f], [b, c, g], [a, c, g], hex); };
  /** flat polygon turned so that it faces away from a point */
  const face = (slot, pts, from, hex, m = 1) => { const [a, b, c] = pts, u = [0, 1, 2].map(i => b[i] - a[i]), v = [0, 1, 2].map(i => c[i] - a[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], g = [0, 1, 2].map(i => pts.reduce((t, p) => t + p[i], 0) / pts.length - from[i]), q = n[0] * g[0] + n[1] * g[1] + n[2] * g[2] < 0 ? pts.slice().reverse() : pts; for (let i = 1; i < q.length - 1; i++) tri(slot, q[0], q[i], q[i + 1], hex, m); };
  const P = (r, a, y) => [r * Math.sin(a), y, r * Math.cos(a)];
  /** turned body: prof [[r, y], ...] from below, n sides, sector a0..a1 */
  const turn = (slot, prof, n, hex, a0 = 0, a1 = TAU, m = 1) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n; for (let j = 0; j < prof.length - 1; j++) { const [r, y] = prof[j], [R, Y] = prof[j + 1]; quad(slot, P(r, a, y), P(r, b, y), P(R, b, Y), P(R, a, Y), hex, typeof m === 'number' ? m : m(i, j)); } } };
  /** smooth grid of points rows[i][j], colour factor from f(i, j) */
  const sheet = (slot, rows, hex, f, skip) => { const n = rows.length, m = rows[0].length, N = rows.map(r => r.map(() => [0, 0, 0])), o = S[slot] ||= { p: [], n: [], c: [] }, T = [];
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < m - 1; j++) if (!skip?.(i, j)) for (const t of [[[i, j], [i, j + 1], [i + 1, j + 1]], [[i, j], [i + 1, j + 1], [i + 1, j]]]) { const [a, b, c] = t.map(([u, v]) => rows[u][v]), ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], q = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; if (Math.hypot(...q) < 1e-9) continue; for (const [u, v] of t) for (let w = 0; w < 3; w++) N[u][v][w] += q[w]; T.push(t); }
    for (const t of T) for (const [u, v] of t) { const q = N[u][v], l = Math.hypot(...q) || 1, x = q[0] / l, z = q[2] / l, c = lin(typeof hex === 'function' ? hex(u, v) : hex, f ? f(u, v) : 1); vtx(o, rows[u][v]); o.n.push(x * F[3] + z * F[4], q[1] / l, -x * F[4] + z * F[3]); o.c.push(c[0], c[1], c[2]); } };
  /** limb between two points with radii, n sides */
  const limb = (slot, a, b, r, R, hex, n = 4) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, t = d.map(v => v / l), u = Math.abs(t[1]) > .9 ? [1, 0, 0] : [0, 1, 0], e = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]], el = Math.hypot(...e), s = e.map(v => v / el), w = [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]], pt = (p, q, i) => { const c = Math.cos((i + .5) / n * TAU) * q, v = Math.sin((i + .5) / n * TAU) * q; return [p[0] + s[0] * c + w[0] * v, p[1] + s[1] * c + w[1] * v, p[2] + s[2] * c + w[2] * v]; }; for (let i = 0; i < n; i++) quad(slot, pt(a, r, i), pt(a, r, i + 1), pt(b, R, i + 1), pt(b, R, i), hex); };
  const orb = (slot, r, x, y, z, hex, n = 6, sy = 1) => on(x, y, z, 0, () => turn(slot, [[0, -r * sy], [r * .8, -r * .55 * sy], [r, 0], [r * .8, r * .55 * sy], [0, r * sy]], n, hex));
  const noise = (x, y, s = 1) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (p, q) => hash(p * 7 + s * 131 + 500, q * 3 + s * 17 + 900); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
  const lerp = (a, b, t) => a + (b - a) * t, sat = v => Math.min(1, Math.max(0, v));
  const flat = (slot, pts, hex, m = 1) => { for (let i = 1; i < pts.length - 1; i++) tri(slot, pts[0], pts[i], pts[i + 1], hex, m); };
  const arc = (w, h, y, z, n = 8) => { const r = w / 2, p = [[-r, y, z], [r, y, z]]; for (let i = 0; i <= n; i++) { const a = i / n * PI; p.push([Math.cos(a) * r, y + h - r + Math.sin(a) * r, z]); } return p; };
  const oval = (rx, ry, y, z, n = 12) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * TAU) * rx, y + Math.sin(i / n * TAU) * ry, z]);
  const rim = (pts, d, w, hex) => { const n = pts.length, c = [0, 1].map(i => pts.reduce((t, p) => t + p[i], 0) / n), o = pts.map(p => { const x = p[0] - c[0], y = p[1] - c[1], l = Math.hypot(x, y) || 1; return [p[0] + x / l * w, p[1] + y / l * w, p[2] + d]; }), q = pts.map(p => [p[0], p[1], p[2] + d]); for (let i = 0; i < n; i++) { const j = (i + 1) % n; quad('stone', q[i], o[i], o[j], q[j], hex); quad('stone', [pts[i][0], pts[i][1], pts[i][2]], q[i], q[j], [pts[j][0], pts[j][1], pts[j][2]], hex, .75); quad('stone', o[i], [o[i][0], o[i][1], pts[0][2]], [o[j][0], o[j][1], pts[0][2]], o[j], hex, .9); } };
  /** picture geometry: quads with uv, drawn once on a canvas */
  const pic = () => { const w = { p: [], n: [], u: [] }; return { w, q: (a, b, c, d, u0 = 0, v0 = 0, u1 = 1, v1 = 1) => { const M = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], N = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], q = [M[1] * N[2] - M[2] * N[1], M[2] * N[0] - M[0] * N[2], M[0] * N[1] - M[1] * N[0]], l = Math.hypot(...q) || 1, nn = l === 1 && !q[2] ? [F[4], 0, F[3]] : [(q[0] * F[3] + q[2] * F[4]) / l, q[1] / l, (-q[0] * F[4] + q[2] * F[3]) / l]; for (const [p, u, v] of [[a, u0, v0], [b, u1, v0], [c, u1, v1], [a, u0, v0], [c, u1, v1], [d, u0, v1]]) { vtx(w, p); w.n.push(...nn); w.u.push(u, v); } }, geo: () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(w.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(w.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(w.u, 2)); return g; } }; };
  const parts = () => { const r = {}; for (const s in S) { const o = S[s], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3)); r[s] = [g]; } return r; };
  /** A standing or sitting figure in a robe, about 40 triangles, facing +z. hard: Subirachs' cut planes; otherwise Gaudí's softer casts */
  const fig = (x, y, z, h, a = 0, hex = NEW, o = {}) => { if (far && !o.far) return; on(x, y, z, a, () => { const n = o.hard ? 4 : 6, w = h * (o.wide ?? .17); turn('plain', [[w, 0], [w * .8, h * .35], [w * .72, h * .62], [w * .86, h * .78], [w * .3, h * .85]], n, hex, PI / n, TAU + PI / n); orb('plain', h * .085, 0, h * .92, .02, hex, n, 1.2);
    if (o.wings) for (const s of [-1, 1]) { const q = [[s * w * .4, h * .8, -w * .6], [s * h * .34, h * 1.12, -w], [s * h * .3, h * .55, -w], [s * w * .5, h * .3, -w * .6]]; quad('plain', ...(s > 0 ? q : [q[0], q[3], q[2], q[1]]), hex); quad('plain', ...(s < 0 ? q : [q[0], q[3], q[2], q[1]]), hex); }
    if (o.horn) limb('plain', [0, h * .88, w * .5], [h * .1, h * 1.02, h * .62], h * .015, h * .05, hex, 4); if (o.arms) for (const s of [-1, 1]) limb('plain', [s * w * .8, h * .75, 0], [s * h * .3 * o.arms, h * (.75 + .25 * (o.up ?? 0)), w], h * .04, h * .03, hex, 4); }); };
  const BR = 0x8d5542, B2 = 0x7d4a3a, B3 = 0x99614c, ST = 0xb8a88c, SD = 0x94866e, TILE = 0xa8532c, G = far ? 'plain' : 'brick', H = 25, D = 4, extraB = [];
  // ---------- the body with the way through, footings, bands and cornice
  extraB.push(k.plate([[-14, 0], [-4.5, 0], ...k.archPts(9, 14.1, 'round', far ? 8 : 20).slice(2).reverse(), [4.5, 0], [14, 0], [14, H - 2], [-14, H - 2]].filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > .001), D * 2, BR));
  const band = (y, h, o, hex, slot = G) => { for (const s of [-1, 1]) bx(slot, 9.5 + o, h, D * 2 + o * 2, hex, s * (9.25 + o / 2), y, 0); };
  band(0, 1.2, .5, B2); band(1.2, .5, .3, B3); band(2.5, .3, .25, ST, 'stone'); band(3.9, .25, .15, B3); band(9.0, .35, .3, B3); band(9.35, .5, .16, 0xb98a55, 'plain'); band(9.85, .3, .3, B3); 
  for (const [y, h, o] of [[18.9, .35, .3], [22.7, .4, .35], [23.1, .35, .6], [24.3, .5, .85], [24.8, .3, 1.0]]) bx(G, 28 + o * 2, h, D * 2 + o * 2, y > 24 ? B3 : B2, 0, y, 0); bx(G, 27.6, 1.1, D * 2 + .5, BR, 0, 23.3, 0); bx('plain', 27, .1, 7.4, 0xa8604a, 0, 25.1, 0);
  const faces = f => { on(0, 0, 0, 0, () => f(1)); on(0, 0, 0, PI, () => f(-1)); };
  faces(side => {
    // archivolt of stone with the shields of the provinces, Barcelona's own at the top
    const n = far ? 10 : 40, z = D, p = (a, r, d) => [Math.cos(a) * r, 9.6 + Math.sin(a) * r, d]; for (let i = 0; i < n; i++) { const a = i / n * PI, b = (i + 1) / n * PI; quad('stone', p(a, 5.0, z + .35), p(a, 7.0, z + .35), p(b, 7.0, z + .35), p(b, 5.0, z + .35), i % 2 ? ST : SD); quad('stone', p(a, 7.0, z + .35), p(a, 7.1, z), p(b, 7.1, z), p(b, 7.0, z + .35), SD); quad('stone', p(b, 5.0, z + .35), p(b, 4.5, z), p(a, 4.5, z), p(a, 5.0, z + .35), SD, .8); if (far) continue; limb('stone', p(a, 4.95, z + .38), p(b, 4.95, z + .38), .13, .13, ST, 5); limb('stone', p(a, 6.95, z + .38), p(b, 6.95, z + .38), .15, .15, ST, 5); if (i % 2 === 0) { const m = (a + b) / 2; orb('stone', .42, ...p(m, 5.95, z + .4), ST, 6); limb('stone', p(m, 6.95, z + .5), p(m, 7.2, z + .5), .24, .16, ST, 5); } }
    // brick patterns in the spandrels and on the piers
    if (!far) { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const x = s * (5.3 + i * 1.05 + (j ? .5 : 0)), y = 16.1 + j * 1.35 - i * .1; if (Math.hypot(x, y - 9.6) < 7.7) continue; for (let q = 0; q < 4; q++) { const a = q * PI / 2, c = [Math.cos(a), Math.sin(a)], d = [Math.cos(a + PI / 2), Math.sin(a + PI / 2)]; limb('brick', [x + c[0] * .5, y + c[1] * .5, z + .05], [x + d[0] * .5, y + d[1] * .5, z + .05], .09, .09, B3, 4); } } 
      for (const s of [-1, 1]) for (let j = 0; j < 9; j++) bx('brick', 2.4, .12, .16, B3, s * 6.1, 4.6 + j * .5, z + .06, 'b'); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) rim(oval(.22, .22, 3.35, z + .02, 8).map(q => [q[0] + s * (5 + i * .55), q[1], q[2]]), .1, .1, B3);
      for (let i = 0; i < 44; i++) { const x = -13.8 + i * 27.6 / 43; if (Math.abs(x) > 7.9) continue; bx('brick', .26, .9, .5, B3, x, 23.4, z + .55); bx('brick', .3, .25, .8, B2, x, 24.1, z + .5); } for (let i = 0; i < 30; i++) bx('plain', .3, .3, .06, i % 2 ? 0xc99b52 : 0x5d7f7a, -7.3 + i * .505, 19.05, z + .36, 'b'); }
    // the long relief: figures in procession either side of the seated city
    bx('stone', 15.4, 3.1, .3, SD, 0, 19.35, z + .05); if (!far) { sheet('stone', Array.from({ length: 11 }, (_, i) => Array.from({ length: 61 }, (_, j) => { const x = -7.5 + j * .25, y = 19.5 + i * .285, e = Math.min(1, (7.5 - Math.abs(x)) * 2, i / 2, (10 - i) / 2); return [x, y, z + .22 + e * (.05 + .22 * noise(x * 2.1, y * 1.6, side + 3))]; })), ST, (i, j) => .82 + .3 * noise(j * .5, i * .6, side + 3)); for (let i = 0; i < 27; i++) { const x = -7.1 + i * .546; if (Math.abs(x) < .8) continue; fig(x, 19.55 + hash(i, 4) * .1, z + .5, 2.3 + hash(i, side + 5) * .45, -Math.sign(x) * .9, i % 3 ? ST : 0xc4b498, { arms: hash(i, 6) > .5 ? .9 : 0, up: hash(i, 8), wide: .19 }); } fig(0, 19.9, z + .7, 3.0, 0, 0xc4b498, { wide: .27, arms: .8, up: .4 }); bx('stone', 1.8, .5, .9, ST, 0, 19.4, z + .45); turn2(0, 18.2, z + .4); }
    // the arms of the city over the middle, held by two figures
    on(0, 25.1, 2.8, 0, () => { bx('stone', 3.4, .6, 1.6, ST, 0, 0, 0); turn('stone', [[.95, .6], [1.05, 1.6], [.85, 2.5], [.95, 2.7], [.2, 3.1], [.05, 3.6]], far ? 5 : 10, 0xc4b498); if (far) return; flat('stone', oval(.62, .85, 1.75, 1.08, 10), SD); for (const s of [-1, 1]) { fig(s * 1.35, .5, .2, 2.4, s * -.6, ST, { wings: 1, arms: .7, wide: .22 }); orb('stone', .4, s * 1.5, .75, .5, ST, 6); } });
  });
  function turn2(x, y, z) { on(x, y, z, 0, () => turn('stone', [[.05, 0], [.5, .5], [.85, 1], [.95, 1.2]], 8, ST, -PI / 2, PI / 2)); }
  // reliefs on the narrow ends
  if (!far) for (const s of [-1, 1]) on(0, 0, 0, s * PI / 2, () => { const z = 14; bx('stone', 4.6, 3.1, .3, SD, 0, 19.35, z + .05); for (let i = 0; i < 7; i++) fig(-1.9 + i * .63, 19.5, z + .35, 2.4 + hash(i, 12) * .4, 0, ST, { arms: .8, up: hash(i, 13) }); for (let j = 0; j < 9; j++) bx('brick', 3.6, .12, .16, B3, 0, 4.6 + j * .5, z + .06, 'b'); });
  // ---------- eight octagonal shafts with bats' wings on their capitals and turrets of glazed tile
  for (const sx of [-1, 1]) for (const x of [9.15, 13.1]) for (const sz of [-1, 1]) on(sx * x, 0, sz * 4.35, 0, () => { const n = 8, r = 1.2, a0 = PI / 8, t = (slot, pr, hex, m) => turn(slot, pr, n, hex, a0, TAU + a0, m);
    t(G, [[1.75, 0], [1.75, .9], [1.5, 1.6], [1.5, 2.4], [1.62, 2.5], [1.62, 2.8], [r, 3.1]], B2); t(G, [[r, 3.1], [r, 9.0]], BR); t(G, [[r + .2, 9.0], [r + .3, 9.15], [r + .12, 9.35]], B3); t('plain', [[r + .12, 9.35], [r + .12, 9.85]], 0xb98a55, i => i % 2 ? 1 : .85); t(G, [[r + .12, 9.85], [r + .3, 9.98], [r + .3, 10.15], [r, 10.4]], B3); t(G, [[r, 10.4], [r, 19]], BR);
    if (!far) for (let i = 0; i < n; i++) { const a = i * TAU / n, p = y => P(r * .99, a + a0, y); limb('brick', p(3.2), p(9), .11, .11, B3, 4); limb('brick', p(10.3), p(18.9), .11, .11, B3, 4); }
    t('stone', [[r, 18.9], [r + .3, 19.2], [r + .15, 19.5]], ST); t(G, [[r + .05, 19.5], [r + .1, 22.1]], B2); t(G, [[r + .1, 22.1], [1.75, 23.0], [1.9, 23.2], [1.9, 23.9]], B3, i => i % 2 ? .9 : 1.05); t('plain', [[1.94, 23.3], [1.94, 23.8]], 0xc09a5c, i => i % 2 ? 1 : .8); t(G, [[1.9, 23.9], [2.1, 24.2], [2.1, 24.9], [1.6, 25.1]], B3);
    if (!far) on(0, 0, 0, sz > 0 ? 0 : PI, () => { fig(0, 19.45, 1.35, 2.9, 0, ST, { wide: .2, arms: .9, up: 1 }); for (const s of [-1, 1]) { const w = [[s * .3, 21.6, 1.3], [s * 1.25, 22.9, 1.0], [s * 1.35, 21.6, .9], [s * .95, 20.6, 1.1], [s * .3, 20.3, 1.35]]; for (let i = 1; i < 4; i++) { tri('stone', w[0], w[i], w[i + 1], ST); tri('stone', w[0], w[i + 1], w[i], SD); } } });
    // lantern, ribbed dome, crown
    t('plain', [[1.45, 25.1], [1.4, 26.3]], 0x4a3328); if (!far) for (let i = 0; i < n; i++) limb('paint', P(1.5, a0 + i * TAU / n, 25.1), P(1.45, a0 + i * TAU / n, 26.4), .17, .15, 0xb5653a, 5); t('paint', [[1.75, 26.3], [1.75, 26.5], [1.55, 27.0], [1.15, 27.6], [.6, 28.05], [.42, 28.2]], TILE, (i, j) => .85 + .3 * ((i + j) % 2)); t('paint', [[.42, 28.2], [.55, 28.5], [.5, 28.7]], 0xb58a3a); for (let i = 0; i < (far ? 4 : 8); i++) { const a = i / (far ? 4 : 8) * TAU; limb('paint', P(.42, a, 28.6), P(.8, a, 29.5), .14, .1, 0x9a3a24, 4); if (!far) orb('paint', .15, ...P(.83, a, 29.6), 0xb5532c, 5); } });
  // soffit of the arch: coffers of brick
  if (!far) for (let i = 1; i < 14; i++) { const a = i / 14 * PI; limb('brick', [Math.cos(a) * 4.45, 9.6 + Math.sin(a) * 4.45, -D], [Math.cos(a) * 4.45, 9.6 + Math.sin(a) * 4.45, D], .14, .14, B3, 4); }
  const out = parts(); for (const g of extraB) { g.deleteAttribute('uv'); (out[G] ||= []).push(g); }
  const extra = []; for (const s of ['brick', 'stone', 'plain']) if (out[s]) { extra.push({ geo: out[s].length > 1 ? k.merge(out[s]) : out[s][0], mat: flood(k, s) }); delete out[s]; }
  return { joints: { site: { at: [OX, 0, OZ], rot: [0, A, 0], parts: out, extra } } };
}
