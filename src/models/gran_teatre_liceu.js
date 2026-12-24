// Gran Teatre del Liceu: the front on the Rambla is by Miquel Garriga i Roca (1847) and Josep Oriol Mestres (1861-62);
// the house behind it burned in 1994 and was rebuilt larger by 1999. Own frame: x to the right for somebody on the Rambla, z out of the front.
const CX = -8.1, CZ = -19.1, CA = -.5505, SA = .8348;
const toMap = ([x, z]) => [+(x * CA + z * SA + CX).toFixed(2), +(-x * SA + z * CA + CZ).toFixed(2)];
const toOwn = ([x, z]) => [(x - CX) * CA - (z - CZ) * SA, (x - CX) * SA + (z - CZ) * CA];
const PLOT = [[-48.2, 26.5], [-80.3, 8.8], [-66.8, -30.8], [-62.2, -35.4], [-35.1, -28.1], [-31.5, -31.7], [-28.6, -37.9], [-23.4, -42.3], [7.2, 4.1], [-26.1, 46.4], [-49, 27.9]];

export const meta = {
  id: 'gran_teatre_liceu', name: 'Gran Teatre del Liceu',
  about: 'It reopened after the lockdown of 2020 with a string quartet playing to 2,292 house plants, one in every seat.',
  kind: 'landmark',
  at: [41.38015, 2.17385],
  covers: [PLOT],
  solid: [PLOT],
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
  const { THREE, box, cyl, lathe, plate, prism, put, paint, spire } = k, far = detail > 0, PI = Math.PI;
  const { arch, move, flat, band, knob, rod, ringPts, fig } = masonry(k, far);
  const P = { plain: [], stone: [], window: [], glass: [], timber: [], paint: [], metal: [], roof: [], glow: [] };
  const C0 = 0xcdbf9f, C1 = 0xdbd0b6, C2 = 0xb3a586, BLUE = 0x6f8890, TERRA = 0xa8765a, NEW = 0xb9ae99, GREY = 0xb9bbb8, IRON = 0x1b1c1d, WHITE = 0xdcd8cc, GL = 0x27313a;
  const add = (slot, g, at = [0, 0, 0], ry = 0) => { const a = [g].flat(4).filter(Boolean); if (at[0] || at[1] || at[2] || ry) put(a, { at, rot: [0, ry, 0] }); P[slot].push(...a); };
  const sides = f => { for (const s of [-1, 1]) f(s); }, W = 55.6, HM = 10.2, F1 = 6.6, F2 = 14.6, TOP = 19.6;
  const rect = (x, y, w, h) => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]];

  // ---------- the old front, 20.4 m: three open arches, three great fan windows, a row of little arches, a gable with the clock
  { const hole = []; for (const x of [-5.9, 0, 5.9]) hole.push(move(arch(4, 5.6, 2), x, .02), move(arch(3.9, 6.4, 1.95), x, F1 + .9)); for (let i = 0; i < 12; i++) hole.push(move(arch(.85, 2.1, .42), (i - 5.5) * 1.45 + (Math.floor(i / 4) - 1) * .4, F2 + 1.5));
    add('plain', plate([[-HM, 0], [HM, 0], [HM, TOP], [-HM, TOP]], .8, C0, hole), [0, 0, -.4]);
    for (const x of [-5.9, 0, 5.9]) { add('plain', [put(band(4, 5.6, .35, .3, C1, 2, 9), { at: [x, 0, .1] }), knob(.35, C1, x, 5.85, .3), put(band(3.9, 6.4, .3, .36, C1, 1.95, 10), { at: [x, F1 + .9, .1] }), knob(.4, C1, x, F1 + 7.4, .3)]);
      // fan window: spokes over three tall lights
      add('window', flat(arch(3.9, 6.4, 1.95), GL, x, F1 + .9, -.55)); const y = F1 + .9 + 4.45; add('paint', [box(3.9, .2, .16, WHITE, x, y, -.45), ...[-.65, .65].map(q => box(.18, 4.45, .16, WHITE, x + q, F1 + 3.1, -.45)), box(3.9, .1, .12, WHITE, x, F1 + 3.6, -.45)]); if (!far) { for (let i = 1; i < 12; i++) { const a = i / 12 * PI; add('paint', rod([x + Math.cos(a) * .55, y + Math.sin(a) * .55, -.46], [x + Math.cos(a) * 1.9, y + Math.sin(a) * 1.9, -.46], .035, WHITE, 4)); } for (const r of [.55, 1.25]) add('paint', paint(new THREE.TorusGeometry(r, .05, 4, 14, PI), WHITE, x, y, -.46)); for (const q of [-1.3, 0, 1.3]) add('paint', [box(.05, 4.4, .08, WHITE, x + q, F1 + 3.1, -.47)]); }
      // arcade below: glass doors deep inside, lantern
      add('glass', box(4, 4.6, .1, 0x1a2024, x, 2.3, -4)); add('timber', [-1, 0, 1].map(q => box(.14, 4.4, .2, 0x4a3222, x + q * 1.3, 2.2, -3.95))); add('glow', spire(.2, 3.5, 4.1, 0xffd79a, 6, .28), [x, 0, -2]); add('metal', [spire(.34, 4.1, 4.4, IRON, 6), rod([0, 4.4, 0], [0, 5.4, 0], .02, IRON)], [x, 0, -2]); }
    add('plain', [box(2 * HM, .1, 4.4, 0x8b7d74, 0, .06, -1.8), box(2 * HM, .2, 4, C1, 0, 5.75, -2.4)]);
    // pilasters, entablatures, balcony
    for (const x of [-HM + .55, -2.95, 2.95, HM - .55]) { add('plain', [box(1.15, F1 - .5, .5, C1, x, F1 / 2 - .2, .16), box(1.3, .7, .66, C2, x, .35, .2), box(.95, F2 - F1 - 1.3, .42, C1, x, (F1 + F2) / 2 - .1, .14), box(1.2, .4, .6, C1, x, F2 - .55, .18), box(.6, 4.6, .06, TERRA, x, F1 + 3.6, .37)]); if (!far) add('plain', [box(.4, 4.2, .05, C1, x, F1 + 3.6, .41), knob(.2, C1, x, F1 + 3.6, .44)]); }
    add('plain', [box(2 * HM + .3, .4, .9, C1, 0, F1 - .1, .3), box(2 * HM + .2, .26, 1.5, C1, 0, F1 + .26, .6), box(2 * HM + .2, .7, .4, C0, 0, F2 + .1, .06), box(2 * HM + .5, .26, .9, C1, 0, F2 + .56, .32), box(2 * HM + .3, .2, .5, C1, 0, F2 + 1.3, .14), box(2 * HM + .2, .24, .5, C1, 0, F2 + 3.8, .12), box(2 * HM + .9, .34, 1.1, C1, 0, TOP - .4, .4), box(2 * HM + .5, .2, .8, C2, 0, TOP - .1, .3)]);
    { const n = far ? 0 : 46; add('plain', [box(2 * HM, .14, .24, C1, 0, F1 + 1.28, 1.22), box(2 * HM, .1, .24, C1, 0, F1 + .44, 1.22)]); for (let i = 0; i < n; i++) add('plain', lathe([[.05, 0], [.1, .16], [.045, .42], [.075, .78]], C1, 6), [(i - (n - 1) / 2) * 2 * HM / n, F1 + .48, 1.22]); if (!far) for (let i = 0; i < 40; i++) add('plain', box(.24, .22, .3, C1, (i - 19.5) * .52, TOP - .68, .5)); if (!far) for (const x of [-8.8, -5.9, -2.95, 0, 2.95, 5.9, 8.8]) add('plain', box(.3, .5, 1.1, C1, x, F1 - .15, .6)); }
    for (const x of [-5.9, 5.9]) add('plain', [box(4, .8, .06, BLUE, x, F2 + .08, .28)]); for (let i = 0; i < 12; i++) { const x = (i - 5.5) * 1.45 + (Math.floor(i / 4) - 1) * .4; add('window', box(.85, 2.1, .05, GL, x, F2 + 2.55, -.5)); if (!far) add('plain', [put(band(.85, 2.1, .13, .22, C1, .42, 5), { at: [x, F2 + 1.5, .06] }), cyl(.09, .09, 1.7, C1, 6, x - .72, F2 + 2.3, .12)]); }
    // gable
    const g = [[-3.6, 0], [3.6, 0], [3.6, 1.2]]; for (let i = 0; i <= 12; i++) { const a = i / 12 * PI; g.push([Math.cos(a) * 3, 1.3 + Math.sin(a) * 2.6]); } g.push([-3.6, 1.2]); add('plain', [plate(g, .7, C0), ...[-1, 1].map(s => box(.6, 1.7, .8, C1, s * 3.55, .8, 0)), put(paint(new THREE.TorusGeometry(2.9, .2, 5, 20, PI), C1), { at: [0, 1.3, .3] }), box(7.8, .2, 1, C1, 0, 1.25, 0)], [0, TOP, 0]); add('metal', paint(new THREE.TorusGeometry(.92, .1, 6, 24), 0x5d5548, 0, TOP + 2.3, .42)); add('plain', [knob(.5, C1, 0, TOP + 4.1, 0), ...[-1, 1].map(s => lathe([[.3, 0], [.12, .3], [.32, .7], [.2, 1.1], [0, 1.4]], C1, 8, s * 3.55, TOP + 1.65, 0)), ...(far ? [] : [-1, 1].map(s => paint(new THREE.TorusGeometry(.55, .09, 4, 12), C1, s * 1.75, TOP + 1.9, .38)))]);
    if (!far) for (const x of [-9.6, -7.4, -5.2, 5.2, 7.4, 9.6]) add('plain', lathe([[.25, 0], [.1, .25], [.26, .6], [.16, .95], [0, 1.15]], C1, 7, x, TOP, -.1)); }
  // ---------- wings: the old club house to the right, the extension of 1999 to the left
  { const L = W / 2 - HM, c = (W / 2 + HM) / 2, wins = [], hole = [], hr = []; for (let i = 0; i < 4; i++) { const x = (i - 1.5) * L / 4; hole.push(move(arch(2.6, 4.6, 1.3), x, .5), rect(x, F1 + 1, 1.6, 3.6), rect(x, F2 - 1.6, 1.4, 2.2)); hr.push(rect(x, .02, 3, 5.2), rect(x, F1 + 1.1, 1.5, 3.4), rect(x, F1 + 6, 1.5, 2.6), rect(x, F1 + 10, 1.5, 1.6)); wins.push(x); }
    add('plain', plate([[-L / 2, 0], [L / 2, 0], [L / 2, 18.4], [-L / 2, 18.4]], .7, C0, hole), [c, 0, -.35]); add('stone', plate([[-L / 2, 0], [L / 2, 0], [L / 2, TOP], [-L / 2, TOP]], .7, NEW, hr), [-c, 0, -.35]);
    add('plain', [box(L, .36, .6, C1, c, F1, .2), box(L, .3, .5, C1, c, F2 - 2.3, .16), box(L + .2, .4, 1, C1, c, 18.2, .3), box(L, .9, .3, C0, c, 18.9, -.1)]); add('stone', [box(L, .24, .3, NEW, -c, F1, .1), box(L, .2, .3, NEW, -c, TOP - .1, .1)]);
    for (const x of wins) { add('window', [box(2.6, 4.6, .05, 0x4a4636, c + x, 2.8, -.5), box(1.6, 3.6, .05, GL, c + x, F1 + 2.8, -.5), box(1.4, 2.2, .05, GL, c + x, F2 - .5, -.5)]); add('plain', [put(band(2.6, 4.6, .26, .24, C1, 1.3, 7), { at: [c + x, .5, .08] }), box(2.2, .24, .4, C1, c + x, F1 + 4.8, .14), box(2.1, .2, .9, C1, c + x, F1 + .85, .4), box(1.9, .2, .3, C1, c + x, F2 + .75, .1)]); add('metal', [box(2.1, .05, .05, IRON, c + x, F1 + 1.95, .8), ...(far ? [] : Array.from({ length: 13 }, (_, i) => box(.025, 1, .025, IRON, c + x + (i - 6) * .165, F1 + 1.45, .8)))]); add('paint', [box(.1, 3.6, .1, WHITE, c + x, F1 + 2.8, -.44), box(.1, 2.2, .1, WHITE, c + x, F2 - .5, -.44)]);
      if (!far) add('timber', [-1, 1].map(s => box(.05, 3.5, .5, 0x6d5a44, c + x + s * .78, F1 + 2.8, -.2)));
      add('glass', [box(3, 5.2, .06, 0x1b2126, -c + x, 2.6, -.6)]); add('window', [box(1.5, 3.4, .05, GL, -c + x, F1 + 2.8, -.5), box(1.5, 2.6, .05, GL, -c + x, F1 + 7.3, -.5), box(1.5, 1.6, .05, GL, -c + x, F1 + 10.8, -.5)]); if (!far) add('metal', [box(1.5, .05, .05, IRON, -c + x, F1 + 2.1, -.05), box(1.5, .05, .05, IRON, -c + x, F1 + 6.9, -.05)]); } }
  // ---------- roofs, stage house, side along carrer de Sant Pau
  add('stone', prism([...PLOT.slice(0, 7).map(toOwn), [W / 2, -.7], [HM, -.7], [HM, -4.1], [-HM, -4.1], [-HM, -.7], [-W / 2, -.7], ...PLOT.slice(9).map(toOwn)], 0, 17.6, NEW)); add('plain', prism([[-HM, -.8], [HM, -.8], [HM, -9], [-HM, -9]], 5.8, TOP, C0)); add('roof', box(W - 1, .2, 15, GREY, 0, 17.8, -9)); add('plain', box(20, .1, 9, GREY, 0, TOP, -5));
  add('plain', [box(31, 9, 27, 0xc9c8c2, -7, 22, -27), box(30, 15, 23, 0xbfbeb8, 3, 25, -52)]); add('roof', [box(31.6, .4, 27.6, 0xd9dad6, -7, 26.6, -27), box(30.6, .4, 23.6, 0xcfd0cc, 3, 32.6, -52)]);
  { const a = toOwn([7.2, 4.1]), b = toOwn([-26.1, 46.4]), L = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), sg = Math.sin(ry) * -1 > 0 ? 0 : PI, n = far ? 5 : 11; for (let i = 0; i < n; i++) for (const [y, h] of [[7.6, 3], [12.4, 2.4]]) { const f = (i + .5) / n, at = [a[0] + (b[0] - a[0]) * f, 0, a[1] + (b[1] - a[1]) * f]; add('window', box(1.4, h, .1, GL, 0, y + h / 2, 0), at, ry + sg); add('stone', [box(1.8, .16, .3, NEW, 0, y + h + .08, 0), box(1.8, .16, .3, NEW, 0, y - .08, 0)], at, ry + sg); } }
  const list = []; const sign = (key, text, w, h, x, y, z, bg, fg) => list.push(k.decal(k.card(w, h, x, y, z), 1024, Math.round(1024 * h / w), (c, W2, H2) => { c.fillStyle = bg; c.fillRect(0, 0, W2, H2); c.fillStyle = fg; c.font = `600 ${H2 * .62}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W2 / 2, H2 * .54, W2 * .94); }, { key }));
  sign('liceu-sign', 'TEATRE DEL LICEU', 4.6, .7, 0, F2 + .1, .3, '#7d949a', '#f0e9d6');
  list.push(k.decal(paint(new THREE.CircleGeometry(.86, 24), 0xffffff, 0, TOP + 2.3, .4), 128, 128, (c, w) => { c.fillStyle = '#efe9d8'; c.fillRect(0, 0, w, w); c.translate(w / 2, w / 2); c.fillStyle = c.strokeStyle = '#201c18'; for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * Math.PI / 6); c.fillRect(-2, -w * .45, 4, w * .11); c.restore(); } c.lineWidth = 5; c.beginPath(); c.moveTo(-w * .2, -w * .1); c.lineTo(0, 0); c.lineTo(w * .1, -w * .36); c.stroke(); }, { glow: .8, key: 'liceu-clock' }));
  const g = P.plain; delete P.plain; list.push({ geo: k.merge(g.flat(3)), mat: flood(k, 'plain', 'liceu', 'kP.z > -1. ? .12 + .3 * exp(-abs(y - 7.) * .14) + .1 * smoothstep(15., 20., y) : .03') });
  return { parts: {}, joints: { theatre: { at: [CX, 0, CZ], rot: [0, Math.atan2(SA, CA), 0], parts: P, extra: list } } };
}
