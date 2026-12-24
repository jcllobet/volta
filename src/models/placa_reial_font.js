// Plaça Reial: the iron fountain of the Three Graces (Durenne foundry, 1876) and the two six-armed lamps,
// the first works of Antoni Gaudí to stand in a street. Own frame: x along the length of the square, 0,0 in the fountain.
const CX = 0, CZ = 0, CA = .68, SA = -.733, LAMP = 16;
const toMap = ([x, z]) => [+(x * CA + z * SA + CX).toFixed(2), +(-x * SA + z * CA + CZ).toFixed(2)];
const disc = (x, z, r, n) => Array.from({ length: n }, (_, i) => toMap([x + Math.cos(i / n * 2 * Math.PI) * r, z + Math.sin(i / n * 2 * Math.PI) * r]));

export const meta = {
  id: 'placa_reial_font', name: 'Font de les Tres Gràcies',
  about: 'The two six-armed lamps beside it were the first works of Antoni Gaudí to stand in a public street.',
  kind: 'landmark',
  at: [41.380091, 2.175278],
  solid: [disc(0, 0, 4.15, 16), disc(-LAMP, 0, .75, 8), disc(LAMP, 0, .75, 8)],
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
  const { THREE, box, cyl, lathe, plate, put, paint, spire, body, around } = k, far = detail > 0, PI = Math.PI;
  const { knob, rod } = masonry(k, far);
  const P = { plain: [], metal: [], paint: [], water: [], glow: [], clear: [], gold: [] }, G = 0x65705f, G2 = 0x778370, ST = 0xaf9c84, ST2 = 0x9a8871, IRON = 0x24272a, RED = 0x8e2a2c, MARB = 0x9b978f, GOLD = 0xb08a3a;
  const add = (slot, g, at = [0, 0, 0], ry = 0) => { const a = [g].flat(4).filter(Boolean); if (at[0] || at[1] || at[2] || ry) put(a, { at, rot: [0, ry, 0] }); P[slot].push(...a); };
  const turn = (n, a0, f) => { for (let i = 0; i < n; i++) f(a0 + i / n * 2 * PI, i); }, seg = far ? 16 : 48;

  // ---------- basin: a stone ring to sit on, eight metres across
  add('plain', lathe([[4.12, 0], [4.12, .1], [3.98, .16], [3.96, .36], [4.12, .44], [4.16, .54], [4.1, .62], [3.92, .65], [3.62, .65], [3.5, .6], [3.48, .1], [0, .1]], ST, seg)); if (!far) turn(16, .1, a => add('plain', box(.012, .5, .05, ST2, 0, .38, 0), [Math.sin(a) * 4.13, 0, Math.cos(a) * 4.13], a)); add('water', paint(new THREE.CircleGeometry(3.5, far ? 12 : 32), 0x6fa9a4, 0, .46, 0, -PI / 2));
  // ---------- iron pedestal with garlands and lion masks, big shell, the Graces, small shell
  add('metal', [spire(.95, .1, .5, G, 8, .9), spire(.72, .5, .75, G2, 8, .62), lathe([[.6, .75], [.66, .85], [.5, 1], [.42, 1.3], [.46, 1.6], [.36, 1.85], [.5, 2], [.8, 2.08], [1.5, 2.2], [1.86, 2.4], [1.95, 2.55], [1.9, 2.6], [1.78, 2.52], [1.3, 2.36], [.3, 2.34]], G, far ? 12 : 36), lathe([[.42, 2.34], [.42, 2.44], [.34, 2.5], [.34, 2.72], [.42, 2.78], [.4, 2.84], [0, 2.84]], G2, far ? 8 : 20)]);
  if (!far) { turn(4, PI / 4, a => { add('metal', [k.torus(.3, .055, G2).scale(1, 1, 1), knob(.12, G2, -.3, .1, 0), knob(.12, G2, .3, .1, 0)].map(g => put(g, { at: [0, 1.25, .5] })), [0, 0, 0], a); add('metal', [box(.18, .5, .22, G2, 0, .95, .62), box(.24, .1, .32, G2, 0, .62, .66)], [0, 0, 0], a + PI / 4); }); turn(8, 0, a => { add('metal', [k.ball(.13, G2, 0, 2.5, 1.95), knob(.09, G2, 0, 2.44, 2.07), knob(.1, G, 0, 2.62, 1.9)], [0, 0, 0], a); add('water', rod([Math.sin(a) * 2.08, 2.42, Math.cos(a) * 2.08], [Math.sin(a) * 2.5, .48, Math.cos(a) * 2.5], .018, 0xcfe4e6, 5, .04)); }); turn(24, 0, a => add('metal', knob(.06, G2, Math.sin(a) * 1.6, 2.22, Math.cos(a) * 1.6))); }
  add('water', paint(new THREE.CircleGeometry(1.75, far ? 10 : 24), 0x86b7b2, 0, 2.53, 0, -PI / 2));
  turn(3, .3, a => { const n = far ? 5 : 10, q = l => body(l, 0x7a836c, n), o = [ // each looks outwards, an arm on the next one's shoulder
    q([{ at: [.02, 2.84, .26], r: [.11, .1] }, { at: [0, 3.1, .25], r: [.12, .1] }, { at: [-.02, 3.45, .24], r: [.155, .13] }, { at: [-.02, 3.62, .23], r: [.165, .125] }, { at: [0, 3.82, .25], r: [.115, .09] }, { at: [.01, 4.04, .26], r: [.145, .11] }, { at: [.01, 4.17, .25], r: [.15, .075] }, { at: [.01, 4.23, .25], r: [.05, .05] }]), k.ball(.095, 0x7a836c, .02, 4.36, .27), k.ball(.07, 0x69725e, .02, 4.4, .19),
    q([{ at: [-.13, 4.15, .24], r: [.045, .045] }, { at: [-.3, 4.05, .2], r: [.04, .04] }, { at: [-.36, 4.22, -.02], r: [.03, .03] }]), q([{ at: [.15, 4.15, .24], r: [.045, .045] }, { at: [.27, 3.9, .3], r: [.038, .038] }, { at: [.16, 3.72, .38], r: [.03, .03] }]), k.skin([[.2, 3.68], [.24, 3.3], [.27, 2.86]].map(([r, y]) => Array.from({ length: 11 }, (_, i) => { const t = (i / 10 - .5) * 2.5, R = r + (i % 2) * .025; return [Math.sin(t) * R * .8, y + Math.sin(t) * .05, .17 + Math.cos(t) * R * .72]; })), 0x69725e)]; add('metal', far ? o.slice(0, 2) : o, [0, 0, 0], a); });
  add('metal', [lathe([[.12, 2.84], [.1, 4.3], [.18, 4.42], [.2, 4.5], [.4, 4.55], [.78, 4.7], [.92, 4.82], [.88, 4.86], [.6, 4.76], [.1, 4.74], [.1, 4.86], [.16, 4.96], [.08, 5.06], [0, 5.14]], G, far ? 10 : 30)]); if (!far) { turn(20, 0, a => add('metal', knob(.05, G2, Math.sin(a) * .9, 4.83, Math.cos(a) * .9))); turn(10, .2, a => add('water', rod([Math.sin(a) * .93, 4.8, Math.cos(a) * .93], [Math.sin(a) * 1.2, 2.56, Math.cos(a) * 1.2], .012, 0xcfe4e6, 4, .026))); }

  // ---------- Gaudí's lamps, 6 m: marble foot with a red drape, iron shaft, six red arms, lanterns, the helmet of Mercury with its snakes
  for (const s of [-1, 1]) { const at = [s * LAMP, 0, 0], n = far ? 6 : 12; add('plain', [spire(.62, 0, .12, MARB, 6, .62), spire(.55, .12, 1.1, MARB, 6, .36)], at); add('paint', [lathe([[.4, .92], [.43, 1.1], [.44, 1.32], [.38, 1.42], [.3, 1.46]], RED, n), lathe([[.32, 1.44], [.34, 1.54], [.2, 1.72], [.13, 1.86], [.12, 3.4], [.16, 3.44], [.12, 3.5], [.11, 4.7], [.06, 5.3]], IRON, n)], at);
    if (!far) turn(3, 0, a => { add('paint', [put(plate([[-.3, .2], [.3, .2], [.24, -.12], [0, -.42], [-.24, -.12]], .07, RED), { at: [0, 1.18, .42], rot: [-.12, 0, 0] })], at, a); add('gold', [put(plate([[-.17, .08], [.17, .08], [0, -.2]], .03, GOLD), { at: [0, 1.17, .47], rot: [-.12, 0, 0] }), box(.02, 1.1, .01, GOLD, 0, 2.55, .125)], at, a); add('paint', put(paint(new THREE.TorusGeometry(.12, .045, 5, 10), RED), { at: [0, 3.05, .13] }), at, a); });
    turn(6, 0, (a, i) => { const S = Math.sin(a), C = Math.cos(a), hi = i % 2, R = hi ? .62 : .86, y = hi ? 4.28 : 3.86, p = r => [S * r, 0, C * r]; add('paint', [rod([S * .1, 3.5, C * .1], [S * R * .6, 3.55, C * R * .6], .045, RED, 6), rod([S * R * .6, 3.55, C * R * .6], [S * R, y - .06, C * R], .04, RED, 6, .03)], at); if (!far) add('paint', [knob(.1, RED, S * R * .55, 3.55, C * R * .55), rod([S * .12, 3.2, C * .12], [S * R * .5, 3.5, C * R * .5], .025, RED, 5)], at);
      add('glow', cyl(.125, .1, .4, 0xffe6bc, far ? 6 : 10, S * R, y + .24, C * R), at); add('paint', [cyl(.12, .07, .07, IRON, 8, S * R, y, C * R), lathe([[.2, y + .43], [.21, y + .5], [.16, y + .58], [.07, y + .68], [.05, y + .78], [0, y + .82]], IRON, far ? 6 : 10, S * R, 0, C * R), ...(far ? [] : [0, 1, 2, 3].map(j => rod([S * R + Math.sin(j * PI / 2) * .115, y + .04, C * R + Math.cos(j * PI / 2) * .115], [S * R + Math.sin(j * PI / 2) * .15, y + .46, C * R + Math.cos(j * PI / 2) * .15], .01, IRON, 4)))], at); });
    add('paint', [lathe([[.06, 5.25], [.12, 5.35], [.1, 5.5], [.17, 5.62], [.18, 5.72], [.13, 5.86], [0, 5.94]], IRON, n)], at); if (!far) { for (const q of [-1, 1]) { add('paint', put(plate([[0, 0], [.18, .04], [.46, .3], [.34, .3], [.36, .4], [.2, .32], [.04, .2]], .03, IRON), { at: [q * .1, 5.66, 0], rot: [0, q > 0 ? 0 : PI, 0] }), at); add('paint', k.tube(Array.from({ length: 9 }, (_, i) => [Math.sin(i * 1.1 * q) * .15, 4.72 + i * .095, Math.cos(i * 1.1 * q) * .15]), .028, IRON, 30, 5), at); } } }
  return { parts: {}, joints: { square: { at: [CX, 0, CZ], rot: [0, Math.atan2(SA, CA), 0], parts: P } } };
}
