// Plaça de Catalunya, the centre of the 1929 layout by Francesc Nebot: the oval paving with the star, the two fountains and their
// terrace, the garden beds, the statues on plinths, the stepped Font dels Sis Putti, and Subirachs' monument to Francesc Macià (1991).
// Plan traced from the 25 cm orthophoto and OpenStreetMap. The trees belong to the map.
const G = .135, C = [3.25, -.74], MX = [[26.66, 3.083], [3.083, 28.25]];          // the paving is an ellipse: a unit circle through this matrix
const FONTS = [[-46.5, -31.6], [-14.4, -56.9]], MACIA = [8.55, 83.2], POND = [[2.6, 60.4], [13.9, 60.4], [11.8, 74.5], [5.5, 74.5]];
const MOUND = [[-11.5, 76.2], [9, 103.2], [27.8, 76.3], [18, 52.2], [-2.1, 52.5]];
const LAWN = [[-71.8, -43], [-73.7, -38.4], [-74, -36.1], [-73.4, -31.2], [-72.4, -27.9], [-70.6, -24], [-68.9, -22], [-66, -19.3], [-61, -16.6], [-33.2, -10.3], [-31.5, -10.2], [-29.9, -10.9], [-28.4, -12.3], [-26.6, -17.4], [-24.3, -21.8], [-20.7, -26.5], [-16.8, -29.6], [-10.4, -32.9], [-8.2, -33.5], [1.6, -34.3], [2.6, -34.7], [3.3, -35.5], [3.6, -36.8], [5.2, -54.5], [4.7, -61], [3.3, -67], [1.7, -69.9], [-.5, -72.2], [-3.7, -73.9], [-7.6, -75.2], [-11.4, -75.3], [-15.4, -74.5], [-20, -72.9], [-23.8, -70.8], [-28.5, -66.9], [-28.9, -66.1], [-26.4, -55.5], [-17.8, -47.5], [-32.4, -35.1], [-36.8, -33.6], [-42.2, -42.7], [-49.8, -46.5], [-56, -48.6], [-62, -49.3], [-67.5, -47]];
const BEDS = [
  [[18.3, -59.9], [16.2, -53.8], [26.9, -49.6], [32, -46.6], [36.8, -42.7], [37.9, -41], [39.9, -43.1], [35.3, -48], [22.4, -60.6], [20.4, -61]],
  [[11.3, -42.1], [16.4, -40.4], [20.7, -38.2], [25.4, -35], [29.9, -31], [29, -29.9], [28.5, -27.4], [30, -24.6], [26.4, -21.4], [23.6, -21.6], [18.1, -27.5], [14.1, -30.3], [12.8, -32], [11.8, -35], [10.9, -36.6]],
  [[36.9, -3.8], [35.6, -4.8], [33.9, -9], [29.5, -14.7], [29.8, -17.6], [33.3, -20.9], [35.8, -19.3], [38.8, -19.7], [41.4, -16.1], [43.5, -11.8], [45.9, -5.5], [38.2, -3.4]],
  [[-22.6, 13.6], [-26.2, 8.6], [-27, 6.6], [-27.8, 1.2], [-29, -.9], [-32.1, -1.7], [-38.2, -1.9], [-36.9, 6], [-35.2, 11.4], [-33, 16.1], [-30.2, 16.4], [-28, 18.5], [-23.4, 16.2]],
  [[-4, 31.3], [-9, 29.3], [-13.3, 26.2], [-18.5, 21.6], [-21.2, 20.7], [-25.2, 22.8], [-25, 27.7], [-19, 33.9], [-13.7, 37.9], [-6.5, 41.9], [-3.5, 34.1]],
  [[29.8, 26.5], [27.2, 26.7], [22.7, 29.9], [19.2, 31.6], [18.3, 34.6], [21.7, 41.4], [26.8, 38.9], [31, 36.3], [33.5, 34.2], [32.8, 31.5], [33.9, 29.3]],
  [[36.6, 10.8], [34.7, 17.1], [32.8, 20], [32.6, 22.4], [37, 25.3], [39.5, 23.5], [42.2, 23.4], [44.2, 19], [45.8, 14.5], [46.3, 10.1], [38.9, 9.4]]];
