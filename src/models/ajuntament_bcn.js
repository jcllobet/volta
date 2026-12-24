// Casa de la Ciutat: the neoclassical front by Josep Mas i Vila (1831-47) with four giant Ionic columns on Plaça de Sant Jaume,
// and the Gothic front of 1399-1402 by Arnau Bargués round the corner on carrer de la Ciutat.
// Own frame: x to the right for somebody on the square, z out of the front, 0,0 in the middle of the side wings' plane.
const CX = -19.2, CZ = -20.65, CA = -.6458, SA = -.7635;
const toMap = ([x, z]) => [+(x * CA + z * SA + CX).toFixed(2), +(-x * SA + z * CA + CZ).toFixed(2)];
const toOwn = ([x, z]) => [(x - CX) * CA - (z - CZ) * SA, (x - CX) * SA + (z - CZ) * CA];
const PLOT = [[-34.3, -2.8], [-29.1, 2.3], [-29.9, 3.4], [-29.9, 5.3], [-25.4, 9.7], [-32.7, 17.4], [-9.2, 39.1], [36.8, 5.8], [14.1, -18.9], [10.3, -14.7], [-4.5, -28.3], [.3, -34.1], [-4.1, -38.5], [-14.4, -26.6], [-15.9, -27.7], [-25.7, -16.3], [-24.1, -15]];

