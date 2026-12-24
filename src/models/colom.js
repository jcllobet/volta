// Mirador de Colom, Gaietà Buïgas, 1888: a round base with four flights of steps and eight lions, a drum with bronze reliefs,
// an octagon with four buttresses, an iron column with a lift inside, and the navigator, who points out to sea.
// Own frame: +z looks down the line of the Rambla to the harbour.
const TURN = .478, ring = (r, n) => Array.from({ length: n }, (_, i) => [+(Math.cos(i / n * 2 * Math.PI) * r).toFixed(2), +(Math.sin(i / n * 2 * Math.PI) * r).toFixed(2)]);

export const meta = {
  id: 'colom', name: 'Mirador de Colom',
  about: 'Columbus is said to show the way to America, but his finger points the other way, south over the Mediterranean.',
  kind: 'landmark',
  at: [41.3758, 2.17777],
  covers: [ring(14.4, 20)],
  solid: [ring(14, 20)],
};

/** Shapes for old stone: arches, windows with tracery, pinnacles, figures. Everything faces +z with its foot at 0,0. */
function masonry(k, far) {
  const { THREE, box, plate, lathe, paint, put } = k, V = (...p) => new THREE.Vector3(...p);
  /** outline of an arched opening w wide and h high; r = rise of the arch: w / 2 is round, more is pointed, less is a flat ellipse */
  const arch = (w, h, r = w * .866, n = far ? 3 : 7) => { const a = w / 2, q = (r * r - a * a) / (2 * a), R = a + q, t = Math.atan2(r, q), p = [[-a, 0], [a, 0]], at = i => r < a - .001 ? [Math.cos(i / n * Math.PI / 2) * a, h - r + Math.sin(i / n * Math.PI / 2) * r] : [Math.cos(i / n * t) * R - q, h - r + Math.sin(i / n * t) * R]; for (let i = 0; i <= n; i++) p.push(at(i)); for (let i = n - 1; i >= 0; i--) { const [x, y] = at(i); p.push([-x, y]); } return p; };
  const move = (pts, x, y) => pts.map(p => [p[0] + x, p[1] + y]);
  const flat = (pts, hex, x = 0, y = 0, z = 0) => paint(new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p)))), hex, x, y, z);
  const band = (w, h, t, d, hex, r = w * .866, n) => { const O = arch(w + 2 * t, h + t, r + t, n), I = arch(w, h, r, n); return plate([...O.slice(1), O[0], I[0], ...I.slice(1).reverse()], d, hex); };
  const knob = (r, hex, x = 0, y = 0, z = 0) => paint(new THREE.OctahedronGeometry(r, 0), hex, x, y, z);
  const rod = (a, b, r, hex, n = 5, r2 = r) => { const A = V(...a), d = V(...b).sub(A), g = new THREE.CylinderGeometry(r2, r, d.length(), n, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); const m = A.addScaledVector(d, .5); return paint(g, hex, m.x, m.y, m.z); };
  const ringPts = (r, n = 6, x = 0, y = 0, a0 = 0) => Array.from({ length: n }, (_, i) => [x + Math.cos(a0 + i / n * 2 * Math.PI) * r, y + Math.sin(a0 + i / n * 2 * Math.PI) * r]);
  /** glass, frame, mullions and tracery; the glass lies `deep` behind z = 0 */
  const win = (w, h, hex, { r = w * .866, lights = 2, deep = .35, t = .16, glass = 0x2b3640, hood = 0 } = {}) => {
    const st = [], gl = [flat(arch(w, h, r), glass, 0, 0, -deep)], s = h - r; if (far) return { stone: [], glass: gl };
    st.push(put(band(w - t, h - t / 2, t, .22, hex, r), { at: [0, 0, -deep + .12] })); if (hood) st.push(put(band(w + .25, h + .12, hood, .3, hex, r + .12), { at: [0, 0, .1] }));
    const lw = w / lights; for (let i = 1; i < lights; i++) st.push(box(t * .7, s + lw * .3, .14, hex, -w / 2 + lw * i, (s + lw * .3) / 2, -deep + .1));
    for (let i = 0; i < lights; i++) st.push(put(band(lw - t * .6, s + lw * .42, t * .5, .12, hex, lw * .62, 4), { at: [-w / 2 + lw * (i + .5), 0, -deep + .1] }));
    const hub = (R, x, y) => st.push(paint(new THREE.TorusGeometry(R, t * .42, 4, 10), hex, x, y, -deep + .1)); hub(w * .19, 0, s + r * .55); if (lights > 2) { hub(w * .12, -w * .24, s + r * .3); hub(w * .12, w * .24, s + r * .3); }
    st.push(box(w + .3, .16, .4, hex, 0, -.08, 0)); return { stone: st, glass: gl };
  };
  /** pinnacle: square shaft, four small gables, crocketed spike */
  const pinn = (w, h, hex, n = 4) => { const s = h * .42, o = [box(w, s, w, hex, 0, s / 2, 0), k.spire(w * .46, s, h, hex, 4)]; if (far) return o; for (let i = 0; i < 4; i++) { o.push(put(plate([[-w * .56, 0], [w * .56, 0], [0, w * 1.25]], .08, hex), { at: [Math.sin(i * Math.PI / 2) * w * .5, s - w * .15, Math.cos(i * Math.PI / 2) * w * .5], rot: [0, i * Math.PI / 2, 0] })); const a = Math.PI / 4 + i * Math.PI / 2; for (let j = 0; j < n; j++) { const f = (j + .6) / (n + .4), R = w * .62 * (1 - f) + .05; o.push(knob(w * .13, hex, Math.sin(a) * R, s + (h - s) * f, Math.cos(a) * R)); } } o.push(knob(w * .2, hex, 0, h, 0)); return o; };
  /** crocketed gable over an opening, w wide, h high; hole = outline cut out of it */
  const gable = (w, h, d, hex, holes = [], n = 5) => { const o = [plate([[-w / 2, 0], [w / 2, 0], [0, h]], d, hex, holes)]; if (!far) for (const s of [-1, 1]) { o.push(put(box(.16, Math.hypot(w / 2, h), d + .16, hex), { at: [s * w / 4, h / 2, 0], rot: [0, 0, s * Math.atan2(w / 2, h)] })); for (let i = 0; i < n; i++) { const f = (i + .7) / (n + .3); o.push(knob(.17, hex, s * (w / 2 * (1 - f) + .13), h * f + .08, 0)); } } return o; };
  /** robed figure */
  const fig = (h, hex, x = 0, y = 0, z = 0) => far ? [box(h * .24, h, h * .2, hex, x, y + h / 2, z)] : [put(paint(new THREE.LatheGeometry([[.15, 0], [.13, .06], [.115, .35], [.105, .56], [.135, .72], [.14, .79], [.085, .835], [.05, .85], [.05, .87], [.066, .905], [.062, .955], [.03, .995], [0, 1]].map(p => new THREE.Vector2(p[0] * h, p[1] * h)), 8), hex), { at: [x, y, z], scale: [1, 1, .72] }), put(box(h * .2, h * .055, h * .07, hex), { at: [x + h * .02, y + h * .63, z + h * .1], rot: [0, 0, .3] }), box(h * .05, h * .5, h * .04, hex, x - h * .06, y + h * .27, z + h * .075)];
  /** pierced parapet along x */
  const parapet = (len, h, hex, step = 1) => { const n = Math.max(1, Math.round(len / step)), holes = far ? [] : Array.from({ length: n }, (_, i) => ringPts(h * .27, 6, (i - (n - 1) / 2) * len / n, h * .48)); return [plate([[-len / 2, 0], [len / 2, 0], [len / 2, h], [-len / 2, h]], .16, hex, holes), box(len, .14, .4, hex, 0, h, 0), box(len, .16, .34, hex, 0, .08, 0)]; };
  const corbels = (len, hex, step = .6) => far ? [box(len, .5, .3, hex, 0, -.05, .1)] : [box(len, .22, .5, hex, 0, .11, .18), ...Array.from({ length: Math.floor(len / step) }, (_, i) => box(.24, .32, .34, hex, (i - (Math.floor(len / step) - 1) / 2) * step, -.16, .14))];
  /** openwork spire on n sides, foot radius r at y0, r2 at y1 */
  const lace = (r, y0, y1, hex, { n = 8, r2 = .3, rows = 7, crockets = 9, size = .2 } = {}) => {
    const c = Math.cos(Math.PI / n), s = Math.sin(Math.PI / n), H = y1 - y0, lean = Math.atan2((r - r2) * c, H), L = Math.hypot(H, (r - r2) * c), hw = f => (r + (r2 - r) * f) * s, holes = []; if (!far) for (let i = 0; i < rows; i++) { const f = (i + .55) / (rows + .4), q = Math.min(hw(f) * .72, L / rows * .4); if (q > .07) holes.push(ringPts(q, 6, 0, f * L)); }
    const o = k.around(n, r * c, () => put(plate([[-hw(0), 0], [hw(0), 0], [hw(1), L], [-hw(1), L]], .14, hex, holes.map(p => p.map(q => [...q]))), { rot: [-lean, 0, 0], at: [0, y0, 0] })); if (far) return o;
    for (let i = 0; i < n; i++) { const a = (i + .5) / n * 2 * Math.PI, S = Math.sin(a), C = Math.cos(a); o.push(rod([S * r, y0, C * r], [S * r2, y1, C * r2], size * .6, hex, 4, size * .4)); for (let j = 0; j < crockets; j++) { const f = (j + .5) / crockets, R = r + (r2 - r) * f + size * .7; o.push(knob(size, hex, S * R, y0 + H * f, C * R)); } } return o; };
  return { arch, move, flat, band, knob, rod, ringPts, win, pinn, gable, fig, parapet, corbels, lace };
}

