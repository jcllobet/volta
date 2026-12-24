// Barcelona Cathedral: Gothic church of 1298-1420 with its cloister; the front (1887-90) and the spire over the
// west bay (1906-13) are neo-Gothic. Own frame: x to the right for somebody who stands on the square, z out of the front,
// 0,0 under the great spire. One still joint turns it onto the map. The plan follows the mapped building parts.
const CX = 7.45, CZ = -20, CA = -.683, SA = -.7304;
const toMap = ([x, z]) => [+(x * CA + z * SA + CX).toFixed(2), +(-x * SA + z * CA + CZ).toFixed(2)];
const toOwn = ([x, z]) => [(x - CX) * CA - (z - CZ) * SA, (x - CX) * SA + (z - CZ) * CA];
const F = 14.2;                                                                 // plane of the front
const PLOT = [[-46.2, 15.8], [-40.2, 22.4], [-19.5, 41.6], [-18.2, 41.6], [-16.8, 43], [-16.8, 44.5], [-.9, 59.4], [25.9, 30.9], [35.4, 39.8], [38.1, 40.5], [46, 37.5], [47, 37.8], [48.9, 39.7], [54.7, 39.6], [60.5, 37.3], [61.4, 35.4], [64.3, 34.5], [66.8, 32], [66.9, 29.8], [69.3, 27.2], [70.3, 24.5], [69.5, 21], [70.7, 18.5], [69.9, 13.3], [66.3, 8.2], [64.5, 4.5], [55, -4.1], [55.8, -4.8], [47.3, -12.4], [46.7, -11.6], [11, -43.3], [9.5, -43.2], [.9, -35.2], [-8.5, -25.4], [-16.9, -14.4], [-27.6, -3], [-37.8, 8.2]];