const HEDGES = [[[14, -49], [20.4, -46.3], [28.9, -41.4], [34.3, -37]], [[43.2, -25.6], [48, -18.9], [51, -12.7], [53, -7.4]], [[-45.1, -.9], [-44.4, 4.6], [-42.5, 12], [-38.4, 21]], [[-30.3, 32.8], [-25.2, 38.2], [-18.9, 42.9], [-8.7, 48.7]], [[24, 48.3], [31.5, 44.7], [38.6, 39.6]], [[53.6, 10.3], [52.8, 15.8], [50.7, 21.8], [48.8, 26.4]],
  [[-52.4, 2.5], [-51.2, 8], [-49.3, 14.6], [-46.2, 21.4]], [[30, 53.4], [37.4, 49.4], [42, 45.6]], [[-34.2, 39.6], [-29, 45], [-24, 49], [-19, 52]]];
const TERRACE = [[-36.76, -33.63, 2.2], [-29.53, -37.41, 2.5], [-24.12, -41.95, 2.5], [-17.82, -47.5, 2.2], [-49.82, -46.52, 5.4], [-26.41, -55.19, 5], [-28.42, -63.28, 4.6], [-42.24, -42.7, 5.6]];
const GROUPS = [[-52.3, .1, -1.5], [-45.1, 23.7, -1.1], [-35.1, 37.7, -.9], [17.6, -54.9, 2.7], [-10.9, 55.1, -.3], [27.3, 54.7, .45], [44.1, 43.9, .8], [54.8, 30.3, 1], [61, 10.6, 1.4], [59.1, -10.6, 1.8], [49.2, -29.5, 2.2], [38.2, -42.8, 2.4]];   // Girona, Montseny, Pescador, Barcelona on horseback, Treball, Saviesa, Pomona, Esperit popular, Lleida, Tarragona, Hercules, Montseny
const sq = (x, z, a) => [[x - a, z - a], [x + a, z - a], [x + a, z + a], [x - a, z + a]], ringAt = ([x, z], r, n = 20) => Array.from({ length: n }, (_, i) => [+(x + Math.cos(i / n * 6.2832) * r).toFixed(2), +(z + Math.sin(i / n * 6.2832) * r).toFixed(2)]);
const PUTTI = [[55.6, .3], [56.4, -2.6], [59, -3.6], [70, -5], [74.5, -5.3], [77, -3.2], [77.5, -.4], [76.3, 2.2], [73.5, 3.5], [58.8, 3.9], [56.4, 3]];

export const meta = {
  id: 'placa_catalunya', name: 'Plaça de Catalunya',
  about: "On this upside-down staircase the first three steps are Macià's years as president; the rough, unfinished end is the future.",
  kind: 'landmark', at: [41.3870, 2.1700],
  covers: [[[5.5, 79], [11.8, 79], [11.8, 87.4], [5.5, 87.4]]],
  solid: [...FONTS.map(c => ringAt(c, 10.6)), POND, sq(...MACIA, 2.6), PUTTI, ...TERRACE.map(p => sq(p[0], p[1], .7)), ...GROUPS.map(p => sq(p[0], p[1], 1.2))],
};

