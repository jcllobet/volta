// Hotel W, the "Vela" (Ricardo Bofill, 2009): a glass sail of 26 floors and 98.8 m on the new harbour mouth, a glass block beside it
// and a long stone terrace towards the beach. The steep spine looks west, the belly out to sea.
const S = [[-25, 3.9], [-20.6, 7.2], [-12, 11.2], [-.5, 14.6], [4.4, 15.5], [11.6, 16.2], [20, 16.3], [26.9, 15.8], [34, 14.6]], N = [[-23.6, -5.4], [-16.2, -7.8], [-9.6, -8.6], [-2.1, -8.8], [7.8, -7.9], [14.9, -6.6], [24.9, -3.5], [30.2, -1.2], [36, 2.4]];
const BLOCK = [[-48.2, 16.1], [-13.2, 20.6], [-11, 12], [-24.4, 4.6], [-23.2, -5.8], [-8.6, -9.2], [-6.8, -18.8], [-43, -23.6]], BASE = [[-68, -75.1], [-43, -23.6], [-48.2, 16.1], [23.5, 25.4], [27.9, 15.6], [31.5, 15], [33.8, 9.5], [43.6, -11.1], [58.9, -50.3], [59.5, -58], [34.7, -61.4], [7.6, -67.5], [7.4, -65]];

export const meta = {
  id: 'hotel_w', name: 'Hotel Vela (W Barcelona)',
  about: "The first design was a glass sail 160 metres high; the tower that was built in the end is a good third lower.",
  kind: 'landmark', at: [41.3685, 2.1901], covers: [[[-69, -76], [-44, -23], [-49.5, 17], [24, 26.6], [32.5, 16], [45, -11], [60.5, -58.5], [35, -62.6], [7, -68.6]]],
};