// floodlight after dark: warm, strongest low on the walls and again on the crown
const lit = {};
function flood(k, slot, name, code) {
  if (lit[slot]) return lit[slot]; const base = k.materials()[slot], m = lit[slot] = base.clone(), was = base.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { was?.call(base, s, r); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if (uNight > .01) { vec3 N = normalize(kN); float y = kP.y, e = ${code}; totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .78, .5) * e * clamp(.9 - .5 * N.y, .3, 1.2) * uNight; }`); };
  m.customProgramCacheKey = () => name + '-' + slot; m.name = name + '-' + slot; return m;
}

export function build(k, detail) {
  const { THREE, box, cyl, lathe, plate, put, paint, body, hash, spire, around, prism } = k, far = detail > 0, PI = Math.PI;
  const { knob, rod, fig, band, flat } = masonry(k, far);
  const P = { stone: [], plain: [], metal: [], paint: [], glass: [], gold: [], glow: [] };
  const S0 = 0xa89a85, S1 = 0xb8ab97, S2 = 0x968974, PALE = 0xbdb4a3, GREEN = 0x474b42, DARK = 0x262829, RED = 0x4a322d, RED2 = 0x573a33, LION = 0x1d1f20;
  const add = (slot, g, at = [0, 0, 0], ry = 0) => { const a = [g].flat(4).filter(Boolean); if (at[0] || at[1] || at[2] || ry) put(a, { at, rot: [0, ry, 0] }); P[slot].push(...a); };
  const turn = (n, a0, f) => { for (let i = 0; i < n; i++) f(a0 + i / n * 2 * PI, i); };
  const seg = far ? 24 : 72;

  // ---------- round base, one metre, cut by four flights of steps on the axes
  { const R = 13.9, gap = Math.asin(3 / R); turn(4, PI / 4, a => { const n = far ? 5 : 12, w = PI / 4 - gap, o = []; for (let i = 0; i <= n; i++) { const b = -w + 2 * w * i / n; o.push([Math.sin(b) * R, Math.cos(b) * R]); } const inner = [[Math.sin(w) * 9, Math.cos(w) * 9], [-Math.sin(w) * 9, Math.cos(w) * 9]]; add('stone', prism([...o, ...inner], 0, .82, S0), [0, 0, 0], a); add('stone', prism([...o.map(([x, z]) => [x * 1.012, z * 1.012]), ...inner], .82, 1, S1), [0, 0, 0], a); });
    turn(4, 0, a => { for (let i = 0; i < 6; i++) add('stone', box(6.1, 1 / 6 + .01, 5 - i * .42, i % 2 ? S2 : S0, 0, (i + .5) / 6, 8.7 + (5 - i * .42) / 2), [0, 0, 0], a); }); add('stone', cyl(9.6, 9.6, 1, S0, seg, 0, .5, 0)); }

  // ---------- drum with eight reliefs and eight coats of arms
  add('stone', lathe([[9.75, 1], [9.75, 1.45], [9.45, 1.6], [9.45, 1.95], [9.2, 2.1], [8.75, 4.3], [8.95, 4.42], [9.25, 4.72], [9.25, 5.02], [8.7, 5.16], [4, 5.2]], S0, seg));
  turn(8, 0, a => { // reliefs: a crowd of small figures in a frame
    const w = 4, z = 9.02; add('metal', put(box(w, 1.5, .24, GREEN), { at: [0, 3.2, 0], rot: [-.2, 0, 0] }), [Math.sin(a) * (z - .1), 0, Math.cos(a) * (z - .1)], a); if (far) return;
    add('stone', [[0, .84, w + .5, .18], [0, -.84, w + .5, .18]].map(([x, y, W, H]) => put(box(W, H, .42, S1, x, y, 0), { at: [0, 3.2, 0], rot: [-.2, 0, 0] })), [Math.sin(a) * (z - .06), 0, Math.cos(a) * (z - .06)], a);
    for (let i = 0; i < 11; i++) { const h = .95 + hash(i, a * 9 | 0) * .3; add('metal', put(fig(h, i % 3 ? GREEN : 0x555a4f), { at: [(i - 5) * .35, 2.5, .1], rot: [-.2, 0, 0], scale: [1.15, 1, .8] }), [Math.sin(a) * z, 0, Math.cos(a) * z], a); }
  });
  turn(8, PI / 8, a => { const at = [Math.sin(a) * 9.06, 0, Math.cos(a) * 9.06]; add('stone', put(plate([[-.55, .75], [.55, .75], [.6, 0], [.4, -.5], [0, -.8], [-.4, -.5], [-.6, 0]], .3, S1), { at: [0, 3.05, .02], rot: [-.2, 0, 0] }), at, a); if (!far) { add('stone', [cyl(.5, .36, .34, S1, 8, 0, 4.05, -.1), ...[-.4, -.13, .13, .4].map(x => knob(.12, S1, x, 4.32, 0)), ...[-1, 1].flatMap(s => [knob(.36, S1, s * 1.3, 4.1, 0), knob(.24, S1, s * 1.65, 4.25, -.02), knob(.2, S1, s * .95, 4.2, 0)])], at, a); } });

  // ---------- octagon with four buttresses on the axes, seated kingdoms, standing figures between them
  add('stone', [spire(6.3, 5.1, 6.2, S0, 8, 6.2), spire(5.9, 6.2, 7, S1, 8, 5.7), spire(5, 7, 12.4, S0, 8, 4.5), spire(5, 12.4, 12.9, S1, 8, 5), spire(4.5, 12.9, 14.2, S0, 8, 3.7), spire(3.9, 14.2, 14.5, S1, 8, 3.9), spire(3.3, 14.5, 15.8, S0, 8, 2.5)]);
  if (!far) for (let i = 0; i < 7; i++) add('stone', spire(5.03 - i * .063, 7.4 + i * .7, 7.45 + i * .7, S2, 8, 5.02 - i * .063));
  turn(4, 0, (a, i) => {
    add('stone', [box(2.3, 1.7, 3, S0, 0, 5.95, 5.9), box(2.6, .22, 3.3, S1, 0, 6.85, 5.9), box(1.7, 5.6, 1.7, S0, 0, 9.6, 4.6), box(2, .4, 2.1, S1, 0, 12.5, 4.6)], [0, 0, 0], a);
    // a kingdom, seated on her throne
    add('plain', [body([{ at: [0, 6.95, 6.7], r: [.62, .45] }, { at: [0, 7.7, 6.75], r: [.56, .4] }, { at: [0, 8.05, 6.35], r: [.6, .42] }, { at: [0, 8.35, 5.95], r: [.52, .42] }, { at: [0, 9.1, 5.9], r: [.46, .32] }, { at: [0, 9.5, 5.92], r: [.17, .15] }], PALE, far ? 5 : 10), k.ball(.24, PALE, 0, 9.78, 5.95), box(1.4, 1.2, .9, PALE, 0, 7.5, 5.85)], [0, 0, 0], a);
    if (far) return;
    add('plain', [cyl(.26, .22, .16, PALE, 8, 0, 9.98, 5.93), rod([-.4, 9.2, 5.95], [-.75, 8.45, 6.4], .13, PALE), rod([.4, 9.2, 5.95], [.8, 8.6, 6.3], .13, PALE), put(plate([[-.35, .5], [.35, .5], [.3, -.2], [0, -.5], [-.3, -.2]], .1, PALE), { at: [.85, 7.9, 6.75], rot: [0, .2, 0] })], [0, 0, 0], a);
    // caravel and two griffins over the buttress, medallions beside it
    add('metal', [body([{ at: [-.9, 13.2, 5.1], r: [.1, .1] }, { at: [-.5, 13, 5.1], r: [.32, .3] }, { at: [.4, 13, 5.1], r: [.34, .3] }, { at: [.95, 13.35, 5.1], r: [.16, .2] }], GREEN, 8), rod([0, 13.2, 5.1], [0, 14.6, 5.1], .05, GREEN), put(plate([[-.5, 0], [.55, 0], [.4, .8], [-.4, .8]], .05, GREEN), { at: [0, 13.6, 5.2] }), box(1.3, 1.6, .2, GREEN, 0, 11.4, 5.5), k.torus(.5, .09, GREEN, 0, 11.5, 5.62)], [0, 0, 0], a);
    for (const s of [-1, 1]) add('metal', [body([{ at: [s * .7, 12.75, 5.2], r: [.25, .25] }, { at: [s * 1, 13.3, 5.2], r: [.3, .28] }, { at: [s * 1.1, 13.9, 5.2], r: [.2, .2] }, { at: [s * 1.25, 14.25, 5.3], r: [.17, .15] }, { at: [s * 1.45, 14.15, 5.35], r: [.05, .05] }], GREEN, 7), put(plate([[0, 0], [.9, .5], [1.1, 1.3], [.4, .9]], .06, GREEN), { at: [s * .9, 13.3, 5], rot: [0, s > 0 ? 0 : PI, 0] })], [0, 0, 0], a);
  });
  turn(4, PI / 4, a => { add('stone', [box(1.5, .9, 1.3, S1, 0, 5.6, 6.3), box(1.7, .16, 1.5, S0, 0, 6.05, 6.3)], [0, 0, 0], a); add('plain', fig(3.1, PALE), [Math.sin(a) * 6.3, 6.1, Math.cos(a) * 6.3], a); if (far) return; add('plain', fig(1.9, PALE), [Math.sin(a + .11) * 6.6, 6.1, Math.cos(a + .11) * 6.6], a);
    for (const s of [-1, 1]) add('metal', [put(cyl(.52, .52, .14, GREEN, 20), { at: [0, 0, 0], rot: [PI / 2, 0, 0] }), k.torus(.56, .09, GREEN), knob(.26, GREEN, 0, 0, .1), box(.5, .5, .1, GREEN, 0, -.8, 0)].flat().map(g => put(g, { at: [s * .85, 10.4, 4.45] })), [0, 0, 0], a); add('metal', [box(3, .22, .2, GREEN, 0, 11.9, 4.4), ...[-1, 0, 1].map(x => knob(.24, GREEN, x, 11.6, 4.45))], [0, 0, 0], a); });

  // ---------- winged Glories at the foot of the column
  turn(4, 0, a => { add('metal', [k.ball(.62, GREEN, 0, 15.1, 3.4), ...fig(2.7, DARK).map(g => put(g, { at: [0, 15.6, 3.4], rot: [.18, 0, 0] }))], [0, 0, 0], a); for (const s of [-1, 1]) add('metal', [put(plate([[0, 0], [.5, .1], [1.5, 1.5], [1.15, 1.75], [.5, 1.2]], .06, DARK), { at: [s * .12, 17, 3.1], rot: [0, s > 0 ? .5 : PI - .5, 0] }), rod([s * .25, 17.6, 3.5], [s * .8, 18.6, 3.9], .08, DARK)], [0, 0, 0], a); });

  // ---------- the column: fluted iron with three wrought belts
  add('paint', lathe([[2.5, 15.8], [2.5, 16.3], [2.15, 16.5], [2.25, 16.9], [1.75, 17.3], [1.62, 17.8]], RED, far ? 12 : 32));
  { const r = y => 1.42 - (y - 17.8) * .0105, n = far ? 14 : 96, ys = far ? [17.8, 42.2] : [17.8, 19, 24.4, 24.5, 30, 36, 42.2], rows = ys.map(y => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * PI, f = far ? 1 : 1 - .035 * (i % 4 === 0) - .02 * (i % 4 === 1 || i % 4 === 3); return [Math.sin(a) * r(y) * f, y, Math.cos(a) * r(y) * f]; })); add('paint', k.skin(rows, RED, { closeU: true, smooth: !far }));
    for (const [y0, y1] of [[18.2, 23.6], [29.4, 30.8], [38.6, 41.2]]) { add('paint', [cyl(r(y1) + .1, r(y0) + .1, y1 - y0, RED2, far ? 12 : 32, 0, (y0 + y1) / 2, 0), ...[y0, y1].map(y => cyl(r(y) + .22, r(y) + .22, .22, DARK, far ? 12 : 32, 0, y, 0))]); if (far) continue; const m = Math.max(1, Math.round((y1 - y0) / .9)); for (let j = 0; j < m; j++) turn(8, j * PI / 8, a => { const y = y0 + (j + .5) * (y1 - y0) / m, R = r(y) + .12; add('paint', knob(.26, j % 2 ? RED : 0x644539, Math.sin(a) * R, y, Math.cos(a) * R)); if (j < 1 || y1 > 40) add('paint', put(band(.7, .8, .07, .1, 0x644539, .35, 5), { at: [Math.sin(a) * R, y - .45, Math.cos(a) * R], rot: [0, a, 0] })); }); }
    if (!far) add('metal', [put(plate([[-.7, .9], [.7, .9], [.7, -.1], [0, -1], [-.7, -.1]], .16, GREEN), { at: [0, 26.9, 1.5] }), rod([0, 25.7, 1.62], [0, 28.6, 1.55], .08, DARK), ...[-1, 1].flatMap(s => [rod([0, 25.7, 1.62], [s * .8, 26.2, 1.6], .08, DARK), rod([s * .8, 26.2, 1.6], [s * .95, 26.6, 1.6], .06, DARK)]), box(1.1, .1, .1, DARK, 0, 28.2, 1.6)]);
  }
  // capital, crown with the lookout, half globe
  add('metal', [lathe([[1.25, 42.2], [1.45, 42.5], [1.2, 42.8], [1.35, 43.6], [1.9, 44.6]], DARK, far ? 10 : 24), box(4, .42, 4, DARK, 0, 44.9, 0), lathe([[2, 45.1], [1.75, 45.5], [1.7, 46.1], [2.1, 46.5]], DARK, far ? 12 : 32), lathe([[1.7, 46.4], [1.7, 48.6]], 0x15181a, 16), lathe([[2.2, 48.5], [2.3, 48.7], [2.2, 48.95], [1.95, 49.05], [1.9, 49.7], [1.6, 50.8], [1.1, 51.5], [.8, 51.75], [.8, 52], [1.05, 52.15], [1.05, 52.45], [.75, 52.6], [0, 52.6]], GREEN, far ? 12 : 32)]);
  if (!far) { turn(8, 0, (a, i) => { const S = Math.sin(a), C = Math.cos(a), q = i % 2 ? 2 : 1.6; add('metal', [rod([S * 1.25, 42.8, C * 1.25], [S * 1.7, 44, C * 1.7], .22, DARK, 5, .14), knob(.32, DARK, S * (q + .2), 44.35, C * (q + .2)), rod([S * 2, 46.5, C * 2], [S * 2.2, 48.5, C * 2.2], .1, DARK), knob(.24, 0x6d5a2a, S * 2.3, 48.9, C * 2.3)]); }); turn(16, .1, a => add('metal', [rod([Math.sin(a) * 2.02, 46.5, Math.cos(a) * 2.02], [Math.sin(a) * 2.06, 47.4, Math.cos(a) * 2.06], .04, DARK, 4), knob(.13, 0x6d5a2a, Math.sin(a) * 2.2, 46.4, Math.cos(a) * 2.2)])); add('metal', [put(k.torus(2.07, .06, DARK), { at: [0, 47.4, 0], rot: [PI / 2, 0, 0] }), put(k.torus(1.78, .05, DARK), { at: [0, 50.2, 0], rot: [PI / 2, 0, 0] })]); turn(12, 0, a => add('metal', rod([Math.sin(a) * 1.93, 49.6, Math.cos(a) * 1.93], [Math.sin(a) * 1.12, 51.55, Math.cos(a) * 1.12], .05, DARK, 4))); }
  turn(8, 0, a => add('glow', knob(.12, 0xffe2b0, Math.sin(a) * 1.75, 48.3, Math.cos(a) * 1.75)));

  // ---------- the navigator, 7.2 m of iron: coat and cloak, chart in the left hand, right arm out to sea
  { const n = far ? 6 : 12, B = 0x2b322f, q = l => body(l, B, n), o = [
      q([{ at: [-.14, .04, .02], r: [.1, .09] }, { at: [-.13, .45, .02], r: [.1, .1] }, { at: [-.1, .9, 0], r: [.13, .13] }]), q([{ at: [.16, .04, .12], r: [.1, .09] }, { at: [.14, .45, .1], r: [.1, .1] }, { at: [.1, .9, 0], r: [.13, .13] }]),
      box(.16, .08, .34, B, -.14, .04, .08), box(.16, .08, .34, B, .16, .04, .18), q([{ at: [0, .62, 0], r: [.33, .27] }, { at: [0, .9, 0], r: [.27, .22] }, { at: [0, 1.08, 0], r: [.2, .16] }, { at: [0, 1.3, 0], r: [.25, .18] }, { at: [0, 1.46, 0], r: [.23, .14] }, { at: [0, 1.53, 0], r: [.08, .08] }]),
      q([{ at: [0, 1.5, .01], r: [.075, .07] }, { at: [0, 1.6, .03], r: [.095, .11] }, { at: [0, 1.7, .02], r: [.1, .115] }, { at: [0, 1.77, 0], r: [.05, .06] }]), k.ball(.11, B, 0, 1.64, -.05),
      q([{ at: [-.22, 1.42, .02], r: [.09, .09] }, { at: [-.33, 1.44, .3], r: [.075, .075] }, { at: [-.36, 1.52, .62], r: [.055, .055] }, { at: [-.37, 1.55, .72], r: [.045, .05] }]), rod([-.37, 1.555, .72], [-.375, 1.6, .9], .02, B),
      q([{ at: [.22, 1.42, 0], r: [.09, .09] }, { at: [.36, 1.16, .02], r: [.075, .075] }, { at: [.3, .98, .22], r: [.055, .055] }]), rod([.3, .82, .24], [.3, 1.16, .28], .045, B),
      k.skin([[-.34, .3, -.34], [-.32, .9, -.3], [-.27, 1.44, -.12]].map(([x, y, z]) => Array.from({ length: 9 }, (_, i) => { const f = i / 8 * 2 - 1; return [f * -x * -1, y, z - (1 - f * f) * .1 - (far ? 0 : (i % 2) * .05)]; })), B, {}), k.skin([[-.34, .3, -.34], [-.32, .9, -.3], [-.27, 1.44, -.12]].map(([x, y, z]) => Array.from({ length: 9 }, (_, i) => { const f = 1 - i / 8 * 2; return [f * -x * -1, y, z + .02 - (1 - f * f) * .1 - (far ? 0 : (i % 2) * .05)]; })), B, {})];
    add('metal', o.map(g => put(g, { scale: 4.07, at: [0, 52.6, 0] }))); }

  // ---------- eight lions beside the steps, four on their feet and four lying down, on black plinths
  const lion = up => { const n = far ? 5 : 11, q = l => body(l, LION, n), o = [], h = up ? 1.28 : .62;
    o.push(q([{ at: [0, h - .02, -1.28], r: [.2, .24] }, { at: [0, h + .04, -1], r: [.36, .4] }, { at: [0, h + .02, -.45], r: [.33, .38] }, { at: [0, h + .06, .15], r: [.38, .46] }, { at: [0, h + .22, .62], r: [.42, .58] }, { at: [0, h + .4, .86], r: [.34, .46] }]));
    o.push(q([{ at: [0, h - .1, .82], r: [.2, .3] }, { at: [0, h + .35, .72], r: [.5, .52] }, { at: [0, h + .8, .76], r: [.52, .5] }, { at: [0, h + 1.15, .8], r: [.42, .42] }, { at: [0, h + 1.36, .84], r: [.16, .2] }])); // mane
    o.push(q([{ at: [0, h + 1.02, .8], r: [.3, .3] }, { at: [0, h + 1.12, 1.12], r: [.27, .27] }, { at: [0, h + 1.13, 1.34], r: [.19, .2] }, { at: [0, h + 1.17, 1.54], r: [.16, .15] }, { at: [0, h + 1.17, 1.6], r: [.08, .08] }]));
    if (!far) { for (let i = 0; i < 46; i++) { const a = i * 2.4, f = i / 45, y = h - .05 + f * 1.3, R = .3 + .24 * Math.sin(Math.PI * (.18 + f * .72)); o.push(rod([Math.sin(a) * R * .84, y + .2, .77 + Math.cos(a) * R * .84], [Math.sin(a) * R * 1.04, y - .14, .75 + Math.cos(a) * R], .1, LION, 5, .035)); } for (const s of [-1, 1]) o.push(k.ball(.09, LION, s * .27, h + 1.33, .95)); }
    for (const s of [-1, 1]) { if (up) { const f = s * .12; o.push(q([{ at: [s * .27, h + .1, .62], r: [.18, .24] }, { at: [s * .27, .7, .72 + f], r: [.13, .15] }, { at: [s * .27, .16, .72 + f], r: [.11, .12] }, { at: [s * .27, .06, .86 + f], r: [.14, .1] }]), box(.27, .15, .44, LION, s * .27, .08, .86 + f), q([{ at: [s * .24, h + .05, -.98], r: [.2, .32] }, { at: [s * .26, .8, -.88 - f], r: [.16, .2] }, { at: [s * .26, .5, -1.2 - f], r: [.1, .12] }, { at: [s * .26, .1, -1.12 - f], r: [.1, .1] }]), box(.25, .14, .42, LION, s * .26, .07, -.98 - f)); }
      else o.push(q([{ at: [s * .33, .5, .55], r: [.18, .24] }, { at: [s * .34, .18, .75], r: [.14, .16] }, { at: [s * .34, .13, 1.5], r: [.12, .12] }]), box(.28, .16, .4, LION, s * .34, .08, 1.55), q([{ at: [s * .36, .55, -1], r: [.2, .34] }, { at: [s * .44, .3, -.55], r: [.18, .26] }, { at: [s * .42, .12, -.3], r: [.12, .12] }]), box(.24, .14, .5, LION, s * .44, .07, -.2)); }
    o.push(k.tube(up ? [[0, h + .1, -1.35], [.05, h - .1, -1.62], [.08, .6, -1.68], [.02, .3, -1.6]] : [[0, .5, -1.4], [.3, .15, -1.7], [.75, .12, -1.5], [.9, .12, -1]], .055, LION, far ? 4 : 10, far ? 3 : 6), up ? knob(.13, LION, .02, .26, -1.6) : knob(.13, LION, .9, .12, -.9)); return o; };
  turn(4, 0, a => { for (const s of [-1, 1]) { const x = s * 4.15, z = 13.1; add('paint', [k.box(1.7, .9, 3.9, 0x242729, x, .45, z), k.box(1.9, .16, 4.1, 0x2b2e30, x, .95, z), k.box(1.5, .14, 3.6, 0x1e2122, x, 1.09, z)], [0, 0, 0], a); add('metal', lion(s > 0).map(g => put(g, { at: [x, 1.15, z], scale: s > 0 ? 1.06 : 1.12 })), [0, 0, 0], a); } });
  const stone = P.stone; delete P.stone; const night = 'y < 17. ? .16 + .4 * exp(-(y - 1.) * .13) : .3 + .3 * exp(-(y - 17.) * .1)', of = slot => { const g = P[slot]; delete P[slot]; return { geo: k.merge(g.flat(3)), mat: flood(k, slot, 'colom', night) }; };
  return { parts: {}, joints: { all: { at: [.24, 0, -.1], rot: [0, TURN, 0], parts: P, extra: [{ geo: k.merge(stone), mat: flood(k, 'stone', 'colom', night) }, of('plain'), of('paint')] } } };
}