export const meta = {
  id: 'ajuntament_bcn', name: 'Ajuntament de Barcelona',
  about: 'The Council of a Hundred first met here in 1373; the medieval front still hides round the corner in carrer de la Ciutat.',
  kind: 'landmark',
  at: [41.38232, 2.17740],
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
  const { arch, move, flat, band, knob, rod, ringPts, win, pinn, gable, fig, parapet, corbels } = masonry(k, far);
  const P = { stone: [], plain: [], window: [], glass: [], timber: [], paint: [], metal: [], cloth: [], glow: [] };
  const S0 = 0xaba291, S1 = 0xbbb3a2, S2 = 0x999080, OLD = 0x9c8c72, OLD2 = 0xaf9f84, WHITE = 0xcbc8bd, SHUT = 0xa89878, IRON = 0x1b1c1d, DOOR = 0x3a2a20, GL = 0x29323a, ROSE = 0xa08078;
  const add = (slot, g, at = [0, 0, 0], ry = 0) => { const a = [g].flat(4).filter(Boolean); if (at[0] || at[1] || at[2] || ry) put(a, { at, rot: [0, ry, 0] }); P[slot].push(...a); };
  const sides = f => { for (const s of [-1, 1]) f(s); }, W = 46.8, M = 1.9, HW = 7.5, F1 = 7.6, CORN = 19.6;
  const rect = (x, y, w, h) => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]];

  // ---------- side wings: arched openings below, tall windows with balconies, small windows above
  const bays = [10.3, 15.3, 20.3];
  sides(s => { const c = s * (HW + W / 2) / 2, L = W / 2 - HW, hole = []; for (const b of bays) { const x = s * b - c; hole.push(move(arch(2.1, 4.6, 1.05), x, 1.2), rect(x, 8.6, 1.5, 3.3), rect(x, 14.6, 1.3, 1.9)); } add('stone', plate([[-L / 2, 0], [L / 2, 0], [L / 2, CORN], [-L / 2, CORN]], .7, S0, hole), [c, 0, -.35]);
    add('stone', [box(L, 1.1, .2, S2, c, .55, .06), box(L, .4, .3, S1, c, F1 - .2, .1), box(L, .2, .42, S1, c, F1 + .1, .14), box(L, .2, .2, S1, c, 13.6, .06), box(L, .5, .2, S1, c, CORN - 1.6, .06), box(L + .3, .3, .7, S1, c, CORN - .5, .28), box(L + .5, .26, 1, S1, c, CORN - .15, .42), box(L, 1.1, .4, S0, c, CORN + .55, -.1), box(L, .2, .56, S1, c, CORN + 1.15, -.08)]); if (!far) { for (let i = 0; i < L / .5; i++) add('stone', box(.22, .2, .24, S1, c - L / 2 + .25 + i * .5, CORN - .75, .6)); for (let y = 1.35; y < F1 - .4; y += .62) for (const [x0, x1] of [[-L / 2, bays[0] - HW - L / 2 - 1.1], [bays[0] - HW - L / 2 + 1.1, bays[1] - HW - L / 2 - 1.1], [bays[1] - HW - L / 2 + 1.1, bays[2] - HW - L / 2 - 1.1], [bays[2] - HW - L / 2 + 1.1, L / 2]]) if (y < 5.9) add('stone', box(x1 - x0, .04, .02, 0x7b7466, c + s * (x0 + x1) / 2, y, .012)); }
    for (const b of bays) { const x = s * b; add('window', [box(2.1, 4.6, .05, GL, x, 3.5, -.5)]); if (!far) { for (let i = 0; i < 9; i++) add('paint', rod([x - .9 + i * .225, 1.2, -.2], [x - .9 + i * .225, 5.5, -.2], .016, IRON, 4)); add('paint', [box(2, .05, .04, IRON, x, 2.6, -.2), box(2, .05, .04, IRON, x, 4.7, -.2)]); } add('stone', put(band(2.1, 4.6, .22, .2, S1, 1.05, 8), { at: [x, 1.2, .05] })); add('stone', knob(.22, S1, x, 6, .12));
      win2(x, 8.6, 1.5, 3.3, 0); win2(x, 14.6, 1.3, 1.9, 0); add('stone', [box(2.2, .22, .5, S1, x, 12.3, .18), box(2.5, .2, .95, S1, x, 8.42, .42), box(2.4, .1, .16, S1, x, 9.36, .78)]); if (!far) for (let i = 0; i < 9; i++) add('stone', lathe([[.05, 0], [.09, .16], [.04, .4], [.07, .8]], S1, 5), [x + (i - 4) * .27, 8.52, .78]); } });
  function win2(x, y, w, h, z) { add('window', box(w, h, .05, GL, x, y + h / 2, z - .45)); add('stone', [box(w + .5, .24, .2, S1, x, y + h + .1, z + .06), box(.2, h, .18, S1, x - w / 2 - .1, y + h / 2, z + .05), box(.2, h, .18, S1, x + w / 2 + .1, y + h / 2, z + .05), box(w + .5, .16, .28, S1, x, y - .06, z + .08)]); if (far) return; add('paint', [box(.08, h, .07, WHITE, x, y + h / 2, z - .4), box(w, .07, .07, WHITE, x, y + h * .68, z - .4), ...[-1, 1].map(q => box(.42, h * .96, .05, SHUT, x + q * (w / 2 - .2), y + h / 2, z - .16))]); for (const q of [-1, 1]) for (let i = 1; i < h * 5; i++) add('paint', box(.34, .025, .03, 0x8f8062, x + q * (w / 2 - .2), y + i * .2, z - .125)); }

  // ---------- middle: door and two niches below, four Ionic columns through two floors, attic with the arms of the city
  { const hole = [move(arch(3, 6, 1.5), 0, .02), ...[-4.6, 4.6].map(x => move(arch(1.6, 3.4, .8), x, 1.7))]; add('stone', plate([[-HW, 0], [HW, 0], [HW, F1], [-HW, F1]], .9, S0, hole), [0, 0, M - .45]); sides(s => add('stone', [box(M, CORN, .3, S0, 0, CORN / 2, 0)], [s * (HW - .15), 0, M / 2], PI / 2));
    sides(s => add('stone', box(5.65, 1.1, .24, S2, s * 4.78, .55, M + .04))); add('stone', [box(15.3, .4, .4, S1, 0, F1 - .2, M + .1), box(15.5, .24, .7, S1, 0, F1 + .12, M + .16), put(band(3, 6, .45, .2, S1, 1.5, 9), { at: [0, 0, M + .05] }), knob(.4, S1, 0, 6.35, M + .1)]); add('timber', [box(3, 6, .1, 0x15110e, 0, 3, M - .85), ...[-1, 1].map(s => box(.12, 5.4, 1.2, DOOR, s * 1.44, 2.7, M - 1))]); add('glow', spire(.13, 4.5, 4.95, 0xffd9a0, 6, .2), [0, 0, M - .5]); add('paint', [spire(.24, 4.95, 5.2, IRON, 6), rod([0, 5.2, 0], [0, 5.95, 0], .02, IRON)], [0, 0, M - .5]); if (!far) for (let y = 1.35; y < 7; y += .62) add('stone', [box(1.9, .04, .02, 0x7b7466, -2.6, y, M + .012), box(1.9, .04, .02, 0x7b7466, 2.6, y, M + .012), box(1.8, .04, .02, 0x7b7466, -6.5, y, M + .012), box(1.8, .04, .02, 0x7b7466, 6.5, y, M + .012)]);
    for (const x of [-4.6, 4.6]) { add('stone', [flat(arch(1.6, 3.4, .8), S2, x, 1.7, M - .7), put(band(1.6, 3.4, .22, .18, S1, .8, 8), { at: [x, 1.7, M + .04] }), box(2.3, .26, .5, S1, x, 1.6, M + .1), box(1.1, .3, .7, S1, x, 1.85, M - .35), ...fig(2.4, 0xc4bdae, x, 2, M - .32)]); if (!far) add('stone', box(1.6, .55, .1, S2, x, .95, M + .1)); }
    // recessed wall behind the columns
    const wallHole = []; for (const x of [-4.6, 0, 4.6]) wallHole.push(rect(x, 8.6, 1.7, 3.4), rect(x, 14.6, 1.4, 2)); add('stone', plate([[-HW, F1], [HW, F1], [HW, CORN], [-HW, CORN]], .6, S0, wallHole), [0, 0, .2]); add('stone', box(15, .3, 2, S2, 0, F1 + .12, 1)); for (const x of [-4.6, 0, 4.6]) { win2(x, 8.6, 1.7, 3.4, .5); if (x) win2(x, 14.6, 1.4, 2, .5); add('stone', [box(2.4, 1.3, .12, ROSE, x, 13.25, .53), box(2.6, .14, .2, S1, x, 13.95, .55), box(2.6, .14, .2, S1, x, 12.55, .55)]); }
    for (const x of [-6.75, -2.3, 2.3, 6.75]) { add('stone', [box(1.5, .35, 1.4, S1, x, F1 + .42, M - .55), lathe([[.72, 8.2], [.74, 8.36], [.62, 8.5], [.58, 8.7], [.58, 12], [.5, 17.1], [.56, 17.2], [.5, 17.3]], S1, far ? 8 : 20, x, 0, M - .55), box(1.45, .2, 1.25, S1, x, 17.75, M - .55)]); if (!far) sides(s => add('stone', [put(cyl(.27, .27, 1.05, S1, 10), { at: [x + s * .5, 17.42, M - .55], rot: [PI / 2, 0, 0] })])); }
    if (!far) for (const [x, w] of [[-4.55, 3], [0, 3.1], [4.55, 3]]) { add('stone', [box(w, .16, .28, S1, x, 8.95, M - .4), box(w, .12, .26, S1, x, 8.05, M - .4)]); for (let i = 0; i < 10; i++) add('stone', lathe([[.05, 0], [.09, .16], [.04, .42], [.07, .82]], S1, 5), [x + (i - 4.5) * w / 10, 8.1, M - .4]); }
    add('stone', [box(15.3, .8, 1.9, S0, 0, 18.3, M - .75), box(15.4, .16, 2, S1, 0, 18.75, M - .75), box(15.7, .3, 2.3, S1, 0, CORN - .5, M - .6), box(16.2, .28, 2.7, S1, 0, CORN - .1, M - .45), box(14.6, 1.9, .9, S0, 0, CORN + .95, M - .6), box(14.9, .24, 1.2, S1, 0, CORN + 1.95, M - .6), box(6.2, 1, .8, S0, 0, CORN + 2.5, M - .6), box(6.4, .2, 1, S1, 0, CORN + 3, M - .6)]); if (!far) for (let i = 0; i < 30; i++) add('stone', box(.24, .2, .26, S1, (i - 14.5) * .52, CORN - .74, M + .5));
    // arms: shield, crown, two reclining figures, garlands
    const y = CORN + 3.1, z = M - .4; add('stone', [put(plate([[-.8, 1.6], [.8, 1.6], [.85, .6], [0, -.1], [-.85, .6]], .4, S1), { at: [0, y, z] }), cyl(.62, .5, .45, S1, 10, 0, y + 1.85, z)]); if (!far) { sides(s => add('stone', [k.body([{ at: [s * .9, y + .9, z], r: [.3, .3] }, { at: [s * 1.5, y + .5, z], r: [.42, .36] }, { at: [s * 2.3, y + .25, z], r: [.28, .25] }, { at: [s * 3, y + .1, z], r: [.12, .1] }], S1, 8), k.ball(.22, S1, s * .95, y + 1.4, z), knob(.3, S1, s * 3.6, CORN + 2.4, z), knob(.24, S1, s * 4.3, CORN + 2.3, z)])); for (let i = 0; i < 5; i++) add('stone', knob(.13, S1, (i - 2) * .28, y + 2.2, z)); }
    // the clock hangs in the middle, under the entablature
    add('metal', [paint(new THREE.TorusGeometry(.72, .13, 6, 20), 0x3b3d3b, 0, 15.6, 1.35), put(cyl(.68, .68, .22, 0x3b3d3b, 20), { at: [0, 15.6, 1.22], rot: [PI / 2, 0, 0] }), knob(.24, 0x3b3d3b, 0, 16.55, 1.3), rod([0, 16.4, 1.25], [0, 17.8, 1.25], .05, 0x3b3d3b), knob(.2, 0x3b3d3b, 0, 14.75, 1.3)]);
    add('stone', box(1.5, 2, .1, S2, 0, 15.6, .5)); }
  const dial = k.decal(paint(new THREE.CircleGeometry(.66, 24), 0xffffff, 0, 15.6, 1.36), 128, 128, (c, w) => { c.fillStyle = '#eeeade'; c.fillRect(0, 0, w, w); c.translate(w / 2, w / 2); c.strokeStyle = c.fillStyle = '#1a1a1a'; for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * Math.PI / 6); c.fillRect(-2, -w * .45, 4, w * .11); c.restore(); } c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(-w * .16, -w * .2); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(w * .12, -w * .36); c.stroke(); }, { glow: .8, key: 'ajuntament-clock' });
  // flags: one over the door, three on the attic
  const flag = (x, y, z, h, bars, w = 1.1) => { add('paint', rod([x, y, z], [x, y + h, z], .045, 0xd8d8d4, 6)); if (!far) bars.forEach((c, i) => { for (const t of [0, 1]) add('cloth', k.skin([0, 1, 2, 3].map(j => (t ? [1, 0] : [0, 1]).map(e => [x + .06 + (i + e) / bars.length * .5 + j * .14, y + h - .15 - (i + e) / bars.length * .5 - j * .5, z + .08 * Math.sin(j * 2 + i * .3) - t * .015])), c, { smooth: false })); }); };
  const Y = 0xd9a520, R = 0xa81e22; flag(-5.6, CORN + 2, M - .6, 5, [R, Y, Y, R]); flag(5.6, CORN + 2, M - .6, 5, [Y, R, Y, R, Y, R, Y, R, Y]); flag(6.6, CORN + 2, M - .6, 4.4, [0xe8e4da, R, R, 0xe8e4da]);
  add('paint', rod([0, 8.4, M + .1], [0, 12.4, M + 1.1], .035, 0xd8d8d4, 5)); if (!far) { [Y, R, Y, R, Y, R, Y, R, Y].forEach((c, i) => add('cloth', box(.08, 2.8, .02, c, (i - 4) * .08, 10.4, M + .95))); }

  // ---------- behind: the rest of the block, flat roofs
  const body = (r, y1, hex) => { add('stone', prism(r.map(toOwn), 0, y1, hex)); add('plain', prism(r.map(toOwn), y1, y1 + .08, 0xa56a4e)); };
  add('stone', prism([[-W / 2, -.7], [W / 2, -.7], [W / 2, -9], [-W / 2, -9]], 0, CORN, S0)); add('stone', box(15, CORN, .8, S0, 0, CORN / 2, -.4)); add('plain', box(W, .1, 8.6, 0xa56a4e, 0, CORN + .05, -4.8));
  sides(s => { for (let i = 0; i < 2; i++) for (const [y, w, h] of [[8.6, 1.4, 3], [14.6, 1.2, 1.8], [2, 1.3, 2.6]]) { const at = [s * (W / 2), 0, -2.8 - i * 3.6], ry = s * PI / 2; add('window', box(w, h, .06, GL, 0, y + h / 2, 0), at, ry); if (!far) add('stone', [box(w + .5, .22, .24, S1, 0, y + h + .1, .06), box(w + .6, .16, .34, S1, 0, y - .08, .08), box(.2, h, .2, S1, w / 2 + .1, y + h / 2, .05), box(.2, h, .2, S1, -w / 2 - .1, y + h / 2, .05)], at, ry); } add('stone', [box(.9, .3, 9, S1, s * W / 2, CORN - .3, -4.6)]); });
  body([[-28, -10.3], [-29.1, 2.3], [-29.9, 5.3], [-25.4, 9.7], [-32.7, 17.4], [-9.2, 39.1], [13, 23], [10.3, -14.7], [-3.4, -27.3], [-9, -22]], 15.5, S0); body([[-9.2, 39.1], [36.8, 5.8], [14.1, -18.9], [10.3, -14.7], [-6, 10]], 18, 0xa89f8c);
  // rows of windows on the later parts
  const run = (a, b, floors, step, hex) => { const p = toOwn(a), q = toOwn(b), L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.floor(L / step)), ry = Math.atan2(q[1] - p[1], -(q[0] - p[0])); for (let i = 0; i < n; i++) for (const [y, w, h] of floors) { const f = (i + .5) / n, at = [p[0] + (q[0] - p[0]) * f, 0, p[1] + (q[1] - p[1]) * f]; add('window', box(w, h, .08, GL, 0, y + h / 2, 0), at, ry); if (!far) add('stone', [box(w + .4, .18, .24, hex, 0, y + h + .08, 0), box(w + .5, .14, .34, hex, 0, y - .07, 0), box(.16, h, .22, hex, w / 2 + .08, y + h / 2, 0), box(.16, h, .22, hex, -w / 2 - .08, y + h / 2, 0)], at, ry); } }, FL = [[1.2, 1.4, 2.4], [6, 1.2, 2.2], [10.4, 1.2, 2], [14, 1.1, 1.6]];
  run([36.8, 5.8], [14.1, -18.9], FL, 3.6, S1); run([-9.2, 39.1], [36.8, 5.8], FL, far ? 7 : 3.8, S1); run([-32.7, 17.4], [-9.2, 39.1], FL.slice(0, 3), 3.8, S1); run([-34.3, -2.8], [-29.1, 2.3], FL.slice(0, 3), 3.4, S1);
  // ---------- the Gothic front
  { const p = toOwn([-4.5, -28.3]), q = toOwn([10.3, -14.7]), L = Math.hypot(q[0] - p[0], q[1] - p[1]), ry0 = Math.atan2(q[1] - p[1], -(q[0] - p[0])), at = (f, y = 0, d = .1) => [p[0] + (q[0] - p[0]) * f + Math.sin(ry0) * d, y, p[1] + (q[1] - p[1]) * f + Math.cos(ry0) * d], A = (slot, g, f, y, d) => add(slot, g, at(f, y, d), ry0);
    A('stone', box(L, 15.6, .3, OLD, 0, 7.8, 0), .5); A('stone', [box(L, .3, .5, OLD2, 0, 14, .2), box(L, .24, .4, OLD2, 0, 6.6, .16)], .5); A('stone', corbels(L, OLD2), .5, 13.8, .25); A('stone', parapet(L, 1.3, OLD2, 1.2), .5, 15.5, .1); for (const f of [.02, .26, .5, .74, .98]) A('stone', pinn(.5, 3, OLD2, 3), f, 15.5, .1);
    A('stone', flat(arch(3, 5.2, 1.5), 0x17120e, 0, 0, .17), .42); if (!far) for (let i = 0; i < 15; i++) { const t = (i + .5) / 15 * PI; A('stone', put(box(.36, 1.1, .16, i % 2 ? OLD2 : 0xa59578), { at: [Math.cos(t) * 2.05, 3.7 + Math.sin(t) * 2.05, .22], rot: [0, 0, t - PI / 2] }), .42); } A('stone', [...fig(1.6, 0xc4bdae, 0, 7.4, .5), box(1, .5, .7, OLD2, 0, 7.1, .4), spire(.5, 9.4, 11, OLD2, 6)].flat().map((g, i) => i === (far ? 2 : 6) ? put(g, { at: [0, 0, .45] }) : g), .42); if (!far) A('stone', [-1, 1].map(s => put(plate([[0, 0], [.5, .5], [.75, 1.3], [.3, 1]], .06, 0xb08a3a), { at: [s * .12, 8.2, .3], rot: [0, s > 0 ? 0 : PI, 0] })), .42);
    for (const f of [.13, .7, .9]) { const g = win(1.7, 3.6, OLD2, { deep: -.17, lights: 3, hood: .2, glass: GL }); A('stone', g.stone, f, 8.4, .05); A('glass', g.glass, f, 8.4, .05); if (!far) A('stone', gable(2.4, 2, .16, OLD2, [], 4), f, 11.6, .26); } for (const f of [.7, .9]) { const g = win(1.2, 2.4, OLD2, { deep: -.17, glass: GL }); A('stone', g.stone, f, 2.6, .05); A('glass', g.glass, f, 2.6, .05); } }
  // iron lamps with five lanterns before the door
  for (const x of [-9, 9]) { const z = 5.2; add('paint', lathe([[.42, 0], [.42, .3], [.2, .5], [.16, 1.2], [.08, 1.5], [.06, 4], [.03, 4.6]], IRON, far ? 5 : 10, x, 0, z)); for (let i = 0; i < 5; i++) { const a = i / 4 * 2 * PI, c = i < 4 ? Math.cos(a) * .62 : 0, s = i < 4 ? Math.sin(a) * .62 : 0, y = i < 4 ? 3.75 : 4.5; if (i < 4) add('paint', rod([x, 3.3, z], [x + c, y, z + s], .03, IRON, 4)); add('glow', spire(.11, y + .05, y + .42, 0xffdfae, 6, .17), [x + c, 0, z + s]); add('paint', spire(.2, y + .42, y + .68, IRON, 6), [x + c, 0, z + s]); } }
  const g = P.stone; delete P.stone;
  return { parts: {}, joints: { hall: { at: [CX, 0, CZ], rot: [0, Math.atan2(SA, CA), 0], parts: P, extra: [{ geo: k.merge(g.flat(3)), mat: flood(k, 'stone', 'ajuntament', 'kP.z > -1. ? .1 + .4 * exp(-abs(y - 8.) * .12) + .2 * smoothstep(17., 20., y) : .06') }, dial] } } };
}
