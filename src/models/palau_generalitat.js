// Palau de la Generalitat: the Renaissance front by Pere Blai (1597-1619) on Plaça de Sant Jaume, seven bays between coupled pilasters,
// a dome with coloured tiles behind, and the Gothic wall by Marc Safont (1418) with its Saint George on carrer del Bisbe.
// Own frame: x to the right for somebody on the square, z out of the front, 0,0 in the middle of the front.
const CX = 43.5, CZ = 35.15, CA = .6431, SA = .7657;
const toMap = ([x, z]) => [+(x * CA + z * SA + CX).toFixed(2), +(-x * SA + z * CA + CZ).toFixed(2)];
const toOwn = ([x, z]) => [(x - CX) * CA - (z - CZ) * SA, (x - CX) * SA + (z - CZ) * CA];
const PLOT = [[-50.6, -20.5], [-19.7, 8.5], [-10, 20.8], [3.2, 31.7], [13.3, 34.6], [14, 34], [31.6, 49.2], [55.4, 21.1], [24.9, -3.9], [-24.3, -49.1]];

export const meta = {
  id: 'palau_generalitat', name: 'Palau de la Generalitat',
  about: 'One of the few medieval palaces in Europe still used by the government it was built for, bought in the year 1400.',
  kind: 'landmark',
  at: [41.38311, 2.17629],
  covers: [PLOT],
  solid: [PLOT, [[-4.1, 0], [4.1, 0], [4.1, 1.7], [-4.1, 1.7]].map(toMap)],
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
  const { THREE, box, cyl, lathe, plate, prism, put, paint, spire, hash } = k, far = detail > 0, PI = Math.PI;
  const { arch, move, flat, band, knob, rod, ringPts, win, pinn, gable, fig, parapet, corbels } = masonry(k, far);
  const P = { stone: [], plain: [], window: [], glass: [], timber: [], paint: [], roof: [], metal: [], cloth: [], glow: [] };
  const S0 = 0xab9b80, S1 = 0xc9c3b6, S2 = 0xa3957c, GREY = 0x8d8c88, OLD = 0x9c8c72, OLD2 = 0xaf9f84, WHITE = 0xc9cbc8, IRON = 0x1b1c1d, DOOR = 0x3a2a20, GL = 0x29323a;
  const add = (slot, g, at = [0, 0, 0], ry = 0) => { const a = [g].flat(4).filter(Boolean); if (at[0] || at[1] || at[2] || ry) put(a, { at, rot: [0, ry, 0] }); P[slot].push(...a); };
  const sides = f => { for (const s of [-1, 1]) f(s); }, W = 36.8;

  // ---------- the front: heights from the frontal photograph, 7.2 m to the first floor, 19.4 m to the top of the balustrade
  const bays = [-15.6, -10.9, -6.6, 6.6, 10.9, 15.6], mid = [-2.35, 2.35], hole = [];
  const rect = (x, y, w, h) => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]];
  for (const x of bays) hole.push(rect(x, 5, 1.3, 1.5), rect(x, 8.2, 1.5, 3), rect(x, 13.4, 1.35, 1.6)); for (const x of mid) hole.push(rect(x, 8.1, 1.7, 3.1), rect(x, 13.4, 1.35, 1.6)); hole.push(move(arch(2.6, 5.5, 1.3), 0, .02));
  add('stone', plate([[-W / 2, 0], [W / 2, 0], [W / 2, 19], [-W / 2, 19]], .7, S0, hole), [0, 0, -.35]);
  add('stone', [box(W + .1, .9, .24, S2, 0, .45, .08), box(W + .2, .5, .3, S1, 0, 7.25, .1), box(W + .3, .16, .46, S1, 0, 7.55, .16), box(W + .1, .3, .2, S1, 0, 12.7, .08), box(W + .1, .34, .24, S1, 0, 16.2, .1), box(W + .1, 1, .16, S1, 0, 16.95, .08), box(W + .5, .2, .6, S1, 0, 17.6, .25), box(W + 1, .26, .95, S1, 0, 18, .4), box(W + .8, .14, .8, S2, 0, 18.2, .35)]);
  if (!far) { for (let i = 0; i < 74; i++) add('stone', box(.2, .2, .22, S1, (i - 36.5) * .5, 17.8, .62)); for (let y = .95; y < 7; y += .55) add('stone', box(W, .035, .02, 0x7d6f55, 0, y, .012)); for (const x of [-15.6, -13.4, -10.9, -6.6, -2.35, 2.35, 6.6, 10.9, 13.4, 15.6]) for (const s of [-.4, .4]) add('paint', box(.6, .34, .06, 0x6d6b64, x + s, 16.95, .17)); }
  { const n = far ? 0 : 60; add('stone', [box(W + .5, .2, .4, S1, 0, 18.38, .2), box(W + .5, .2, .44, S1, 0, 19.4, .2)]); for (let i = 0; i < n; i++) add('stone', lathe([[.07, 0], [.12, .2], [.06, .46], [.09, .82]], S2, 6), [(i - 29.5) * .61, 18.48, .2]); for (const x of [-18.3, -15.6, -13.3, -10.9, -6.6, -2.35, 2.35, 6.6, 10.9, 13.3, 15.6, 18.3]) add('stone', box(.6, .9, .4, S2, x, 18.9, .2)); }
  // windows: small square ones below, tall ones under pediments, small ones above
  const frame = (x, y, w, h, t = .26, z = .1) => add('stone', [box(w + 2 * t, t, .24, S1, x, y + h + t / 2, z), box(t, h, .24, S1, x - w / 2 - t / 2, y + h / 2, z), box(t, h, .24, S1, x + w / 2 + t / 2, y + h / 2, z), box(w + 2.6 * t, t * .7, .36, S1, x, y - t * .35, z + .05)]);
  const pane = (x, y, w, h, shut) => { add('window', box(w, h, .06, GL, x, y + h / 2, -.42)); add('paint', [box(.09, h, .08, WHITE, x, y + h / 2, -.36), box(w, .08, .08, WHITE, x, y + h * .7, -.36)]); if (far) return; if (shut) for (const s of [-1, 1]) { add('paint', box(w * .48, h * .98, .05, WHITE, x + s * w * .25, y + h / 2, -.16)); for (let i = 1; i < h * 5; i++) add('paint', box(w * .38, .03, .03, 0x9fa3a2, x + s * w * .25, y + i * .2, -.12)); } else for (const s of [-1, 1]) add('paint', box(.05, h * .96, .3, WHITE, x + s * (w / 2 - .04), y + h / 2, -.12)); };
  bays.forEach((x, i) => { frame(x, 5, 1.3, 1.5); pane(x, 5, 1.3, 1.5, i % 3 !== 1); frame(x, 8.2, 1.5, 3); pane(x, 8.2, 1.5, 3, i % 2); frame(x, 13.4, 1.35, 1.6); pane(x, 13.4, 1.35, 1.6, i !== 2);
    add('stone', [box(2.5, .24, .5, S1, x, 11.75, .2), ...[-1, 1].map(s => box(.24, .5, .34, S1, x + s * 1, 8, .15))]); add('stone', i % 2 ? put(plate([[-1.3, 0], [1.3, 0], [0, .7]], .42, S1), { at: [x, 11.85, .2] }) : put(plate([[-1.3, 0], [1.3, 0], [1.05, .32], [.6, .55], [0, .64], [-.6, .55], [-1.05, .32]], .42, S1), { at: [x, 11.85, .2] })); });
  for (const x of mid) { frame(x, 8.1, 1.7, 3.1); pane(x, 8.1, 1.7, 3.1, 0); add('stone', put(plate([[-1.45, 0], [1.45, 0], [1.1, .4], [.6, .62], [0, .7], [-.6, .62], [-1.1, .4]], .5, S1), { at: [x, 11.8, .22] })); frame(x, 13.4, 1.35, 1.6); pane(x, 13.4, 1.35, 1.6, 1); }
  // coupled giant pilasters at the ends
  for (const x of [-17.75, -13.3, 13.3, 17.75]) { add('stone', [box(1.15, 7.8, .3, S1, x, 11.6, .14), box(1.4, .5, .42, S1, x, 7.9, .16), box(1.5, .2, .5, S1, x, 15.95, .2), box(1.25, 7, .26, S2, x, 3.6, .1)]); if (!far) for (let i = 0; i < 7; i++) add('stone', [knob(.15, S1, x + (i - 3) * .19, 15.3 + (i % 2) * .3, .32), ...(i < 5 ? [box(.05, 6.6, .03, S2, x + (i - 2) * .2, 11.6, .3)] : [])]); }

  // ---------- portal: four grey granite columns from Troad, balcony, Saint George in his niche
  sides(s => { for (const x of [2.15, 3.35]) { add('stone', [box(.95, 1.5, 1.05, S1, s * x, .75, 1), lathe([[.42, 1.5], [.42, 1.62], [.35, 1.75], [.36, 3], [.31, 5.4], [.36, 5.5], [.4, 5.75]], GREY, far ? 8 : 16, s * x, 0, 1), box(.9, .2, .9, S1, s * x, 5.85, 1), box(.7, 5.8, .2, S1, s * x, 2.9, .06)]); } });
  add('stone', [box(8, .65, 1.5, S1, 0, 6.3, .75), box(8.5, .2, 1.8, S1, 0, 6.72, .85), box(8.8, .24, 2, S1, 0, 7.1, .95), box(8.7, .16, .3, S1, 0, 8.15, 1.75), ...[-1, 1].map(s => box(.26, .16, 1.8, S1, s * 4.22, 8.15, .9))]); add('stone', put(band(2.6, 5.5, .38, .3, S1, 1.3, 8), { at: [0, 0, .1] }));
  { const n = far ? 6 : 26; for (let i = 0; i < n; i++) add('stone', lathe([[.07, 0], [.11, .2], [.05, .5], [.08, .86]], S1, far ? 4 : 6), [(i - (n - 1) / 2) * 8.4 / (n - 1), 7.22, 1.75]); if (!far) sides(s => { for (let i = 0; i < 5; i++) add('stone', lathe([[.07, 0], [.11, .2], [.05, .5], [.08, .86]], S1, 6), [s * 4.22, 7.22, .3 + i * .3]); }); for (const x of far ? [] : [-4.1, -2.1, 2.1, 4.1]) add('stone', box(.4, .9, .34, S1, x, 7.65, 1.75)); }
  if (!far) sides(s => { for (const x of [1.2, 2.7, 4]) add('stone', box(.3, .5, 1.5, S1, s * x, 6.9, .8)); });
  add('timber', flat(arch(2.6, 5.5, 1.3), DOOR, 0, 0, -.6)); add('stone', flat(arch(2, 4.2, .01), 0x14110e, 0, 0, -.58)); if (!far) { for (let i = 0; i < 9; i++) add('metal', rod([0, 4.25, -.5], [Math.cos(i * PI / 8) * 1.2, 4.25 + Math.sin(i * PI / 8) * 1.15, -.5], .03, 0x54432e, 4)); add('metal', paint(new THREE.TorusGeometry(.62, .03, 4, 12, PI), 0x54432e, 0, 4.25, -.5)); }
  { // niche with the saint on horseback, killing the dragon
    add('stone', [box(1.7, 4.6, .3, S1, 0, 10.4, .1), put(band(1.3, 3.4, .2, .3, S1, .65, 7), { at: [0, 8.4, .25] }), box(1.9, .24, .6, S1, 0, 12.9, .22), put(plate([[-1.05, 0], [1.05, 0], [0, .6]], .5, S1), { at: [0, 13, .2] })]); add('stone', flat(arch(1.25, 3.35, .62), 0x6f6656, 0, 8.4, .27));
    if (!far) add('stone', [k.body([{ at: [-.5, 9.5, .5], r: [.2, .2] }, { at: [0, 9.45, .52], r: [.25, .25] }, { at: [.42, 9.6, .54], r: [.2, .22] }, { at: [.56, 10, .56], r: [.13, .13] }, { at: [.72, 10.1, .6], r: [.08, .08] }], S1, 8), rod([-.45, 9.35, .5], [-.5, 8.7, .55], .06, S1), rod([.4, 9.4, .5], [.6, 8.9, .62], .06, S1), ...fig(1.15, S1, 0, 9.55, .5), rod([-.25, 10.6, .55], [.55, 8.7, .75], .025, GREY), k.body([{ at: [-.4, 8.55, .6], r: [.08, .08] }, { at: [.05, 8.62, .6], r: [.18, .16] }, { at: [.5, 8.62, .65], r: [.1, .1] }], S2, 6)]); }
  // flag over the balcony and the two on the roof
  const flag = (x, y, z, h, bars) => { add('paint', rod([x, y, z], [x, y + h, z], .05, 0xd8d8d4, 6)); const n = bars.length; bars.forEach((c, i) => add('cloth', k.skin([0, 1, 2, 3].map(j => [0, 1].map(e => [x + .06 + j * .16 + (i + e) * .02 + Math.sin(j * 2 + i) * .02, y + h - .2 - (i + e) / n * .9 - j * .75 - (3 - j) * .02, z + .1 * Math.sin(j * 1.7)])), c, { smooth: false }))); bars.forEach((c, i) => add('cloth', k.skin([0, 1, 2, 3].map(j => [1, 0].map(e => [x + .06 + j * .16 + (i + e) * .02 + Math.sin(j * 2 + i) * .02, y + h - .2 - (i + e) / n * .9 - j * .75 - (3 - j) * .02, z - .02 + .1 * Math.sin(j * 1.7)])), c, { smooth: false }))); };
  const Y = 0xd9a520, R = 0xa81e22, SEN = [Y, R, Y, R, Y, R, Y, R, Y]; flag(-1.5, 19, -1.6, 9.2, [R, Y, Y, R]); flag(1.5, 19, -1.6, 9.2, SEN); add('paint', rod([0, 8.2, 1.7], [.1, 12.4, 2.6], .035, 0xd8d8d4, 5)); if (!far) SEN.forEach((c, i) => add('cloth', box(.09, 3, .02, c, (i - 4) * .09, 10.4, 2.35)));
  // four lamp standards of the square stand before the front
  for (const x of [-17, -5.6, 5.6, 17]) { const z = 3.2; add('paint', lathe([[.42, 0], [.42, .3], [.2, .5], [.16, 1.2], [.08, 1.5], [.06, 4], [.03, 4.6]], IRON, far ? 5 : 10, x, 0, z)); for (let i = 0; i < 5; i++) { const a = i / 4 * 2 * PI, c = i < 4 ? Math.cos(a) * .62 : 0, s = i < 4 ? Math.sin(a) * .62 : 0, y = i < 4 ? 3.75 : 4.5; if (i < 4) add('paint', rod([x, 3.3, z], [x + c, y, z + s], .03, IRON, 4)); add('glow', spire(.11, y + .05, y + .42, 0xffdfae, 6, .17), [x + c, 0, z + s]); add('paint', spire(.2, y + .42, y + .68, IRON, 6), [x + c, 0, z + s]); } }

  // ---------- body, roof, dome of coloured tiles
  const wall = (r, y0, y1, hex) => prism(r.map(toOwn), y0, y1, hex); add('stone', prism([[-W / 2, -.7], [W / 2, -.7], [W / 2, -26], [-W / 2, -26]], 0, 18, S0)); add('plain', box(W - 1, .1, 25, 0xa8674c, 0, 18.1, -13.4));
  add('stone', wall([[-50.6, -20.5], [-19.7, 8.5], [-10, 20.8], [3.2, 31.7], [13.3, 34.6], [23.6, 41], [34.5, 14], [24.9, -3.9], [-24.3, -49.1]], 0, 13.5, OLD)); add('roof', wall([[-50.6, -20.5], [-19.7, 8.5], [-10, 20.8], [3.2, 31.7], [13.3, 34.6], [23.6, 41], [34.5, 14], [24.9, -3.9], [-24.3, -49.1]], 13.5, 13.9, 0xa8674c));
  sides(s => { add('stone', [box(.6, .5, 25.6, S1, s * W / 2, 18, -13), box(.4, 1.1, 25.6, S2, s * (W / 2 - .1), 18.9, -13), box(.3, .3, 25.6, S1, s * W / 2, 7.3, -13)]); for (let i = 0; i < 6; i++) for (const [y, w, h] of [[8.4, 1.3, 2.6], [13.4, 1.1, 1.5], [4.6, 1, 1.4]]) { const at = [s * (W / 2 + .02), 0, -3 - i * 4], ry = s * PI / 2; add('window', box(w, h, .05, GL, 0, y + h / 2, .02), at, ry); if (!far) add('stone', [box(w + .5, .22, .2, S1, 0, y + h + .1, .08), box(w + .6, .16, .3, S1, 0, y - .08, .1), box(.2, h, .16, S1, w / 2 + .1, y + h / 2, .07), box(.2, h, .16, S1, -w / 2 - .1, y + h / 2, .07)], at, ry); } });
  { const z = -9.5, D = 4.9, tile = (y0, y1, r0, r1, n, m, off = 0) => { for (let i = 0; i < m; i++) { const f = i / m, g = (i + 1) / m, prof = t => [r0 * Math.cos(t * Math.acos(r1 / r0)), y0 + (y1 - y0) * Math.sin(t * PI / 2)], [ra, ya] = prof(f), [rb, yb] = prof(g); for (let j = 0; j < n; j++) { const a0 = j / n * 2 * PI, a1 = (j + 1) / n * 2 * PI, u = j % (n / 8), zig = (Math.abs(u - n / 16) + i) % 4, c = u < 1 ? 0x2f6a4c : zig < 2 ? 0xc27a33 : 0x35507c; add('roof', k.skin([[ra, ya], [rb, yb]].map(([r, y]) => [a0, a1].map(a => [Math.sin(a) * r, y, Math.cos(a) * r])), c, { smooth: false }), [0, 0, z]); } } };
    add('stone', [spire(D + .3, 18, 19.6, S2, 16, D + .3), spire(D + .5, 19.5, 19.8, S1, 16, D + .5)], [0, 0, z]); tile(19.8, 23, D, 2.1, far ? 16 : 64, far ? 3 : 10); add('stone', [spire(2.2, 22.8, 23.3, S1, 8, 2.3), spire(1.7, 23.3, 26.8, 0xb8a47c, 8, 1.6), spire(2.2, 26.6, 27, S1, 8, 2.25)], [0, 0, z]); tile(27, 28.4, 1.85, .25, far ? 8 : 32, far ? 2 : 5);
    for (let i = 0; i < 8; i++) { const a = i * PI / 4, b = a + PI / 8; add('glass', flat(arch(.8, 2.5, .4), GL), [Math.sin(a) * 1.6, 23.8, z + Math.cos(a) * 1.6], a); if (!far) add('stone', [box(.34, 3.4, .5, S1, 0, 25, .05), put(box(.3, 1.3, .3, S1), { at: [0, 23.7, .45], rot: [-.5, 0, 0] })], [Math.sin(b) * 1.75, 0, z + Math.cos(b) * 1.75], b); } add('metal', [rod([0, 28.3, z], [0, 30.6, z], .04, IRON), box(.9, .05, .05, IRON, .1, 29.9, z), knob(.14, 0x8a6a2a, 0, 28.5, z)]); }

  // ---------- the Gothic wall on carrer del Bisbe: gargoyles, the round Saint George, pierced crest with pinnacles
  { const a = toOwn([24.9, -3.9]), b = toOwn([-24.3, -49.1]), L = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), out = [Math.sin(ry), 0, Math.cos(ry)], T = (f, y = 0, d = 0) => [a[0] + (b[0] - a[0]) * f + out[0] * d, y, a[1] + (b[1] - a[1]) * f + out[2] * d], face = ry;
    add('stone', [box(L, .3, .5, OLD2, 0, 11.4, 0), box(L, .26, .34, OLD2, 0, 13.9, 0)], T(.5, 0, .1), face); add('stone', parapet(L, 1.4, OLD2, 1.4), T(.5, 13.9, .1), face);
    const n = far ? 0 : 12; for (let i = 0; i < n; i++) { const f = (i + .5) / n; add('stone', pinn(.5, 3.6, OLD2, 3), T(f, 13.9, .1), face); if (i % 2) add('stone', [k.body([{ at: [0, 11.7, 0], r: [.2, .2] }, { at: [0, 11.8, .6], r: [.18, .2] }, { at: [0, 11.95, 1.2], r: [.17, .18] }, { at: [0, 11.95, 1.5], r: [.08, .08] }], OLD, 7)], T(f), face); if (i % 3 === 1) { const g = win(1.2, 2.4, OLD2, { deep: -.04, hood: .16, glass: GL }); add('stone', g.stone, T(f, 6.2, .02), face); add('glass', g.glass, T(f, 6.2, .02), face); } }
    // Safont's doorway: flat arch, frieze of blind tracery, the saint in his roundel above
    const at = d => T(.56, 0, d); add('stone', [put(band(2.8, 4.6, .3, .4, OLD2, 1.4, 8), { at: [0, 0, .1] }), box(7.4, .3, .5, OLD2, 0, 8.4, .1), box(7.4, .24, .4, OLD2, 0, 11, .1)], at(.05), face); add('timber', flat(arch(2.8, 4.6, 1.4), DOOR), at(.06), face); if (!far) { for (let i = 0; i < 9; i++) add('stone', put(band(.68, 2.2, .1, .2, OLD2, .6, 3), { at: [(i - 4) * .8, 8.6, .12] }), at(.05), face); add('stone', [put(cyl(1.15, 1.15, .3, OLD2, 20), { rot: [PI / 2, 0, 0], at: [0, 12.4, .15] }), paint(new THREE.TorusGeometry(1.15, .14, 5, 20), OLD2, 0, 12.4, .32), k.body([{ at: [-.6, 12.2, .45], r: [.18, .2] }, { at: [0, 12.2, .5], r: [.24, .25] }, { at: [.45, 12.4, .5], r: [.18, .2] }, { at: [.7, 12.8, .5], r: [.1, .12] }], OLD2, 8), ...fig(1, OLD2, 0, 12.3, .5)], at(.05), face); } }
  const g = P.stone; delete P.stone; const list = [{ geo: k.merge(g.flat(3)), mat: flood(k, 'stone', 'generalitat', 'kP.z > -1. && y < 20. ? .1 + .34 * exp(-abs(y - 8.) * .12) : y > 18. ? .22 : .06') }];
  const sign = k.card(4.4, .5, 0, 6.3, 1.53); list.push(k.decal(sign, 1024, 116, (c, w, h) => { c.fillStyle = '#c9c3b6'; c.fillRect(0, 0, w, h); c.fillStyle = '#4a443a'; c.font = `600 64px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PALAU DE LA GENERALITAT', w / 2, h / 2 + 4); }, { key: 'generalitat-sign' }));
  return { parts: {}, joints: { palace: { at: [CX, 0, CZ], rot: [0, Math.atan2(SA, CA), 0], parts: P, extra: list } } };
}