export const meta = {
  id: 'catedral_barcelona', name: 'Catedral de Barcelona',
  about: 'Thirteen white geese live in the cloister, one for each year in the life of Saint Eulalia, who is buried in the crypt.',
  kind: 'landmark',
  at: [41.3840, 2.1762],
  covers: [PLOT],
  solid: [PLOT, [[-9.4, F], [9.4, F], [9.4, F + 4.6], [-9.4, F + 4.6]].map(toMap)],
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
  const { THREE, box, plate, prism, put, copy, paint, hash } = k, far = detail > 0, PI = Math.PI;
  const { arch, move, flat, band, knob, rod, ringPts, win, pinn, gable, fig, parapet, corbels, lace } = masonry(k, far);
  const P = { stone: [], plain: [], glass: [], window: [], roof: [], timber: [], paint: [], metal: [], glow: [], leaf: [] };
  const S0 = 0xa89d8c, S1 = 0xb7ac9a, S2 = 0x978c7c, S3 = 0x7f7566, OLD = 0xa08e72, OLD2 = 0x8f7e64, BRONZE = 0x4d5a4e, IRON = 0x1b1c1d, TILE = 0xa9765a, DOOR = 0x5a2f1c;
  const add = (slot, g, at = [0, 0, 0], ry = 0) => { const a = [g].flat(4).filter(Boolean); if (at[0] || at[1] || at[2] || ry) put(a, { at, rot: [0, ry, 0] }); P[slot].push(...a); };
  const window_ = (w, h, hex, o, at, ry = 0) => { const g = win(w, h, hex, o); add('stone', g.stone, at, ry); add('glass', g.glass, at, ry); };
  const sides = f => { for (const s of [-1, 1]) f(s); };

  // ---------- the front, 40 m wide in five bays
  const inner = { x: 11.45, w: 2.1, y: 9.2, h: 4.6 }, W = 40.2, TOP = 25.3;
  const holes = []; sides(s => { for (const [x, y, w, h] of [[11.45, 9.2, 1.9, 4.5], [17.35, 9.2, 1.6, 4.3], [11.45, 17, 3, 6.3], [17.35, 17.2, 2.1, 5.4]]) holes.push(move(arch(w, h), s * x, y)); });
  add('stone', plate([[-W / 2, 0], [-6.7, 0], [-6.7, 17], [6.7, 17], [6.7, 0], [W / 2, 0], [W / 2, TOP], [-W / 2, TOP]], .7, S0, holes), [0, 0, F - .35]);
  sides(s => {
    window_(1.9, 4.5, S1, { hood: .22, deep: .5 }, [s * 11.45, 9.2, F]); window_(1.6, 4.3, S1, { hood: .2, deep: .5 }, [s * 17.35, 9.2, F]);
    window_(3, 6.3, S1, { lights: 4, hood: .3, deep: .5, glass: 0x3a4c5c }, [s * 11.45, 17, F]); window_(2.1, 5.4, S1, { lights: 3, hood: .22, deep: .5, glass: 0x3a4c5c }, [s * 17.35, 17.2, F]);
    // gable with its angel over the big window
    add('stone', gable(4.7, 5.9, .4, S1, far ? [] : [[[-.75, 2.4], [.75, 2.4], [0, 4.4]]], 6), [s * 11.45, 22.4, F + .28]); add('stone', plate([[-2.6, 0], [2.6, 0], [2.6, 3], [-2.6, 3]], .3, S0, [move(arch(3.7, 2.2, 1.7), 0, .01)]), [s * 11.45, 22, F + .16]);
    add('stone', [...fig(1.9, S1), ...(far ? [] : [box(1.3, .5, .07, S1, -.0, 1.35, -.2)])], [s * 11.45, 28.4, F + .28]);
    // blind arcade, plinth, strings
    for (const [x0, x1] of [[9.2, 13.9], [15.9, 19.4]]) { const c = s * (x0 + x1) / 2, L = x1 - x0; add('stone', [box(L, 1.3, .5, S2, 0, .65, .2), box(L, .22, .5, S1, 0, 8.05, .2), box(L, .18, .36, S1, 0, 13.9 - 5.1, .1)], [c, 0, F]); add('stone', corbels(L, S1), [c, 16.2, F]);
      const n = Math.round(L / 1.15); if (!far) for (let i = 0; i < n; i++) { const x = c + (i - (n - 1) / 2) * L / n; add('stone', [put(band(L / n - .24, 5, .12, .22, S1, .8, 4), { at: [0, 1.3, .1] }), ...gable(L / n * .95, 1.5, .16, S1, [], 3).map(g => put(g, { at: [0, 6.2, .14] })), box(.12, 6.4, .3, S1, L / n / 2, 4.6, .14), box(L / n * .3, .14, .16, S2, 0, 3.4, .06)], [x, 0, F]); } }
    // buttresses: a stack of set-offs with niches, a pinnacle on top
    const stack = (x, list, top, d) => { let y = 0; for (const [y1, w, dd, hex] of list) { add('stone', [box(w, y1 - y, dd, hex, 0, (y + y1) / 2, dd / 2), box(w + .24, .2, dd + .12, S1, 0, y1 - .1, dd / 2 + .06)], [x, 0, F]); y = y1; } add('stone', pinn(top[0], top[1], S1, 5), [x, y, F + d]); };
    stack(s * 7.95, [[1.5, 2.7, 2.1, S2], [5, 2.5, 1.9, S0], [12.6, 2.3, 1.6, S0], [18.6, 2, 1.3, S0], [27, 1.8, 1.05, S0]], [1.25, 8, 0], .55);
    stack(s * 14.9, [[1.5, 2.3, 1.8, S2], [8.2, 2, 1.5, S0], [16.2, 1.7, 1.2, S0], [24.8, 1.45, .95, S0]], [1.1, 4.6, 0], .5);
    stack(s * 19.75, [[1.5, 1.6, 1.5, S2], [8.2, 1.4, 1.3, S0], [16.2, 1.25, 1.1, S0], [26, 1.1, .9, S0]], [1, 5.6, 0], .4);
    if (!far) { // figures under canopies on the portal buttresses, blind panels on the others
      for (const [y, h, n] of [[5.2, 2.2, 2], [13, 2.2, 2], [20.2, 2.4, 1]]) for (let i = 0; i < n; i++) { const x = s * 7.95 + (n > 1 ? (i - .5) * 1 : 0), z = F + (y < 6 ? 1.95 : y < 14 ? 1.65 : 1.35); add('stone', fig(h, S1), [x, y, z]); add('stone', [k.spire(.34, h + .5, h + 1.9, S1, 4), box(.72, .5, .6, S1, 0, h + .3, 0), box(.7, .2, .6, S2, 0, -.1, 0)], [x, y, z]); }
      add('stone', gable(1.9, 2.4, .2, S1, [], 4), [s * 7.95, 10, F + 1.66]); add('stone', gable(1.5, 2, .2, S1, [], 4), [s * 7.95, 24.6, F + 1.1]);
      for (const [y, h, z] of [[2.2, 4.4, 1.55], [9, 5.4, 1.25], [17, 5.6, 1]]) for (const o of [-.36, .36]) add('stone', put(band(.5, h, .08, .12, S1, .5, 3), { at: [s * 14.9 + o, y, F + z] }));
    }
    // parapets
    add('stone', corbels(4.6, S1), [s * 11.5, TOP, F]); add('stone', parapet(4.7, 1.5, S1), [s * 11.45, TOP, F - .1]); add('stone', corbels(4, S1), [s * 17.4, 24.6, F]); add('stone', parapet(4.2, 1.4, S1), [s * 17.4, TOP - .1, F + .1]);
  });
  // middle wall over the portal, ribbed, with its parapet
  add('stone', [box(13.6, 9, .5, S0, 0, 21.2, F - .05), box(13.6, .3, .8, S1, 0, 17.1, F + .1)]); add('stone', corbels(13.6, S1), [0, 25.6, F + .2]); add('stone', parapet(13.6, 1.5, S1), [0, 25.7, F + .35]); add('stone', parapet(13.6, 1, S2, .9), [0, 16.9, F + .75]);
  if (!far) for (const x of [2.6, 3.6, 4.6, 5.7]) sides(s => { add('stone', box(x === 3.6 ? .5 : .18, 8, .3, S1, s * x, 21.3, F + .3)); add('stone', put(band(.72, .9, .1, .16, S1, .55, 3), { at: [s * (x + .5), 24.4, F + .28] })); });
  sides(s => add('stone', pinn(.9, 5.4, S1, 4), [s * 2.9, 25.6, F + .3]));

  // ---------- portal: six orders stepping back, gable with a rose, doors under a tracery window
  const FL = 1.7, N = 6, out = 6.45, inn = 2.55, spring = 8.4; let zz = 0;
  for (let i = 0; i < N; i++) {
    const f = i / (N - 1), a = out + (inn + .3 - out) * f, z = F + 1.15 - i * .62, rise = 8.3 + (3.1 - 8.3) * f, t = (out - inn) / N + .02, hex = i % 2 ? S1 : S0; zz = z;
    add('stone', put(band(a * 2, spring + rise, t, .64, hex, rise, far ? 5 : 12), { at: [0, 0, z] })); if (far) continue;
    sides(s => { add('stone', [rod([s * (a + .08), FL, z + .34], [s * (a + .08), spring, z + .34], .13, S1, 6), box(.44, .4, .44, S1, s * (a + .1), spring, z + .3)]); if (i && i < 5) { add('stone', fig(2.3, S1), [s * (a + .28), 4, z + .42]); add('stone', [k.spire(.26, 6.8, 7.9, S1, 4), box(.5, .4, .5, S1, 0, 6.6, 0), box(.46, 2.2, .46, S2, 0, 2.8, 0)], [s * (a + .28), 0, z + .4]); } });
    const O = arch(a * 2 + t, spring + rise + t / 2, rise + t / 2, 14).slice(2); for (const [x, y] of O) add('stone', i % 2 ? knob(.2, S1, x, y, z + .36) : box(.16, .16, .14, S1, x, y, z + .34));
  }
  const back = zz - .3; add('stone', flat(arch(inn * 2 + .8, 11.6, 3.2), S0, 0, 0, back - .1)); add('window', flat(arch(4.4, 4.1, 2.9), 0x2c3338, 0, 7.4, back)); window_(4.4, 4.1, S1, { r: 2.9, lights: 4, deep: 0, glass: 0x2c3338 }, [0, 7.4, back + .04]);
  add('stone', [box(5.6, .6, .5, S1, 0, 7.05, back + .15), box(.5, 5.2, .45, S1, 0, FL + 2.6, back + .2)]); add('stone', fig(2.1, S1), [0, 4.2, back + .55]);
  sides(s => { add('timber', box(2.15, 5, .16, DOOR, s * 1.35, FL + 2.5, back + .08)); if (!far) for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) add('timber', box(.36, .44, .08, k.hash(i, j) > .5 ? 0x6a3a22 : 0x4c2817, s * (.6 + i * .5), FL + .4 + j * .6, back + .18)); });
  { // the gable
    const g0 = 11.2, tip = 25.9, half = 7, A = arch(out * 2 + 1.36, spring + 8.98 - g0, 8.98 - 0, 10).map(([x, y]) => [x, y]); const inside = arch(out * 2 + 1.36, spring + 8.98, 8.98, 12).filter(p => p[1] > g0 + .02);
    const right = inside.filter(p => p[0] > .001).sort((a, b) => a[1] - b[1]), left = inside.filter(p => p[0] < -.001).sort((a, b) => b[1] - a[1]), apex = [0, spring + 8.98];
    const cut = far ? [] : [ringPts(.4, 8, 0, 20), ...Array.from({ length: 8 }, (_, i) => ringPts(.34, 6, Math.cos(i * PI / 4) * .92, 20 + Math.sin(i * PI / 4) * .92)), ...Array.from({ length: 14 }, (_, i) => ringPts(.25, 6, Math.cos(i * PI / 7) * 1.66, 20 + Math.sin(i * PI / 7) * 1.66)), ringPts(.34, 6, 0, 22.6), ringPts(.26, 6, 0, 23.5), ringPts(.17, 6, 0, 24.2), ringPts(.25, 6, -.62, 22.1), ringPts(.25, 6, .62, 22.1), ringPts(.28, 6, -2.5, 18.5), ringPts(.28, 6, 2.5, 18.5)];
    const edge = y => half * (tip - y) / (tip - g0); add('stone', plate([[edge(g0 + .4), g0 + .4], [0, tip], [-edge(g0 + .4), g0 + .4], ...left.filter(p => p[1] > g0 + .5).reverse(), apex, ...right.filter(p => p[1] > g0 + .5).reverse()], .4, S1, cut), [0, 0, F + 1.5]);
    add('stone', flat([[-3.6, 17.5], [3.6, 17.5], [0, 25]], S3, 0, 0, F + .85));
    if (!far) { add('stone', [2.05, 1.32, .55].map(r => paint(new THREE.TorusGeometry(r, .09, 4, 24), S1, 0, 20, F + 1.72))); sides(s => { add('stone', put(box(.3, Math.hypot(half, tip - g0), .7, S1), { at: [s * half / 2, (g0 + tip) / 2, F + 1.5], rot: [0, 0, s * Math.atan2(half, tip - g0)] })); for (let i = 0; i < 13; i++) { const f = (i + .5) / 13; add('stone', knob(.26, S1, s * (half * (1 - f) + .3), g0 + (tip - g0) * f + .1, F + 1.5)); } }); }
    add('stone', [box(.3, 2, .3, S1, 0, 26.7, F + 1.5), box(1.1, .28, .28, S1, 0, 27, F + 1.5), knob(.4, S1, 0, 25.9, F + 1.5)]);
  }
  // steps to the door, railings before the arcades
  for (let i = 0; i < 9; i++) add('plain', box(18.4 - i * .5, .19, 4.5 - i * .42, i % 2 ? 0x8f877a : 0x978f82, 0, .095 + i * .19, F + (4.5 - i * .42) / 2)); add('plain', box(6.2, .1, 6, 0x8f877a, 0, FL - .06, F - 1.4));
  if (!far) sides(s => { for (const [x0, x1] of [[9.4, 13.7], [16.1, 19]]) { const L = x1 - x0, c = s * (x0 + x1) / 2, n = Math.round(L / .17); add('paint', [box(L, .05, .05, IRON, c, 2.75, F + 1.35), box(L, .05, .05, IRON, c, 1.05, F + 1.35)]); for (let i = 0; i <= n; i++) add('paint', box(.025, 2.2, .025, IRON, c - L / 2 + i / n * L, 1.9, F + 1.35)); add('stone', box(L, .8, .4, S2, c, .4, F + 1.35)); } });

  // ---------- the two outer towers of the front
  sides(s => {
    const x = s * 16.75, z = F - 3.5, R = 3.35, y0 = 24.8, y1 = 34.6, ap = R * Math.cos(PI / 8); add('stone', [k.spire(R + .25, y0, y0 + 2.6, S2, 8, R + .1), k.spire(R, y0 + 2.6, y1, S0, 8, R), k.spire(R + .3, y1 - .3, y1, S1, 8, R + .3)], [x, 0, z]);
    for (let i = 0; i < 8; i++) { const a = i * PI / 4, S = Math.sin(a), C = Math.cos(a); if (i % 2 === 0) { window_(1.15, 6.4, S1, { deep: -.03, hood: .2 }, [x + S * ap, y0 + 3, z + C * ap], a); add('stone', gable(2.1, 2.7, .25, S1, [], 4), [x + S * ap, y1 - 1, z + C * ap], a); } const b = a + PI / 8; add('stone', pinn(.7, i % 2 ? 6.6 : 5.2, S1, 3), [x + Math.sin(b) * R, y1 - 3.2, z + Math.cos(b) * R], b); }
    add('stone', lace(2.35, y1, 42, S2, { r2: .22, rows: 6, crockets: 8, size: .19 }), [x, 0, z]); add('stone', [box(.24, 1.7, .24, S2, 0, 42.7, 0), box(.95, .26, .24, S2, 0, 42.9, 0), knob(.36, S2, 0, 42, 0)], [x, 0, z]);
  });
  // ---------- the great spire: octagon with eight tall windows, gables and pinnacles, openwork cone, Saint Helena with the cross, 70 m
  {
    const R = 7.3, ap = R * Math.cos(PI / 8), y0 = 24, y1 = 48; add('stone', [k.spire(R + .9, y0, 34.6, S2, 8, R + .7), k.spire(R + .9, 34.6, 35, S1, 8, R + .1), k.spire(R - .1, 35, y1, S0, 8, R - .1), k.spire(R + .35, y1 - .4, y1, S1, 8, R + .35), k.spire(4.9, y1, 52.6, S0, 8, 4.1)]);
    for (let i = 0; i < 8; i++) {
      const a = i * PI / 4, S = Math.sin(a), C = Math.cos(a), b = a + PI / 8, Sb = Math.sin(b), Cb = Math.cos(b);
      window_(2.5, 11.2, S1, { lights: 3, deep: -.05, hood: .3, glass: 0x3a2f2a }, [S * ap, 36, C * ap], a); add('stone', gable(4, 5.2, .35, S1, far ? [] : [ringPts(.42, 6, 0, 1.9)], 7), [S * (ap + .15), 46.6, C * (ap + .15)], a); if (!far) add('stone', fig(1.7, S1), [S * (ap + .15), 51.7, C * (ap + .15)], a);
      add('stone', [box(1.5, 10, 1.7, S0, 0, 39.6, 0), box(1.7, .3, 1.9, S1, 0, 44.6, 0), box(1.9, 7, 2.1, S2, 0, 31.4, 0), box(1, 3.6, 1.1, S0, 0, 46.4, -.1)], [Sb * (R + .1), 0, Cb * (R + .1)], b); add('stone', pinn(.95, 9.4, S1, 6), [Sb * (R - .1), 47.4, Cb * (R - .1)], b); add('stone', pinn(.8, 5.6, S1, 4), [Sb * (R + .75), 43.4, Cb * (R + .75)], b);
      add('stone', pinn(.75, 7.4, S1, 5), [Sb * 4.4, 51.4, Cb * 4.4], b); if (!far) { add('stone', gable(2.4, 3.4, .22, S1, [ringPts(.3, 6, 0, 1.2)], 4), [S * 4.1, 52.2, C * 4.1], a); add('stone', put(band(1.3, 2.9, .14, .3, S2, 1.1, 4), { at: [S * 4.05, 49.4, C * 4.05], rot: [0, a, 0] })); add('stone', parapet(2 * (R + .8) * Math.sin(PI / 8), 1.1, S1, .9), [S * (ap + .85), 34.9, C * (ap + .85)], a); }
    }
    add('stone', lace(3.75, 52.4, 65.4, S1, { r2: .5, rows: 10, crockets: 14, size: .26 })); add('stone', [k.spire(.95, 65.2, 65.7, S1, 8, .95), k.spire(.6, 65.7, 66.6, S1, 8, .45)]); if (!far) add('stone', k.around(8, .8, () => knob(.2, S1, 0, 65.9, 0)));
    add('metal', [...fig(3, BRONZE, 0, 66.5, 0), rod([.42, 66.9, .2], [.42, 70.2, .2], .05, BRONZE), box(.7, .09, .07, BRONZE, .42, 69.7, .2)]);
  }

  // ---------- the old church behind: plain walls, flat terraces, buttresses
  const own = r => r.map(toOwn), body = (r, y0, y1, hex, cap = 1) => { const q = own(r); add('stone', prism(q, y0, y1, hex)); if (cap) { const c = q.reduce((s, p) => [s[0] + p[0] / q.length, s[1] + p[1] / q.length], [0, 0]); add('stone', prism(q.map(([x, z]) => { const d = Math.hypot(x - c[0], z - c[1]); return [x + (x - c[0]) / d * .22, z + (z - c[1]) / d * .22]; }), y1 - .7, y1 - .35, 0xb0a184)); } return q; };
  add('stone', prism([[-19.9, F - .7], [-6.9, F - .7], [-6.9, F - 2.9], [6.9, F - 2.9], [6.9, F - .7], [19.9, F - .7], [19.9, -34], [18.5, -52], [9, -64], [-9, -64], [-17, -52], [-19.9, -34]], 0, 22.6, OLD)); add('stone', box(40, 1.1, .5, OLD2, 0, 23.1, F - 1.2));
  sides(s => add('stone', box(.4, 1, 46, 0xb0a184, s * 19.6, 23, -10)));
  { const L = 62, z = -28; add('stone', [box(13.4, 6, L - 14, OLD, 0, 24.6, z + 6), box(13.9, .4, L - 14, 0xb0a184, 0, 27.4, z + 6)]); add('roof', put(k.roof(L - 14, 14, 2.2, TILE), { at: [0, 27.6, z + 6], rot: [0, PI / 2, 0] })); add('stone', k.spire(7.1, 22, 27.6, OLD, 8, 7.1), [0, 0, -52]); add('roof', k.spire(7.2, 27.6, 29.8, TILE, 8, .1), [0, 0, -52]); }
  sides(s => { for (let i = 0; i < 5; i++) { const z = -19 - i * 7.3; if (!far) { add('stone', k.put(paint(new THREE.TorusGeometry(1.25, .2, 5, 16), 0xb0a184), { at: [s * 6.75, 25, z + 3], rot: [0, PI / 2, 0] })); add('glass', k.put(paint(new THREE.CircleGeometry(1.15, 14), 0x2b3640), { at: [s * 6.76, 25, z + 3], rot: [0, s * PI / 2, 0] })); } } });
  // the wall along carrer dels Comtes, x = -19.5
  for (let i = 0; i < 6; i++) { const z = 9 - i * 6.6; add('stone', [box(1.5, 19, 1.3, OLD, 0, 9.5, 0), box(1.7, .3, 1.5, OLD2, 0, 19, 0)], [-20, 0, z]); if (i < 5) { window_(1.7, 7, 0xb0a184, { lights: 2, deep: -.04, hood: .22 }, [-19.95, 8.5, z - 3.3], -PI / 2); add('stone', corbels(5.2, OLD2), [-19.9, 7.2, z - 3.3], -PI / 2); } }
  // apse: the ring of chapels, fifteen metres, with a buttress at each corner and the high windows above
  { const q = own([[22, 27.2], ...PLOT.slice(8, 31), [40, -13], [24, 6]]); add('stone', prism(q, 0, 15, OLD)); add('stone', prism(q, 15, 15.4, OLD2)); const hi = own([[33, 32], [37.8, 27.3], [42.2, 31.3], [47.2, 34.1], [53.4, 34.3], [59.5, 32.2], [63.7, 27.4], [65.4, 21.6], [64.4, 15.7], [61.1, 11.1], [50.5, 1.5], [36, 6]]); add('stone', prism(hi, 15, 22.6, OLD)); add('stone', prism(hi, 22.6, 23.2, 0xb0a184));
    const walls = (r, y, h, w, lights) => { for (let i = 0; i < r.length - 1; i++) { const [a, b] = [r[i], r[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let n = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L]; if (n[0] * m[0] + n[1] * (m[1] + 45) < 0) n = [-n[0], -n[1]]; const ry = Math.atan2(n[0], n[1]); if (L > w + 1) window_(w, h, 0xb0a184, { lights, deep: -.04, hood: .2 }, [m[0], y, m[1]], ry); if (L > 2.4) add('stone', [box(1.1, 1 + y + h, 1.2, OLD2, 0, (1 + y + h) / 2, 0), ...pinn(.7, 3, 0xb0a184, 2).map(g => put(g, { at: [0, 1 + y + h, 0] }))], [a[0], 0, a[1]], ry); } };
    walls(q.slice(1, -3), 6, 6, 1.6, 2); walls(hi.slice(1, -1), 16, 4.6, 1.7, 2); }
  // the two medieval bell towers over the transept, 53 m; the northern one carries an iron cage for the hour bell
  for (const s of [-1, 1]) {
    const x = s * 17.35, z = -40, R = 6.3, ap = R * Math.cos(PI / 8); add('stone', [k.spire(R, 0, 41, OLD, 8, R - .15), k.spire(R + .25, 40.4, 41, 0xb0a184, 8, R + .25), k.spire(R - 1.6, 41, 50, 0x3a342c, 8, R - 1.6), k.spire(R + .1, 49.4, 51.6, OLD, 8, R + .1), k.spire(R + .4, 51.3, 51.7, 0xb0a184, 8, R + .4)], [x, 0, z]);
    for (let i = 0; i < 8; i++) { const a = i * PI / 4, w = 2 * R * Math.sin(PI / 8); add('stone', plate([[-w / 2, 0], [w / 2, 0], [w / 2, 8.6], [-w / 2, 8.6]], .7, OLD, [move(arch(1.75, 7), 0, .5)]), [x + Math.sin(a) * (ap - .36), 41, z + Math.cos(a) * (ap - .36)], a); add('stone', parapet(w, 1.4, 0xb0a184, .8), [x + Math.sin(a) * (ap + .05), 51.6, z + Math.cos(a) * (ap + .05)], a); if (!far) { add('stone', put(band(1.75, 7, .2, .3, 0xb0a184), { at: [x + Math.sin(a) * ap, 41.5, z + Math.cos(a) * ap], rot: [0, a, 0] })); add('stone', box(.5, 10, .5, 0xb0a184, 0, 46, 0), [x + Math.sin(a + PI / 8) * R, 0, z + Math.cos(a + PI / 8) * R], a + PI / 8); for (const y of [12, 22, 32]) add('stone', box(w + .1, .2, .16, 0xb0a184, 0, y, 0), [x + Math.sin(a) * (ap + .04), 0, z + Math.cos(a) * (ap + .04)], a); } }
    if (s < 0) { for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8, S = Math.sin(a), C = Math.cos(a); add('metal', [rod([S * 3.6, 51.6, C * 3.6], [S * 3.2, 56.5, C * 3.2], .08, IRON), rod([S * 3.2, 56.5, C * 3.2], [S * .5, 60.5, C * .5], .07, IRON)], [x, 0, z]); } add('metal', [k.lathe([[1.15, 53], [1, 53.5], [.75, 54.6], [.5, 55.2], [0, 55.4]], 0x5a5a48, far ? 6 : 12), rod([0, 55.4, 0], [0, 64, 0], .07, IRON), put(paint(new THREE.TorusGeometry(3.2, .08, 4, 16), IRON), { at: [0, 56.5, 0], rot: [PI / 2, 0, 0] })], [x, 0, z]); }
  }
  // ---------- side doors: Sant Iu under the north tower; Santa Llúcia and Santa Eulàlia at the cloister
  const door = (w, h, rise, n, hex, at, ry) => { add('stone', plate([[-w / 2 - 2, 0], [w / 2 + 2, 0], [w / 2 + 2, h + 2.6], [-w / 2 - 2, h + 2.6]], .5, hex, [move(arch(w, h, rise), 0, .01)]), at, ry); for (let i = 0; i < n; i++) { const W2 = w - .1 - i * .42; add('stone', put(band(W2, h - i * .21, .1, .2, 0xb0a184, Math.max(W2 / 2, rise - i * .21)), { at: [0, 0, .28 - i * .16] }), at, ry); } add('timber', flat(arch(w - n * .42, h - n * .21, rise - n * .21), DOOR, 0, 0, .02), at, ry); add('stone', corbels(w + 4, 0xb0a184), [at[0], h + 2.7, at[2]], ry); };
  add('stone', [box(3.4, 17.5, 13, OLD2, -21.2, 8.75, -40)]); door(3.6, 7.2, 3, 5, OLD, [-23.1, 0, -40], -PI / 2); if (!far) for (let i = 0; i < 11; i++) add('stone', put(band(.8, 5, .1, .2, 0xb0a184, .7, 3), { at: [-23, 10.6, -45 + i], rot: [0, -PI / 2, 0] }));
  { // cloister and chapels towards carrer del Bisbe
    body([[-46.2, 15.8], [-37.8, 8.2], [-27.8, 20], [-24, 24], [-22, 22.6], [-3.4, 39.8], [-1, 42], [9, 31.5], [18, 26.6], [24.4, 32.5], [8.3, 49.6], [-.9, 59.4], [-16.8, 44.5], [-16.8, 43], [-18.2, 41.6], [-19.5, 41.6], [-40.2, 22.4]], 0, 10, OLD, 0); body([[-37.8, 8.2], [-27.8, 20], [-16.6, 8.2], [-7.4, 4.9], [-7.5, -1.5], [-16.9, -14.4], [-27.6, -3]], 0, 17, OLD); body([[-22.7, 14.7], [-19.4, 17.8], [-7.4, 4.9], [7, 18.1], [15, 23.8], [22, 14], [-7, -6.6]], 0, 15, OLD, 0);
    const z = 14.45; door(2.7, 4.6, 1.35, 5, OLD, [58, 0, z], 0); add('stone', [box(10.5, .3, .6, 0xb0a184, 57.6, 10, z)]); if (!far) for (const x of [24, 29, 41, 47]) { window_(1.1, 3.4, 0xb0a184, { deep: -.04, hood: .18 }, [x, 7, x > 36 ? z - .2 : z - .3]); }
    door(3.2, 6, 2.8, 5, OLD, [63.7, 0, -9], PI / 2); if (!far) { add('stone', gable(5.4, 5, .3, 0xb0a184, [], 7), [63.95, 6.2, -9], PI / 2); for (const zz of [1, -4, -16, -21]) window_(1, 2.2, 0xb0a184, { lights: 2, deep: -.04 }, [63.6 - (1 - zz) * .01, 5, zz], PI / 2); }
    const palms = [[-8, 24], [0, 31], [-13, 21]]; for (const p of palms.slice(0, far ? 1 : 3)) { const [x, zz] = toOwn(p), H = 13 + hash(p[0], 3) * 4; add('timber', rod([x, 0, zz], [x + .4, H, zz], .22, 0x6b5a45, 6, .16)); for (let i = 0; i < (far ? 6 : 14); i++) { const a = i * 2.4, r = 2.6; add('leaf', k.skin([[[x + .4, H, zz], [x + .4, H + .05, zz + .02]], ...[.4, .75, 1].map(f => { const X = x + .4 + Math.sin(a) * r * f, Z = zz + Math.cos(a) * r * f, y = H + Math.sin(f * 2.4) * (1.3 - (i % 3) * .5) - f * f * (i % 3); return [[X - Math.cos(a) * .3, y - .1, Z + Math.sin(a) * .3], [X + Math.cos(a) * .3, y - .1, Z - Math.sin(a) * .3]]; })], 0x55663a, { smooth: false })); } }
  }
  const stone = P.stone; delete P.stone; const m = flood(k, 'stone', 'catedral-bcn', 'kP.z > 13. && abs(kP.x) < 20.9 || y > 33. ? (y < 27. ? .16 + .5 * exp(-y * .07) : .3 + .16 * smoothstep(34., 50., y)) : .05 + .1 * exp(-y * .1)');
  return { parts: {}, joints: { church: { at: [CX, 0, CZ], rot: [0, Math.atan2(SA, CA), 0], parts: P, extra: [{ geo: k.merge(stone), mat: m }] } } };
}