export function build(k, detail) {
  // ---------- walls with real openings. Local frame: x along the wall, +z out of it, base at y = 0
  const { THREE, paint, box, cyl, lathe, prism, put, merge, shade, hash, copy } = k, far = detail > 0, PI = Math.PI, P = {};
  const card = (w, h, x = 0, y = 0, z = 0, hex = 0x26313a) => paint(new THREE.PlaneGeometry(w, h), hex, x, y, z);
  const add = (slot, g, at, ry = 0) => { const a = [g].flat(4).filter(Boolean); if (at || ry) put(a, { at: at || [0, 0, 0], rot: [0, ry, 0] }); (P[slot] ||= []).push(...a); };
  const flat = (R, y, hex, holes = []) => { const f = r => r.map(p => new THREE.Vector2(p[0], -p[1])), s = new THREE.Shape(f(R)); for (const h of holes) s.holes.push(new THREE.Path(f(h))); const g = new THREE.ShapeGeometry(s); g.rotateX(-PI / 2); return paint(g, hex, 0, y, 0); };
  const area = R => R.reduce((a, p, i) => { const q = R[(i + 1) % R.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0);
  const grow = (R, d) => { const n = R.length, s = area(R) > 0 ? 1 : -1, N = R.map((p, i) => { const q = R[(i + 1) % n], x = q[0] - p[0], z = q[1] - p[1], l = Math.hypot(x, z) || 1; return [s * z / l, -s * x / l]; }); return R.map((p, i) => { const u = N[(i + n - 1) % n], v = N[i], q = Math.max(1 + u[0] * v[0] + u[1] * v[1], .4); return [p[0] + (u[0] + v[0]) / q * d, p[1] + (u[1] + v[1]) / q * d]; }); };
  /** each side of an outline: f(length, i) builds it in the local frame as {slot: geometry}; it is laid on the side */
  const sides = (R, y, f) => { const s = area(R) > 0 ? 1 : -1; R.forEach((p, i) => { const q = R[(i + 1) % R.length], x = q[0] - p[0], z = q[1] - p[1], l = Math.hypot(x, z); if (l < .05) return; const o = f(l, i); if (!o) return; const ry = Math.atan2(s * z, -s * x); for (const t in o) add(t, o[t], [(p[0] + q[0]) / 2, y, (p[1] + q[1]) / 2], ry); }); };
  /** wall of width w and height h; rows [{y, h, w, n or step, rise, sill, head, balcony, bars, xs}] */
  const wall = (w, h, rows, { hex = 0xc9bda5, trim = 0xd6ccb8, slot = 'stone', frame = 0x3a3530, d = .4, pane = 0x26313a, edge = 1 } = {}) => {
    const o = { [slot]: [], plain: [], window: [], paint: [] }, holes = [];
    for (const r of rows) { const n = r.xs ? r.xs.length : r.n ?? Math.max(0, Math.floor((w - edge) / r.step)), st = r.n ? w / r.n : n ? (w - edge) / n : 0; for (let i = 0; i < n; i++) { const x = r.xs ? r.xs[i] : (i - (n - 1) / 2) * st; if (Math.abs(x) + r.w / 2 > w / 2 - .05) continue; holes.push({ x, y: r.y, w: r.w, h: r.h, rise: r.rise || 'flat' }); const top = r.y + r.h;
      o.window.push(card(r.w + .02, r.h + .02, x, r.y + r.h / 2, far ? .04 : -d + .03, pane)); if (far) continue;
      const m = r.mull ?? 2, t = r.tran ?? 1; for (let j = 0; m && j <= m; j++) o.paint.push(box(.07, r.h, .06, frame, x + (j / m - .5) * (r.w - .07), r.y + r.h / 2, -d + .07)); for (let j = 0; j <= t; j++) o.paint.push(box(r.w, .07, .06, frame, x, r.y + .04 + j / (t || 1) * (r.h - .08) * (j && j < t ? 1.15 : 1), -d + .07));
      if (r.sill) o.plain.push(box(r.w + .35, .14, .3, trim, x, r.y - .07, .08)); if (r.head) o.plain.push(box(r.w + .5, .2, .34, trim, x, top + .28, .12), box(r.w + .3, .18, .14, trim, x, top + .09, .04)); if (r.jamb) for (const s of [-1, 1]) o.plain.push(box(.2, r.h, .12, trim, x + s * (r.w / 2 + .1), r.y + r.h / 2, .04));
      if (r.balcony) { o.plain.push(box(r.w + .7, .16, .8, trim, x, r.y - .06, .38)); for (let j = 0, q = Math.ceil((r.w + .6) / .16); j <= q; j++) o.paint.push(box(.022, .95, .022, 0x1b1c1d, x + (j / q - .5) * (r.w + .6), r.y + .48, .74)); o.paint.push(box(r.w + .66, .045, .045, 0x1b1c1d, x, r.y + .98, .74)); } } }
    const g = far ? box(w, h, d, hex, 0, h / 2, -d / 2) : put(k.wallWith(w, h, d, hex, holes), { at: [0, 0, -d / 2] }); o[slot].push(g); return o;
  };
  /** the glass of office towers with fewer lamps on than usual */
  const quiet = (id, less = .66) => { const b = k.materials().curtain, m = b.clone(), was = b.onBeforeCompile; m.onBeforeCompile = (q, r) => { was?.call(b, q, r); q.fragmentShader = q.fragmentShader.replace('step(.42, h * .6 + r * .4)', `step(${less}, h * .6 + r * .4) * .7`); }; m.customProgramCacheKey = () => 'quiet-' + id; m.name = 'quiet-' + id; return m; };
  const band = (R, y, h, out, hex, slot = 'plain') => add(slot, prism(grow(R, out), y, y + h, hex, [grow(R, -.3)]));
  const X = y => { const T = [[0, 27.5], [15, 30], [35, 32.2], [55, 33.4], [71, 33.2], [78, 28.6], [84, 23.2], [90, 16], [94.5, 8.8], [97.4, 1.5], [98.8, -6]]; let i = 1; while (i < T.length - 1 && T[i][0] < y) i++; const [a, b] = [T[i - 1], T[i]]; return a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0]))); };
  const z = (L, x) => { let i = 1; while (i < L.length - 1 && L[i][0] < x) i++; const [a, b] = [L[i - 1], L[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
  const FH = 3.66, y0 = 6, ys = []; for (let y = y0; y < 71; y += far ? 11 : FH) ys.push(y); for (let y = 71; y < 98.7; y += far ? 4 : 1.55) ys.push(y); ys.push(98.8);
  const cols = far ? 6 : 14, ring = (y, e = 0) => { const x1 = X(y), xs = -25 + e, p = []; for (let i = 0; i <= cols; i++) { const x = xs + (x1 - xs - 1.3) * i / cols; p.push([x, y, z(S, Math.max(x, -25)) - e]); } const zs = z(S, x1 - 1.3), zn = z(N, x1 - 1.3); for (const t of [.25, .5, .75]) p.push([x1 + (t === .5 ? 0 : -.35), y, zs + (zn - zs) * t]); for (let i = 0; i <= cols; i++) { const x = x1 - 1.3 - (x1 - 1.3 + 23.6) * i / cols; p.push([x, y, z(N, Math.max(x, -23.6)) + e]); } return p; };
  const sail = k.skin(ys.map(y => ring(y)), 0x7d9cad, { closeU: true }); shade(sail, (x, y, q, c) => c.multiplyScalar(.82 + .3 * y / 99)); const glassSkin = quiet('w');
  // the edge of the sail: a rim over the curved top, the fins at two thirds of its height, the seam of the spine
  { const rim = s => { const L = s > 0 ? S : N, a = [], b = []; for (const y of ys.filter(v => v > 70)) { const x = X(y) - .6, q = z(L, Math.max(-24, x)); a.push([x + .5, y + .5, q + s * .25]); b.push([x - .6, y + .9, q + s * .25]); } return a; }; const A = rim(1), B = rim(-1), g = k.skin([B, A], 0xb9c4c8, { smooth: false }); add('metal', g); for (const L of [A, B]) for (let i = 0; i < L.length - 1; i++) add('metal', k.rod(L[i], L[i + 1], .28, 0xaab6ba, .28, far ? 4 : 6)); add('metal', k.rod(A[A.length - 1], [-25, 98.9, 3.9], .28, 0xaab6ba, .28, 5)); add('metal', k.rod(B[B.length - 1], [-23.6, 98.9, -5.4], .28, 0xaab6ba, .28, 5)); add('plain', prism([[-25, 3.9], [-20.6, 7.2], [-12, 11.2], [-6, 13], [-6, -8.7], [-16.2, -7.8], [-23.6, -5.4]], 98.2, 98.8, 0x8f999c)); }
  const fin = (y, x0, x1, dir) => { const a = X(y), R = dir > 0 ? [[a - 4, z(S, a - 4) + .5], [a - 1, z(S, a - 1) + 1.7], [a + 6.5, 9.5], [a + 6.8, 7.5], [a - .8, z(N, a - .8) - 1.5], [a - 4, z(N, a - 4) - .5]] : [[-24, 5.2], [-29.6, 1.4], [-29.4, -2.4], [-23, -6.6]]; add('metal', prism(R, y, y + .4, 0xc3cbcd)); };
  for (const y of [68, 71.4, 74.8]) fin(y, 0, 0, 1); for (const y of [83, 86.6, 90.2]) fin(y, 0, 0, -1);
  if (!far) { for (const L of [S, N]) for (let x = -22; x < 33; x += 2.75) { let top = 98; while (top > 8 && X(top) - 1 < x) top -= 1; if (top < 20) continue; add('metal', box(.09, top - y0, .12, 0x7f98a5, x, (top + y0) / 2, z(L, x) + (L === S ? .04 : -.04))); } for (const s of [0, 1]) add('metal', box(.35, 92, .35, 0x9fb0b7, s ? -23.7 : -25, 52, s ? -5.4 : 3.9)); }
  // the glass block at its foot, and the atrium roof
  const wallGlass = (R, y, h, hex) => { sides(R, y, l => { const o = { curtain: [card(l, h, 0, h / 2, 0)], metal: [] }; k.shade(o.curtain[0], (a, b, c, q) => q.set(hex)); if (!far) { const n = Math.max(1, Math.round(l / 2.7)); for (let i = 0; i <= n; i++) o.metal.push(box(.1, h, .16, 0x8aa0a8, (i / n - .5) * l, h / 2, .05)); for (let q = 3.66; q < h; q += 3.66) o.metal.push(box(l, .1, .12, 0x8aa0a8, 0, q, .05)); } return o; }); };
  wallGlass(BLOCK, 5.6, 21.2, 0x7fa3ac); add('metal', prism(BLOCK, 26.7, 27.3, 0xa9b4b6)); if (!far) for (let i = 0; i < 9; i++) add('metal', box(10.5, .3, .25, 0xc3cbcd, -30.5, 27.5, -9 + i * 1.95));
  // the terraces: pale stone, long steps up from the esplanade, a glazed floor below
  const p0 = [[-68, -75.1], [-43, -23.6], [-6.8, -18.8], [7.8, -8], [30, -1.4], [40.8, -11.5], [58.9, -50.3], [59.5, -58], [34.7, -61.4], [7.6, -67.5], [7.4, -65]], p1 = grow(BASE, 0);
  sides(BASE, 0, (l, i) => { const n = Math.max(1, Math.round(l / 4.2)); return wall(l, 5.8, l < 7 ? [] : [{ y: .5, h: 3.7, w: 3.2, n, mull: 2, tran: 1 }], { hex: 0xcfccc2, slot: 'plain', frame: 0x6d7a7e }); }); add('plain', prism(grow(BASE, -.35), 5.2, 5.75, 0xb9b5a9)); band(BASE, 5.6, .35, .35, 0xdad7cd);
  if (!far) { sides(p0, 5.9, l => l < 3 ? null : { clear: box(l, 1.05, .04, 0xbcd0d2, 0, .52, -.5), metal: box(l, .06, .08, 0xa7aeb0, 0, 1.08, -.5) }); for (let i = 0; i < 8; i++) add('plain', prism([[-66 + i * 9, -66 + i * 1.2], [-61 + i * 9, -65.4 + i * 1.2], [-61.4 + i * 9, -62.4 + i * 1.2], [-66.4 + i * 9, -63 + i * 1.2]].map(([a, b]) => [a + 14, b + 14]), 5.75, 6.3, 0xdedbd2)); }
  return { parts: P, extra: [{ geo: sail, mat: glassSkin }] };
}