export function build(k, detail) {
  const { THREE, paint, box, cyl, lathe, prism, put, merge, shade, body, hash, ball, tube, copy } = k, far = detail > 0, PI = Math.PI, extra = [];
  const P = { plain: [], stone: [], cloth: [], leaf: [], water: [], metal: [], glow: [], matte: [] };
  const TAUPE = 0x9d948b, PINK = 0xc98f7c, WHITE = 0xe2dbcd, SLATE = 0x6b6e73, STAR = 0x7c7d78, MARBLE = 0xd6d0c4, TRAV = 0xc3b59b, KERB = 0xa8a195, GRASS = 0x3f4f27, WATER = 0x5f8f80;
  const flat = (ring, y, hex, holes = []) => { const f = r => r.map(p => new THREE.Vector2(p[0], -p[1])), s = new THREE.Shape(f(ring)); for (const h of holes) s.holes.push(new THREE.Path(f(h))); const g = new THREE.ShapeGeometry(s); g.rotateX(-PI / 2); return paint(g, hex, 0, y, 0); };
  const grow = (R, d) => { const n = R.length; let a = 0; R.forEach((p, i) => { const q = R[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; }); const s = a > 0 ? 1 : -1, N = R.map((p, i) => { const q = R[(i + 1) % n], x = q[0] - p[0], z = q[1] - p[1], l = Math.hypot(x, z) || 1; return [s * z / l, -s * x / l]; }); return R.map((p, i) => { const u = N[(i + n - 1) % n], v = N[i], q = Math.max(1 + u[0] * v[0] + u[1] * v[1], .5); return [p[0] + (u[0] + v[0]) / q * d, p[1] + (u[1] + v[1]) / q * d]; }); };
  const smooth = (R, n = 3) => { const c = new THREE.CatmullRomCurve3(R.map(p => new THREE.Vector3(p[0], 0, p[1])), true, 'centripetal'); return c.getPoints(R.length * n).slice(0, -1).map(p => [p.x, p.z]); };

  // ---------- the oval paving, drawn in the unit circle and laid out through MX. Everything lies in one plane, so nothing flickers
  const w = ([u, v]) => [C[0] + MX[0][0] * u + MX[0][1] * v, C[1] + MX[1][0] * u + MX[1][1] * v], px = ([x, y]) => [(x - 500) / 476.2, (y - 500) / 476.2];
  const circ = (r, n = far ? 40 : 96) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * 2 * PI) * r, Math.sin(i / n * 2 * PI) * r]);
  const pol = ([x, y]) => [Math.hypot(x, y), Math.atan2(y, x)];
  const panel = q => { const [a, b, c, d] = q.map(px).map(pol), arc = (p, s, n) => { let da = s[1] - p[1]; if (da > PI) da -= 2 * PI; if (da < -PI) da += 2 * PI; return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, r = p[0] + (s[0] - p[0]) * t, e = p[1] + da * t; return [Math.cos(e) * r, Math.sin(e) * r]; }); }; return [...arc(a, b, far ? 4 : 12), ...arc(c, d, far ? 2 : 5)]; };
  const panels = [[[408, 108], [150, 302], [328, 365], [412, 300]], [[782, 240], [470, 98], [487, 305], [628, 368]], [[885, 632], [824, 290], [665, 410], [690, 560]], [[605, 888], [855, 688], [678, 632], [588, 697]], [[218, 758], [525, 903], [516, 695], [376, 632]], [[112, 375], [180, 710], [345, 575], [312, 440]]].map(panel);
  const star = [[385, 350], [478, 430], [530, 358], [556, 432], [632, 400], [560, 474], [655, 503], [556, 535], [615, 650], [508, 560], [465, 640], [445, 562], [365, 605], [440, 522], [357, 497], [440, 462]].map(px);
  const dark = [[392, 360], [505, 455], [624, 405], [552, 497], [607, 638], [490, 547], [374, 600], [449, 490]].map(px);
  const on = (ring, hex, holes = []) => P.plain.push(flat(ring.map(w), G + .003, hex, holes.map(h => h.map(w))));
  on(circ(1), WHITE, [circ(.935)]); on(circ(.935), PINK, [...panels, star]); for (const p of panels) { const i = grow(p, -.052); on(p, WHITE, [i]); on(i, SLATE); } on(star, WHITE, [dark]); on(dark, STAR, [circ(.062, 18)]); on(circ(.062, 18), WHITE);

  // ---------- the ground of the square, kept just inside the kerbs of the map
  const edge = [[-94.5, -51.5], [-60, -69], [-22, -87.5], [-8, -92], [4, -90.5], [12, -84.5], [30, -64.5], [60, -33.5], [84, -7.5], [87.5, -2], [87.4, 5], [84, 12], [74, 27], [59, 47], [33, 85], [22, 101], [10, 108], [-2, 104], [-14, 88.5], [-31, 63.5], [-52, 35], [-73, 4.5], [-89, -17], [-96, -29], [-98, -42]];
  P.plain.push(flat(edge, G, TAUPE, [circ(1).map(w), LAWN, MOUND, PUTTI, ...BEDS]));

  // ---------- lawns and beds with a stone edging
  const bed = (R, hex, h = .13, r = .22) => { P.stone.push(prism(R, .02, G + h, KERB, [grow(R, -r)])); P.cloth.push(flat(grow(R, -r), G + h - .04, hex)); };
  bed(LAWN, GRASS); for (const b of BEDS) bed(b, 0x4a4a2c);
  const bush = (x, z, r, h, i) => { const hex = [0x2a3a1e, 0x324322, 0x26351e, 0x3b4a27][Math.floor(hash(i, 5) * 4)], n = far ? 5 : 9, rows = [[1, .02], [1.08, .4], [.95, .75], [.5, .97], [.04, 1]].map(([q, y], a) => Array.from({ length: n }, (_, j) => { const t = -j / n * 2 * PI, e = r * q * (.86 + hash(i * 9 + j, a) * .3); return [x + Math.cos(t) * e, G + y * h, z + Math.sin(t) * e]; })); return k.skin(rows, hex, { closeU: true }); };
  let id = 0; const inside = (R, x, z) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const [a, b] = R[i], [d, e] = R[j]; if (b > z !== e > z && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
  if (!far) for (const R of BEDS) { const X = R.map(p => p[0]), Z = R.map(p => p[1]); for (let i = 0; i < 26; i++) { const x = Math.min(...X) + hash(++id, 1) * (Math.max(...X) - Math.min(...X)), z = Math.min(...Z) + hash(id, 2) * (Math.max(...Z) - Math.min(...Z)); if (inside(grow(R, -.9), x, z)) P.cloth.push(bush(x, z, .45 + hash(id, 3) * .5, .5 + hash(id, 4) * .7, id)); } }
  for (const L of HEDGES) { const c = new THREE.CatmullRomCurve3(L.map(p => new THREE.Vector3(p[0], 0, p[1]))), n = Math.round(c.getLength() / (far ? 3 : .8)), pts = c.getSpacedPoints(n), rows = pts.map((p, i) => { const t = c.getTangentAt(i / n), s = [-t.z, t.x], j = (a, b) => (hash(i * 7 + a, id) - .5) * b; return [[-.72, 0], [-.78, .7], [-.62, 1.12], [0, 1.22], [.62, 1.12], [.78, .7], [.72, 0]].map(([o, y], a) => [p.x + s[0] * (o + j(a, .16)), G + y + (y ? j(a + 9, .12) : 0), p.z + s[1] * (o + j(a, .16))]); }); id++; P.cloth.push(shade(k.skin(rows, 0x2c3c20), (x, y, z, q) => q.multiplyScalar(.6 + .45 * Math.min(1, y) + (hash(Math.floor(x * 5), Math.floor(z * 5)) - .5) * .25))); const e = (q, o) => { const t = c.getTangentAt(q), p = c.getPointAt(q); return [p.x - t.z * o, p.z + t.x * o]; }; const m = 8, ring = [...Array.from({ length: m + 1 }, (_, i) => e(i / m, 1)), ...Array.from({ length: m + 1 }, (_, i) => e(1 - i / m, -1))]; P.stone.push(prism(ring, .02, G + .1, KERB)); }

  // ---------- figures: standing or seated, draped, in stone
  const figure = (h, i, hex, o = {}) => {
    if (far) { const y = o.sit ? .5 : .92, s = h / 1.78; return put(merge([lathe([[.02, 0], [.24, .02], [.17, y], [.2, y + .5], [.05, y + .62], [.11, y + .75], [.02, y + .94]].reverse(), hex, 5), ...(o.arm > .55 ? [k.rod([.18, y + .5, 0], [.3, y + 1, .1], .045, hex, .03, 3)] : [])]), { scale: s }); } const s = h / 1.78, m = hash(i, 11) > .5 ? 1 : -1, seg = far ? 5 : 9, L = [], b = (l, n = seg) => L.push(body(l.map(([x, y, z, r, q]) => ({ at: [x * m, y, z], r: q ? [r, q] : r })), hex, n));
    const sit = o.sit, hip = sit ? .5 : .92;
    if (o.drape) b([[0, 0, 0, .27, .24], [.02, .3, .02, .23, .2], [0, .7, .02, .2, .16], [0, hip + .05, 0, .19, .14]]);
    else if (sit) for (const q of [-1, 1]) b([[q * .11, .02, .42, .05], [q * .11, .3, .44, .062], [q * .12, .5, .4, .08], [q * .1, .53, .1, .095], [q * .07, .5, 0, .1]]);
    else { b([[.1, 0, .06, .05, .07], [.1, .08, 0, .045], [.11, .32, .03, .062], [.1, .5, .05, .058], [.09, .72, .02, .085], [.07, hip, 0, .1]]); b([[-.12, 0, .12, .05, .07], [-.12, .08, .06, .045], [-.14, .32, .1, .06], [-.12, .5, .13, .058], [-.1, .72, .06, .085], [-.06, hip, 0, .1]]); }
    b([[0, hip - .06, 0, .15, .12], [0, hip + .06, 0, .165, .13], [.01, hip + .22, .01, .135, .1], [.01, hip + .42, 0, .175, .12], [0, hip + .53, -.01, .16, .1], [0, hip + .6, 0, .055], [0, hip + .68, .01, .05]]);
    L.push(paint(new THREE.SphereGeometry(.105, far ? 6 : 12, far ? 4 : 9), hex, 0, hip + .79, .02), paint(new THREE.SphereGeometry(.09, far ? 5 : 9, far ? 4 : 7), hex, 0, hip + .83, -.05));
    const up = o.arm ?? hash(i, 12); if (up > .55) b([[.18, hip + .5, 0, .05], [.36, hip + .66, .04, .045], [.3, hip + .95, .1, .036], [.24, hip + 1.05, .12, .03]], 6); else b([[.18, hip + .5, 0, .05], [.27, hip + .25, .06, .043], [.16, hip + .1, .24, .036], [.05, hip + .12, .28, .03]], 6);
    b([[-.18, hip + .5, 0, .05], [-.29, hip + .24, .02, .043], [-.26, hip - .02, .1, .036], [-.24, hip - .1, .14, .03]], 6);
    if (o.cloth) b([[-.24, hip - .1, .1, .06, .03], [-.27, hip - .4, .06, .09, .05], [-.25, .3, .02, .1, .06], [-.24, 0, 0, .14, .09]], 6);
    return put(merge(L), { scale: s });
  };
  const at = (g, x, y, z, ry = 0) => put(g, { at: [x, y, z], rot: [0, ry, 0] });
  const plinth = (x, z, a, h, hex = 0xb9b1a2, ry = 0) => P.stone.push(at(merge([box(a * 2.5, .22, a * 2.5, hex, 0, .11), box(a * 2.2, .14, a * 2.2, hex, 0, .29), box(a * 1.9, h - .62, a * 1.9, hex, 0, h / 2 + .05), box(a * 2.1, .1, a * 2.1, hex, 0, h - .21), box(a * 2.35, .16, a * 2.35, hex, 0, h - .08)]), x, G, z, ry));
  TERRACE.forEach(([x, z, a], i) => { plinth(x, z, .52, 1.35, 0xb7ae9f, a); P.plain.push(at(figure(2.15, i, MARBLE, { drape: i % 4 === 1, cloth: i % 2 === 0, sit: i === 4 }), x, G + 1.35, z, a)); if (i === 4) P.plain.push(at(box(.7, .75, .55, MARBLE, 0, .3, -.2), x, G + 1.35, z, a)); });
  GROUPS.forEach(([x, z, a], i) => {                                                  // the big allegories by the ways in: on tall pedestals, bronze and stone in turn
    plinth(x, z, .95, 2.9, 0xada493, a); const br = i % 3 === 0, hex = br ? 0x3e463c : 0xc7bfae, L = [at(figure(2.5, i + 20, hex, { drape: i % 2, cloth: 1, arm: .9 }), .1, 0, -.1), at(figure(2.1, i + 40, hex, { sit: 1, cloth: 1 }), i % 2 ? .62 : -.62, 0, .1, i % 2 ? .5 : -.5), box(1.5, .5, 1, hex, 0, .2, -.2)];
    if (i === 3) L.push(body([{ at: [0, 1.5, -.75], r: [.3, .36] }, { at: [0, 1.5, -.1], r: [.33, .4] }, { at: [0, 1.6, .55], r: [.27, .36] }, { at: [0, 2.05, .9], r: [.15, .24] }, { at: [0, 2.35, 1.02], r: [.12, .17] }, { at: [0, 2.15, 1.36], r: [.07, .09] }], hex, far ? 6 : 10), ...[[-.2, -.6], [.2, -.6], [-.2, .55], [.2, .55]].map(([p, q]) => body([{ at: [p, 0, q], r: .07 }, { at: [p, .6, q + .06], r: .08 }, { at: [p, 1.4, q], r: .15 }], hex, 6)));
    P[br ? 'metal' : 'plain'].push(at(merge(L), x, G + 2.9, z, a));
  });

  // ---------- the twin fountains
  const jet = (x, z, y0, h, lean, dir, r = .05, hex = 0xe8f2f0) => { const n = far ? 3 : 7, L = []; for (let i = 0; i <= n; i++) { const t = i / n, d = lean * t; L.push([x + Math.cos(dir) * d, y0 + h * 4 * (lean ? t * (1 - t) : t / 4), z + Math.sin(dir) * d]); } return tube(L, r, hex, n, far ? 3 : 4); };
  for (const [x, z] of FONTS) {
    const s = far ? 28 : 64, wall = lathe([[10.7, 0], [10.7, .12], [10.55, .16], [10.5, .5], [10.68, .54], [10.68, .68], [9.72, .68], [9.72, .5], [9.85, .46], [9.85, .1]], 0xc4bcab, s, x, G, z); P.stone.push(wall);
    P.plain.push(cyl(9.9, 9.9, .06, 0x6f9484, s, x, G + .1, z)); P.water.push(put(flat(circ(9.86, s), 0, WATER), { at: [x, G + .5, z] }));
    P.stone.push(lathe([[2.5, .1], [2.5, .62], [2.62, .66], [2.62, .78], [2.2, .8], [.01, .72]], 0xb9b2a2, far ? 12 : 32, x, G, z));
    for (let i = 0, n = far ? 10 : 40; i < n; i++) { const a = i / n * 2 * PI; P.water.push(jet(x + Math.cos(a) * 8.6, z + Math.sin(a) * 8.6, G + .5, 1.5, 4.6, a + PI, .035)); if (!far && i % 4 === 0) P.metal.push(cyl(.05, .07, .2, 0x4b4d48, 6, x + Math.cos(a) * 8.6, G + .52, z + Math.sin(a) * 8.6)); }
    for (let i = 0, n = far ? 8 : 26; i < n; i++) { const a = i * 2.39996, r = .3 + 1.5 * Math.sqrt(i / n); P[i % 4 ? 'water' : 'glow'].push(jet(x + Math.cos(a) * r, z + Math.sin(a) * r, G + .7, 4.4 - r * 1.5 + hash(i, 6) * .5, .5 + r * .5, a, far ? .09 : .05, i % 4 ? 0xe8f2f0 : 0x9fb8b2)); }
    for (let i = 0, n = far ? 4 : 12; i < n; i++) { const a = i * 2.39996, r = .5 * Math.sqrt(i / n); P[i % 3 ? 'water' : 'glow'].push(lathe([[.05, 0], [.07, 2.4], [.1, 3.9], [.02, 4.5 + hash(i, 7) * .7]], 0xf2f8f6, 4, x + Math.cos(a) * r, G + .7, z + Math.sin(a) * r)); }
    P.water.push(lathe([[1.9, 0], [1.3, .18], [.6, .34], [.02, .4]], 0xe6f0ee, far ? 6 : 14, x, G + .74, z));
    for (let i = 0, n = far ? 8 : 20; i < n; i++) { const a = (i + .5) / n * 2 * PI; P.glow.push(cyl(.11, .11, .05, 0xcfe6df, 8, x + Math.cos(a) * 3.3, G + .5, z + Math.sin(a) * 3.3)); }
    for (const a of [.55, 2.3]) { const X = x + Math.cos(a) * 10.6, Z = z + Math.sin(a) * 10.6, ry = -a - PI / 2; P.stone.push(at(box(1.9, .95, 1.3, 0xbdb5a5, 0, .47), X, G, Z, ry)); P.metal.push(at(merge([body([{ at: [-.8, .5, 0], r: [.05, .22] }, { at: [-.5, .25, 0], r: [.12, .16] }, { at: [0, .3, 0], r: [.24, .27] }, { at: [.5, .33, 0], r: [.25, .28] }, { at: [.8, .3, 0], r: [.12, .15] }], 0x46513f, far ? 5 : 10), at(figure(1.05, 60 + a, 0x46513f, { sit: 1, arm: .9 }), 0, .38, -.12, PI / 2)]), X, G + .95, Z, ry)); }
  }
  // the terrace between them, with the stairs down to the trains
  P.plain.push(flat([[-47, -48], [-41.6, -52.6], [-31.5, -47.6], [-29, -57], [-18.4, -47.2], [-32.4, -35.4], [-36.4, -37.6], [-42.2, -42.6]], G + .003, 0xb3aba0));
  for (const [a, b] of [[[-42, -52], [-34.5, -58.6]], [[-39, -47.6], [-31.4, -54.6]], [[-34.5, -58.6], [-31.4, -54.6]]]) { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), ry = -Math.atan2(dz, dx); P.stone.push(at(merge([box(l + .3, .95, .3, 0xcac3b5, 0, .47), box(l + .4, .1, .42, 0xd8d2c5, 0, .98)]), (a[0] + b[0]) / 2, G, (a[1] + b[1]) / 2, ry)); }
  P.matte.push(flat([[-42, -52], [-34.5, -58.6], [-31.4, -54.6], [-39, -47.6]], G + .006, 0x17181a));
  if (!far) for (let i = 0; i < 7; i++) { const t = i / 14 + .02; P.stone.push(at(box(.34, .03, 5, 0x8d877c - i * 0x0c0c0c, 0, .015), -40.5 + 7.6 * t, G + .006, -49.8 - 6.8 * t, .73)); }

  // ---------- Font dels Sis Putti: basins stepping down towards the oval
  { const z0 = -.4, step = (R, y, hex) => { P.stone.push(prism(R, .02, G + y, 0xd3ccbd, [grow(R, -.45)])); P.plain.push(flat(grow(R, -.45), G + y - .32, hex)); P.water.push(flat(grow(R, -.45), G + y - .12, 0x7aa394)); };
    P.stone.push(prism(PUTTI, .02, G + .25, 0xc6beae)); step([[56.2, .3], [57, -2.3], [59.2, -3.1], [59.2, 3.5], [57, 2.8]], .5, 0x7f9a8c); step([[59.3, -3.4], [62.4, -3.8], [62.4, 3.6], [59.3, 3.6]], .82, 0x7f9a8c); step([[62.5, -4], [70.4, -4.7], [70.4, 3.5], [62.5, 3.6]], 1.14, 0x7f9a8c); step([[70.5, -4.8], [74.3, -4.9], [76.6, -3], [77, -.4], [75.9, 2], [73.4, 3.1], [70.5, 3.4]], 1.46, 0x7f9a8c);
    for (const [x, y, d] of [[59.25, .7, .28], [62.45, 1.02, .28], [70.45, 1.34, .28]]) P.water.push(put(paint(new THREE.PlaneGeometry(5.6, d + .06), 0xdfeceb), { at: [x - .12, G + y - d / 2, z0], rot: [0, -PI / 2, 0] }));
    for (let i = 0; i < 6; i++) { const x = i < 2 ? 60.8 : i < 4 ? 66.5 : 73.2, z = z0 + (i % 2 ? 2.2 : -2.2), y = i < 2 ? .6 : i < 4 ? .92 : 1.24; P.stone.push(cyl(.34, .42, .5, 0xc9c2b3, far ? 6 : 12, x, G + y + .1, z)); P.plain.push(at(figure(1.15, 80 + i, MARBLE, { arm: .9 }), x, G + y + .35, z, -PI / 2)); }
    P.water.push(lathe([[.1, 0], [.14, 1.2], [.2, 1.9], [.02, 2.3]], 0xeef5f3, 8, 66.5, G + 1.05, z0)); }

  // ---------- the mound of cobbles, the pool with the Goddess, and the monument to Macià
  P.stone.push(prism(MOUND, .02, G + .42, 0x8f8c86, [grow(MOUND, -1.15)])); const IN = grow(MOUND, -1.15), hole = grow(POND, .55);
  P.stone.push(flat(IN, G + .3, 0x8b8069, [hole])); if (!far) for (let i = 0; i < 17; i++) { const s = grow(MOUND, -1.6 - i * .62); if (i < 9) P.cloth.push(flat(s, G + .304, 0x4d4f3a, [grow(s, -.09), hole].slice(0, 1))); }
  P.stone.push(prism(hole, .1, G + .5, 0x9b978f, [POND])); P.plain.push(flat(POND, G + .1, 0x3f5148)); P.water.push(flat(POND, G + .4, 0x3b5a50));
  P.stone.push(box(1.1, .5, 1.1, 0xc9c2b3, 8.52, G + .5, 64.3)); P.plain.push(at(k.merge([figure(1.9, 91, 0xe0dace, { sit: 1, arm: .2 }), box(.8, .5, .8, 0xd8d1c4, 0, .22, -.15)]), 8.52, G + .74, 64.3, PI));
  const base = G + .3;                                       // the lower block: rough travertine boards, wider at the foot; the upper block: a staircase upside down
  { const [mx, mz] = MACIA, L = [], hb = 5.1, n = far ? 1 : 34, hw = y => 2.02 - .62 * (y / hb), front = y => 1.95 - .85 * y / hb, back = y => -1.55 + .3 * y / hb;
    for (let i = 0; i < n; i++) { const y0 = i / n * hb, y1 = (i + 1) / n * hb, smoothTop = y0 > 3.7, j = smoothTop || far ? 0 : (hash(i, 31) - .5) * .09, t = .86 + hash(i, 32) * .2, a = hw(y0) + j, z0 = back(y0) - j, z1 = front(y0) + j; const ring = [[-a, z0], [a, z0], [a, z1], [-a, z1]]; const g = prism(ring, y0, y1, TRAV); if (!far) shade(g, (x, y, z, c) => c.multiplyScalar(t * (smoothTop ? 1.05 : 1))); L.push(g); }
    const top = 8.9, st = 6, h0 = 4.5, dh = (top - .35 - h0) / st;                    // six steps come out over the front, the sides follow
    for (let i = 0; i < st; i++) { const y0 = h0 + i * dh, f = .95 + i * .38, a = 1.44 + i * .075, b = -1.5 - Math.min(i, 4) * .37; L.push(prism([[-a, b], [a, b], [a, f], [-a, f]], y0, y0 + dh, 0xc8bba3)); if (!far) L.push(prism([[-a + .02, f - .34], [a - .02, f - .34], [a - .02, f - .001], [-a + .02, f - .001]], y0 - .004, y0 + .001, 0x6d6453)); }
    { const m = far ? 3 : 12, a = 1.83, R = []; for (let i = 0; i <= m; i++) R.push(Array.from({ length: m + 1 }, (_, j) => [-a + 2 * a * i / m, top - .35 + (i && j && i < m && j < m ? .2 + hash(i, j) * .22 : .02), -2.97 + 5.78 * j / m])); L.push(put(k.skin(R, 0x9d9380, { smooth: false }), {})); }
    P.plain.push(at(merge(L), mx, base, mz));
    P.metal.push(at(merge([box(.72, 1.75, .6, 0x4c5046, 0, .87), box(.62, .95, .3, 0x4c5046, 0, 2.15, -.16), body([{ at: [0, 1.72, .12], r: [.3, .17] }, { at: [0, 1.9, .12], r: [.27, .15] }, { at: [0, 2.03, .12], r: [.1, .1] }, { at: [0, 2.14, .14], r: [.09, .1] }], 0x545a4d, 10), paint(new THREE.SphereGeometry(.16, 14, 10).scale(.88, 1.15, 1), 0x545a4d, 0, 2.28, .15), box(.17, .035, .05, 0x3a3f36, 0, 2.21, .31), box(.04, .08, .06, 0x545a4d, 0, 2.27, .32)]), mx + 1.95, base, mz + 2.45, .1));
    if (!far) extra.push(k.decal(put(k.card(2.3, 1.3), { at: [mx, base + 4.0, mz + 1.95 - .85 * 4.0 / hb + .035], rot: [-.165, 0, 0] }), 512, 290, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#6b5f4b'; c.textAlign = 'center'; c.font = `600 74px 'Trajan Pro', Georgia, serif`; c.fillText('CATALUNYA', W / 2, 78, W * .94); c.font = `600 62px 'Trajan Pro', Georgia, serif`; c.fillText('A', W / 2, 138); c.fillText('FRANCESC', W / 2, 200, W * .9); c.fillText('MACIÀ', W / 2, 268); }, { clear: true, key: 'macia', rough: .9 }));
  }
  return { parts: P, extra };
}
