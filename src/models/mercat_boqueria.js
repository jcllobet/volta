// Mercat de Sant Josep, la Boqueria: the iron hall of 1914 and the gate of iron and coloured glass on the Rambla (1913).
// Own frame: 0,0 under the gate, x to the right for somebody who comes from the Rambla, z towards the Rambla.
const CX = 59.9, CZ = -31.5, CA = -.5505, SA = .8348;
const toMap = ([x, z]) => [+(x * CA + z * SA + CX).toFixed(2), +(-x * SA + z * CA + CZ).toFixed(2)];
const PLOT = [[-57.3, -.4], [-35.9, 34.8], [-32.3, 32.4], [-24.8, 44.7], [-17.9, 39.4], [-11.7, 50.4], [3.1, 43.3], [61.9, 7.8], [24, -49.7]];
const post = s => [[-.3, -.3], [.3, -.3], [.3, .3], [-.3, .3]].map(([a, b]) => toMap([s * 5.55 + a, b]));

export const meta = {
  id: 'mercat_boqueria', name: 'La Boqueria',
  about: 'The Ionic columns around it belong to a grand square of the 1840s; stalls hid them until the works of the year 2000.',
  kind: 'landmark',
  at: [41.38174, 2.17155],
  covers: [PLOT],
  solid: [PLOT, post(-1), post(1)],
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
  const { THREE, box, cyl, lathe, plate, put, paint, spire, hash } = k, far = detail > 0, PI = Math.PI;
  const { knob, rod, flat } = masonry(k, far);
  const P = { metal: [], paint: [], glow: [], clear: [], roof: [], plain: [], glass: [], matte: [], cloth: [] };
  const IRON = 0x24292c, IRON2 = 0x343b3e, ZINC = 0x9aa0a2, ZINC2 = 0xc4c8c6, ST = 0xb4a78f;
  const add = (slot, g, at = [0, 0, 0], ry = 0) => { const a = [g].flat(4).filter(Boolean); if (at[0] || at[1] || at[2] || ry) put(a, { at, rot: [0, ry, 0] }); P[slot].push(...a); };
  const sides = f => { for (const s of [-1, 1]) f(s); };
  const extra = [];

  // ---------- the gate: lattice posts, a flat arch, above it a fan of coloured glass, the shield of the market
  const H = 5.55, lo = x => 5.1 + 1.15 * Math.sqrt(Math.max(0, 1 - (x / 5.6) ** 2)), hi = x => 6.7 + 2.5 * Math.cos(x / 5.6 * PI / 2) ** .9;
  sides(s => { for (const [a, b] of [[-.2, -.2], [.2, -.2], [.2, .2], [-.2, .2]]) add('paint', box(.07, 6.9, .07, IRON, s * H + a, 3.45, b)); add('paint', [box(.62, .8, .62, IRON2, s * H, .4, 0), box(.56, .12, .56, IRON2, s * H, 5.1, 0), box(.6, .16, .6, IRON2, s * H, 6.9, 0), knob(.24, IRON2, s * H, 7.2, 0)]); if (!far) for (let i = 0; i < 9; i++) for (const z of [-.2, .2]) add('paint', [rod([s * H - .2, .85 + i * .47, z], [s * H + .2, 1.32 + i * .47, z], .015, IRON, 4), rod([s * H + .2, .85 + i * .47, z], [s * H - .2, 1.32 + i * .47, z], .015, IRON, 4)]); });
  { const n = far ? 8 : 24, X = i => -5.35 + 10.7 * i / n; for (let i = 0; i < n; i++) for (const f of [lo, hi, x => (lo(x) * .55 + hi(x) * .45)]) for (const z of [-.12, .12]) add('paint', rod([X(i), f(X(i)), z], [X(i + 1), f(X(i + 1)), z], f === hi || f === lo ? .07 : .03, IRON, 4));
    const col = [0xb8860f, 0x1f5d8a, 0xa3271f, 0x2f7a48, 0xc46a1a, 0x3b4f9a], m = far ? 8 : 16; for (let i = 0; i < m; i++) { const x0 = -5.3 + 10.6 * i / m, x1 = -5.3 + 10.6 * (i + 1) / m, c = (x0 + x1) / 2; if (Math.abs(c) < 1.25) continue; add('paint', box(.05, hi(x0) - lo(x0), .12, IRON, x0, (hi(x0) + lo(x0)) / 2, 0)); const mid = x => lo(x) * .55 + hi(x) * .45, q = (a, b, t) => add('glow', [flat([[x0 + .05, a(x0) + .06], [x1 - .05, a(x1) + .06], [x1 - .05, b(x1) - .05], [x0 + .05, b(x0) - .05]], t, 0, 0, .02), put(flat([[-x1 + .05, a(x1) + .06], [-x0 - .05, a(x0) + .06], [-x0 - .05, b(x0) - .05], [-x1 + .05, b(x1) - .05]], t, 0, 0, .02), { rot: [0, PI, 0] })]); q(lo, mid, k.hash(i, 1) > .5 ? 0x8a6a1c : 0x47752f); q(mid, hi, k.hash(i, 2) > .5 ? 0x24557c : 0x7d2a22);
      if (!far) for (const [y, r] of [[(lo(c) + mid(c)) / 2, .24], [(mid(c) + hi(c)) / 2, .3]]) for (const z of [.05, -.05]) { const g = [paint(new THREE.CircleGeometry(r, 14), col[(i * 5 + (y > 7 ? 2 : 0)) % 6]), paint(new THREE.CircleGeometry(r * .45, 10), col[(i * 3 + 1) % 6], 0, 0, .012)]; add('glow', g.map(e => put(e, { at: [c, y, z], rot: [0, z > 0 ? 0 : PI, 0] }))); if (z > 0) add('paint', paint(new THREE.TorusGeometry(r, .025, 4, 14), IRON, c, y, 0)); } }
    // crest of curls along the top
    if (!far) for (let i = 0; i < 13; i++) { const x = -4.8 + i * .8; add('paint', [paint(new THREE.TorusGeometry(.17, .025, 4, 10), IRON, x, hi(x) + .2, 0), knob(.07, IRON, x + .4, hi(x + .4) + .16, 0)]); }
    const shield = [[-1.15, 8.7], [1.15, 8.7], [1.2, 7.2], [.95, 6.3], [0, 5.6], [-.95, 6.3], [-1.2, 7.2]]; add('paint', [plate(shield, .24, 0x2b2d2c), put(k.torus(.1, .02, IRON), { at: [0, 5.55, 0] }), cyl(.62, .8, .5, 0xa8842e, 10, 0, 9.05, 0), ...(far ? [] : [-2, -1, 0, 1, 2].map(i => knob(.13, 0xa8842e, i * .3, 9.42, 0)))]);
    // the bat on the crown
    if (!far) add('paint', [knob(.16, IRON, 0, 9.75, 0), ...[-1, 1].map(s => put(plate([[0, 0], [.35, .22], [.75, .1], [.55, -.05], [.4, -.16], [.2, -.1]], .04, IRON), { at: [0, 9.75, 0], rot: [0, s > 0 ? 0 : PI, 0] }))]);
    const face = (c, w, h) => { c.fillStyle = '#d99a1c'; c.fillRect(0, 0, w, h); c.fillStyle = '#a3221c'; for (let i = 0; i < 4; i++) c.fillRect(w * (.14 + i * .22), h * .6, w * .07, h * .4); c.fillStyle = '#1d2a33'; c.fillRect(0, h * .08, w, h * .5); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#f2c84a'; c.font = `700 ${h * .11}px ${k.FONT}`; c.fillText('MERCAT', w / 2, h * .17); c.fillText('SANT JOSEP', w / 2, h * .3, w * .9); c.font = `700 ${h * .15}px ${k.FONT}`; c.fillStyle = '#ffffff'; c.fillText('LA BOQUERIA', w / 2, h * .47, w * .94); };
    for (const s of [1, -1]) { const g = flat(shield.map(([x, y]) => [x * .92, 7.2 + (y - 7.2) * .92]), 0xffffff), p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / 2.2 + .5; uv[i * 2 + 1] = (p.getY(i) - 5.72) / 2.86; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); extra.push(k.decal(put(g, { at: [0, 0, s * .13], rot: [0, s > 0 ? 0 : PI, 0] }), 384, 512, face, { glow: .9, key: 'boqueria-shield' })); } }
  // ---------- glass roof over the way in
  { const D = 18.6, n = far ? 3 : 7; for (let i = 0; i < n; i++) { const z = -.6 - i * (D - .6) / (n - 1); add('paint', [rod([-5.7, 6.2, z], [0, 8.3, z], .06, IRON, 4), rod([5.7, 6.2, z], [0, 8.3, z], .06, IRON, 4), rod([-5.7, 6.2, z], [5.7, 6.2, z], .035, IRON, 4), ...(far ? [] : [-3, 0, 3].map(x => rod([x, 6.2, z], [x, 8.3 - Math.abs(x) * .368, z], .025, IRON, 4))), ...[-1, 1].map(s => cyl(.09, .11, 6.2, IRON, 8, s * 5.55, 3.1, z))]); if (i < n - 1 && !far) add('glow', [spire(.05, 5.1, 5.3, 0xffe8c0, 8, .26)], [0, 0, z - 1.3]); }
    sides(s => { add('clear', put(box(6.1, .03, D, 0xcfe0dc), { at: [s * 2.86, 7.28, -D / 2 - .2], rot: [0, 0, -s * Math.atan2(2.1, 5.7)] })); for (const f of [0, .5, 1]) add('paint', box(.07, .07, D, IRON, s * 5.7 * f, 8.3 - 2.1 * f, -D / 2 - .2)); }); }

  // ---------- the hall: five naves side by side, louvres in the gables, open below, stalls inside
  const N = 5, w = 13.8, z0 = -20, L = 72, eave = 7.6, top = 11.4;
  for (let i = 0; i < N; i++) { const x = (i - 2) * w; sides(s => { const g = put(box(Math.hypot(w / 2, top - eave) + .2, .12, L, s > 0 ? ZINC : ZINC2), { at: [x + s * w / 4, (eave + top) / 2, z0 - L / 2], rot: [0, 0, -s * Math.atan2(top - eave, w / 2)] }); add('roof', g); }); add('paint', [box(1.6, .7, L - 4, IRON2, x, top + .3, z0 - L / 2), box(2.2, .1, L - 3, ZINC, x, top + .7, z0 - L / 2), box(.4, .4, L, ZINC, x + w / 2, eave, z0 - L / 2)]);
    for (const z of [z0, z0 - L]) { const o = z === z0 ? .06 : -.06; add('paint', put(plate([[-w / 2, 0], [w / 2, 0], [0, top - eave]], .08, IRON2), { at: [x, eave, z] })); add('paint', [box(w, .5, .2, IRON, x, eave - .2, z + o), rod([x - w / 2, eave, z + 2 * o], [x, top, z + 2 * o], .1, IRON, 4), rod([x + w / 2, eave, z + 2 * o], [x, top, z + 2 * o], .1, IRON, 4)]); if (!far) for (let j = -5; j <= 5; j++) { const X = j * 1.2, h = (top - eave) * (1 - Math.abs(X) / (w / 2)) - .2; if (h > .2) add('glass', box(1, h, .05, 0x39484c, x + X, eave + h / 2 + .1, z + 2 * o)); } }
    if (!far) for (let j = 0; j < 7; j++) for (const s of i === N - 1 ? [-1, 1] : [-1]) { const X = x + s * w / 2, z = z0 - .3 - j * 11.8; add('paint', [cyl(.13, .17, eave, IRON, 8, X, eave / 2, z), cyl(.28, .3, .9, IRON2, 8, X, .45, z), box(.5, .2, .5, IRON2, X, eave - .5, z)]); if (j < 2) for (const q of [-1, 1]) add('paint', rod([X, eave - 1.6, z], [X + q * 1.5, eave - .2, z], .04, IRON, 4)); } }
  // side and back walls: low stone, louvres of green iron
  const wall = (x, z, len, ry) => { add('plain', box(len, 1.1, .3, ST, 0, .55, 0), [x, 0, z], ry); add('paint', box(len, eave - 1.1, .12, 0x3b4a45, 0, (eave + 1.1) / 2, 0), [x, 0, z], ry); if (!far) { for (let i = 1; i < 12; i++) add('paint', box(len, .05, .2, 0x4b5c55, 0, 1.1 + i * .52, .06), [x, 0, z], ry); for (let i = 0; i <= len / 6; i++) add('paint', box(.22, eave, .3, IRON, -len / 2 + i * 6, eave / 2, .08), [x, 0, z], ry); } };
  sides(s => wall(s * (2.5 * w), z0 - L / 2, L, s * PI / 2)); wall(0, z0 - L, 5 * w, PI);
  // stalls behind the opening: awnings, slopes of fruit, warm lamps
  const fruit = [0xc8321f, 0xe08a1c, 0xe3b92a, 0x6f9a34, 0x8a2f55, 0xd9d3b8, 0x3f6e2f, 0xb8441f], cl = [0xa3261f, 0x2d6a45, 0xc9a22a, 0x28507a, 0xe3ddcd];
  for (let r = 0; r < (far ? 1 : 3); r++) for (let i = 0; i < 12; i++) { const x = (i - 5.5) * 5.7, z = z0 - 3.4 - r * 7.5; if (Math.abs(x) < 1.2) continue; add('matte', [box(4, .95, 2.6, 0xc6c2b8, x, .48, z), box(4.1, .1, 3, 0x86827a, x, .98, z)]); add('cloth', box(4.4, .5, 3.4, cl[(i * 3 + r) % 5], x, 2.95, z)); add('plain', box(3.6, 1.8, .1, 0xddd6c4, x, 1.95, z - 1.2)); add('glow', box(3.4, .05, .3, 0xffdfa8, x, 2.66, z + .5)); if (far) continue; for (const s of [-1, 1]) add('paint', box(.07, 1.8, .07, 0xd0d0cc, x + s * 1.95, 1.9, z + 1.2)); for (let c = 0; c < 6; c++) for (let j = 0; j < 2; j++) { const X = x - 1.65 + c * .66, Z = z + 1.15 - j * .62, Y = 1.06 + j * .22, f = fruit[Math.floor(hash(i * 7 + c, r * 3 + j) * 8)]; add('matte', [box(.6, .14, .56, 0x8a6a42, X, Y, Z), ...[-.16, .02, .18].map((d, q) => knob(.15, f, X + d, Y + .14, Z + (q % 2 ? .12 : -.1)))]); } }
  add('plain', box(5 * w, .06, L, 0x77736b, 0, .03, z0 - L / 2)); add('plain', box(5 * w - 1, eave, .1, 0x3a3833, 0, eave / 2, z0 - 26));
  // columns of the unfinished square of 1840, either side of the hall front
  if (!far) sides(s => { for (let i = 0; i < 5; i++) add('plain', k.column(6.6, .42, ST, 'ionic', 10), [s * (9 + i * 5.6), 0, z0 + 2.2]); add('plain', [box(27, 1, 1, ST, s * 20, 7.1, z0 + 2.2), box(27.4, .24, 1.4, 0xc3b79f, s * 20, 7.7, z0 + 2.2)]); });
  return { parts: {}, joints: { market: { at: [CX, 0, CZ], rot: [0, Math.atan2(SA, CA), 0], parts: P, extra } } };
}
