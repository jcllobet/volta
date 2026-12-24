// Santa Maria del Mar, 1329-83: the church the porters of the harbour built, plain walls between two slim octagonal towers.
// Own frame: x to the right for somebody on Plaça de Santa Maria, z out of the front, 0,0 in the middle of the front.
const CX = -16.55, CZ = 21.6, CA = .869, SA = -.4948;
const toMap = ([x, z]) => [+(x * CA + z * SA + CX).toFixed(2), +(-x * SA + z * CA + CZ).toFixed(2)];
const toOwn = ([x, z]) => [(x - CX) * CA - (z - CZ) * SA, (x - CX) * SA + (z - CZ) * CA];
const PLOT = [[-32, 12.8], [-1.3, 30.3], [30.5, -26.5], [32.6, -33.6], [31.4, -41.6], [27, -47.8], [20.6, -51.5], [12.6, -52.6], [4.5, -49.2], [1.1, -45]];

export const meta = {
  id: 'santa_maria_del_mar', name: 'Santa Maria del Mar',
  about: 'Harbour porters carried its stones down from Montjuïc on their backs; you can still see them in bronze on the main door.',
  kind: 'landmark',
  at: [41.3837, 2.1820],
  covers: [PLOT],
  solid: [PLOT, [[-9, 0], [9, 0], [9, 1.6], [-9, 1.6]].map(toMap)],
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
  const { THREE, box, plate, prism, put, paint, spire, hash } = k, far = detail > 0, PI = Math.PI;
  const { arch, move, flat, band, knob, rod, ringPts, win, pinn, gable, fig, parapet, corbels } = masonry(k, far);
  const P = { stone: [], plain: [], glass: [], timber: [], metal: [], paint: [], glow: [], roof: [] };
  const S0 = 0xac9e87, S1 = 0xbbae97, S2 = 0x988a74, S3 = 0x7f735f, DOOR = 0x4a2f22, GREEN = 0x55594c, IRON = 0x1b1c1d, GL = 0x33404a;
  const add = (slot, g, at = [0, 0, 0], ry = 0) => { const a = [g].flat(4).filter(Boolean); if (at[0] || at[1] || at[2] || ry) put(a, { at, rot: [0, ry, 0] }); P[slot].push(...a); };
  const window_ = (w, h, hex, o, at, ry = 0) => { const g = win(w, h, hex, { glass: GL, ...o }); add('stone', g.stone, at, ry); add('glass', g.glass, at, ry); };
  const sides = f => { for (const s of [-1, 1]) f(s); };

  // ---------- front: a middle wall 15 m wide and 32 m high, sloping shoulders, low outer bays
  const cut = [ringPts(4.25, far ? 16 : 32, 0, 24.6), move(arch(4.7, 9.9, 3.15), 0, .01)]; sides(s => cut.push(move(arch(1.7, 5, 1.6), s * 10.3, 19.2), move(arch(2.7, 8.6, 2.6), s * 11.2, 7.4), move(arch(1.7, 3.8, 1.6), s * 5.9, 12.2)));
  add('stone', plate([[-17.2, 0], [17.2, 0], [17.2, 19.5], [13.2, 21.6], [13.2, 24.4], [7.4, 27.4], [7.4, 32], [-7.4, 32], [-7.4, 27.4], [-13.2, 24.4], [-13.2, 21.6], [-17.2, 19.5]], .9, S0, cut), [0, 0, -.45]);
  sides(s => { window_(1.7, 5, S1, { r: 1.6, hood: .2, deep: .6 }, [s * 10.3, 19.2, 0]); window_(2.7, 8.6, S1, { r: 2.6, lights: 3, hood: .3, deep: .6 }, [s * 11.2, 7.4, 0]); window_(1.7, 3.8, S1, { r: 1.6, hood: .22, deep: .6 }, [s * 5.9, 12.2, 0]); });
  // mouldings run round the whole front; the wall is thicker below
  add('stone', [box(35, .35, .7, S1, 0, 17.9, .15), box(35, .28, .5, S1, 0, 6.4, .12), box(15.6, .5, 1.3, S1, 0, 32.1, -.4)]); sides(s => { add('stone', put(box(6.6, .4, 1.2, S1), { at: [s * 10.3, 26, -.4], rot: [0, 0, -s * Math.atan2(3, 5.8)] })); add('stone', box(3.4, 6.3, .45, S0, s * 15, 3.15, .15)); });
  // rose of about 1460: a wheel of flames
  { const Y = 24.6; add('glass', paint(new THREE.CircleGeometry(4.2, 24), GL, 0, Y, -.55)); add('stone', [paint(new THREE.TorusGeometry(4.45, .32, 6, far ? 16 : 40), S1, 0, Y, .05)]);
    if (!far) { const T = (r, t, x, y, n = 12) => add('stone', paint(new THREE.TorusGeometry(r, t, 4, n), S1, x, Y + y, -.35)); T(3.95, .16, 0, 0, 36); T(1.05, .12, 0, 0, 16); T(2.5, .09, 0, 0, 28); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, c = Math.cos(a), s = Math.sin(a); T(.6, .08, c * 3.25, s * 3.25); T(.52, .08, Math.cos(a + .26) * 1.78, Math.sin(a + .26) * 1.78, 10); T(.27, .06, Math.cos(a + .26) * 3.5, Math.sin(a + .26) * 3.5, 6); add('stone', rod([Math.cos(a) * 1.05, Y + s * 1.05, -.35], [Math.cos(a + .12) * 2.6, Y + Math.sin(a + .12) * 2.6, -.35], .07, S1, 4)); } } }
  // two great buttresses of the middle wall
  sides(s => { add('stone', [box(1.5, 17.9, 1.9, S0, s * 7.9, 8.95, .75), box(1.7, .3, 2.1, S1, s * 7.9, 17.9, .8), box(1.35, 13, 1.5, S0, s * 7.9, 24.2, .5), box(1.5, .24, 1.7, S1, s * 7.9, 30.8, .55)]); add('stone', pinn(1, 3.4, S1, 3), [s * 7.9, 30.8, .5]); if (!far) add('stone', [rod([s * 7.9, 30.2, 1.2], [s * 8, 30.5, 2.3], .16, S2, 6, .1), rod([s * 7.9, 17.6, 1.7], [s * 7.9, 17.8, 2.7], .15, S2, 6, .1)]); });
  // sockets of the scaffolding, never filled in
  if (!far) for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const x = -15.6 + i * 3.9, y = 2.4 + j * 2.9; if (Math.abs(x) < 8.7 || (Math.abs(Math.abs(x) - 11.2) < 1.8 && y < 24.6 && (y > 6.8 && y < 16.6 || y > 18.6)) || y > 24 - (Math.abs(x) - 9) * .6) continue; add('stone', box(.22, .26, .05, 0x3b342a, x, y, y < 6.3 && Math.abs(x) > 13.3 ? .4 : .03)); }

  // ---------- portal between two panels of blind tracery
  sides(s => { add('stone', [box(3.6, 10.2, 1.5, S0, s * 6.45, 5.1, .75), box(3.9, .4, 1.8, S1, s * 6.45, 10.2, .85), box(3.8, .7, 1.7, S2, s * 6.45, .35, .85), box(3.7, .2, 1.6, S1, s * 6.45, 4.1, .82)]); if (far) return;
    for (const x of [-1.1, 0, 1.1]) { add('stone', [put(band(.86, 3.1, .1, .2, S1, .75, 4), { at: [s * 6.45 + x, .8, 1.55] }), put(band(.86, 4, .1, .24, S1, .8, 4), { at: [s * 6.45 + x, 4.3, 1.56] }), ...gable(.98, 1.5, .16, S1, [], 3).map(g => put(g, { at: [s * 6.45 + x, 8.2, 1.62] })), paint(new THREE.TorusGeometry(.24, .05, 4, 8), S1, s * 6.45 + x, 7.3, 1.56)]); }
    for (const x of [-1.65, -.55, .55, 1.65]) add('stone', [box(.14, 9.6, .3, S1, s * 6.45 + x, 5.2, 1.55), knob(.16, S1, s * 6.45 + x, 10.6, 1.4)]); add('stone', fig(2, S1), [s * 4.95, 5.1, 1.9]); add('stone', spire(.32, 7.3, 8.6, S1, 4), [s * 4.95, 0, 1.9]); });
  const N = 5, out = 4.25, inn = 2.1; for (let i = 0; i < N; i++) { const f = i / (N - 1), a = out + (inn - out) * f, r = 5.7 + (3 - 5.7) * f, hex = i % 2 ? S1 : S0, z = 1.35 - i * .46; add('stone', put(band(a * 2, 6.6 + r, .56, .5, hex, r, far ? 5 : 12), { at: [0, 0, z] })); if (!far) sides(s => add('stone', [rod([s * (a + .06), .6, z + .27], [s * (a + .06), 6.6, z + .27], .11, S1, 6), box(.4, .34, .4, S1, s * (a + .08), 6.6, z + .24)])); }
  { const z = -.6; add('stone', flat(arch(4.8, 10, 3.2), S0, 0, 0, z - .02)); add('stone', [box(4.6, .7, .5, S1, 0, 6, z + .2), ...[-1, 1].map(s => box(.42, 5.8, .5, S1, s * 1.85, 2.9, z + .2))]); add('timber', [-1, 1].map(s => box(1.6, 5, .16, DOOR, s * .82, 3.1, z + .12))); if (!far) { add('metal', [-1, 1].flatMap(s => [...fig(.55, GREEN, s * .8, 3.6, z + .24), ...Array.from({ length: 24 }, (_, i) => knob(.05, GREEN, s * (.3 + i % 4 * .35), 1 + Math.floor(i / 4) * .72, z + .21))])); }
    add('stone', [...fig(2, S1, 0, 6.6, z + .5), ...fig(1.3, S1, -1.05, 6.5, z + .5), ...fig(1.3, S1, 1.05, 6.5, z + .5)]); }
  { const g0 = 8.8, tip = 17.3, half = 5.6, inside = arch(out * 2 + 1.12, 12.86, 6.26, 12).filter(p => p[1] > g0 + .02), up = inside.filter(p => p[0] > .001).sort((a, b) => a[1] - b[1]); add('stone', plate([[half, g0], [0, tip], [-half, g0], ...up.map(([x, y]) => [-x, y]), [0, 12.86], ...up.slice().reverse()], .3, S1, far ? [] : [ringPts(.5, 8, 0, 14.4), ringPts(.24, 6, 0, 15.6), ringPts(.24, 6, -.85, 13.6), ringPts(.24, 6, .85, 13.6)]), [0, 0, 1.5]); if (!far) sides(s => { for (let i = 0; i < 9; i++) { const f = (i + .5) / 9; add('stone', knob(.24, S1, s * (half * (1 - f) + .2), g0 + (tip - g0) * f + .1, 1.5)); } }); add('stone', [knob(.42, S1, 0, 17.4, 1.5), box(.16, 1, .16, S1, 0, 17.8, 1.5)]); }
  for (let i = 0; i < 3; i++) add('plain', box(9.4 - i * .5, .2, 2.6 - i * .5, 0x8e8576, 0, .1 + i * .2, .4 + (2.6 - i * .5) / 2 - .9));

  // ---------- the towers, 42 m
  sides(s => { const x = s * 15.75, z = -2.3, R = 2.72, t = far ? 6 : 8; add('stone', [spire(R, 0, 26.4, S0, 8, R - .06), spire(R + .22, 26.2, 26.7, S1, 8, R + .22), spire(R - .75, 26.7, 41, 0x3a342b, 8, R - 1.2), spire(R + .16, 31.5, 32, S1, 8, R + .16), spire(R + .3, 36.9, 37.5, S1, 8, R + .3), spire(R - .1, 41.3, 42, S1, 8, R - .1), spire(R - .55, 42, 42.8, S0, 8, R - .62)], [x, 0, z]);
    for (let i = 0; i < 8; i++) { const a = i * PI / 4, S = Math.sin(a), C = Math.cos(a); for (const [y, h, r, w, d] of [[26.7, 4.8, R - .1, .95, 3.6], [32, 4.9, R - .15, .95, 4.1], [37.5, 3.8, R - .55, .82, 3]]) { const W = 2 * r * Math.sin(PI / 8), ap = r * Math.cos(PI / 8) - .2; add('stone', plate([[-W / 2, 0], [W / 2, 0], [W / 2, h], [-W / 2, h]], .4, S0, [move(arch(w, d, w * .8), 0, .35)]), [x + S * ap, y, z + C * ap], a); if (!far) add('stone', [box(w * .1, d * .8, .12, S1, 0, .3 + d * .4, 0), box(.3, h, .34, S1, W / 2, h / 2, .06)], [x + S * ap, y, z + C * ap], a); }
      if (!far) { add('stone', parapet(2 * (R + .2) * Math.sin(PI / 8), .7, S1, .7), [x + S * (R + .2) * .924, 37.4, z + C * (R + .2) * .924], a); if (i % 2 === 0) for (const y of [8, 15, 22]) add('stone', box(.3, 1.3, .08, 0x3b342a, 0, y, 0), [x + S * (R - .02) * .924, 0, z + C * (R - .02) * .924], a); } }
    if (s > 0) add('metal', [...[0, 1, 2, 3].map(i => rod([Math.sin(i * PI / 2) * .9, 42.8, Math.cos(i * PI / 2) * .9], [0, 45.6, 0], .06, IRON)), rod([0, 45, 0], [0, 47, 0], .05, IRON), k.lathe([[.5, 43.2], [.4, 43.7], [.2, 44.2], [0, 44.3]], 0x5a5a48, 8)], [x, 0, z]); });

  // ---------- behind: chapels 13 m high and flush with the street, aisles 27 m between buttresses, nave 32 m
  const q = PLOT.map(toOwn), L = 65; add('stone', prism(q.map(([x, z], i) => i < 2 ? [x, -.9] : [x, z]), 0, 13, S0)); add('stone', prism(q.map(([x, z], i) => i < 2 ? [x * 1.01, -.9] : [x * 1.012, z * 1.003]), 12.5, 12.9, S1));
  { const mid = [[-13.2, -.9], [13.2, -.9], [13.2, -L + 1], [11, -L - 5], [6, -L - 9], [0, -L - 10.4], [-6, -L - 9], [-11, -L - 5], [-13.2, -L + 1]], hi = [[-7.4, -.9], [7.4, -.9], [7.4, -L + 1], [5.6, -L - 2], [2.6, -L - 4], [-2.6, -L - 4], [-5.6, -L - 2], [-7.4, -L + 1]]; add('stone', [prism(mid, 13, 26.4, S0), prism(mid.map(([x, z]) => [x * 1.02, z]), 26.4, 26.9, S1), prism(hi, 26, 31.4, S0), prism(hi.map(([x, z]) => [x * 1.03, z]), 31.4, 31.9, S1)]); add('plain', prism(hi, 31.9, 32, 0xa8745a));
    const face = (r, y, w, h, lights, bt) => { for (let i = 0; i < r.length - 1; i++) { const [a, b] = [r[i], r[i + 1]], D = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / D, (b[0] - a[0]) / D], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], sg = n[0] * m[0] + n[1] * (m[1] + 40) < 0 ? -1 : 1, ry = Math.atan2(n[0] * sg, n[1] * sg), c = Math.max(1, Math.round(D / bt)); for (let j = 0; j < c; j++) { const f = (j + .5) / c, x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f; if (D / c > w + .8) window_(w, h, S1, { lights, deep: -.04, hood: .2 }, [x, y, z], ry); if (y > 13 && j) { const g = j / c; add('stone', [box(1.1, 12.6, 2.6, S0, 0, 19.3, .9), box(1.2, .25, 2.8, S1, 0, 25.6, .9)], [a[0] + (b[0] - a[0]) * g, 0, a[1] + (b[1] - a[1]) * g], ry); } } } };
    face(q.slice(1), 5, 1.5, 5.6, 2, far ? 13 : 5.4); face([q[9], q[0]], 5, 1.5, 5.6, 2, far ? 13 : 5.4); face(mid.slice(1), 15.4, 2, 8.4, 3, 13); if (!far) sides(s => { for (let i = 0; i < 5; i++) add('stone', paint(new THREE.TorusGeometry(1.1, .18, 5, 14), S1), [s * 7.45, 28.9, -8 - i * 13], PI / 2); });
    // side door to carrer dels Sombrerers and to the Fossar
    sides(s => { const at = [s * 17.95, 0, -44], ry = s * PI / 2; add('stone', [box(6.4, 9.6, .7, S0, 0, 4.8, 0), box(6.7, .3, .9, S1, 0, 9.6, 0)], at, ry); for (let i = 0; i < 4; i++) add('stone', put(band(3.6 - i * .42, 6.4 - i * .3, .22, .24, i % 2 ? S1 : S0, 2.8 - i * .2), { at: [0, 0, .5 - i * .06] }), at, ry); add('timber', flat(arch(2.4, 5.4, 2.2), DOOR, 0, 0, .37), at, ry); }); }
  // wall lanterns beside the portal
  sides(s => { add('paint', [rod([s * 9.6, 4.4, .3], [s * 9.6, 4.6, 1.3], .04, IRON), box(.34, .06, .34, IRON, s * 9.6, 4.95, 1.3), spire(.2, 4.97, 5.25, IRON, 4)].map((g, i) => i === 2 ? put(g, { at: [s * 9.6, 0, 1.3] }) : g)); add('glow', box(.24, .46, .24, 0xffdca0, s * 9.6, 4.7, 1.3)); });
  const of = slot => { const g = P[slot]; delete P[slot]; return { geo: k.merge(g.flat(3)), mat: flood(k, slot, 'santa-maria-mar', 'kP.z > -6. ? .12 + .42 * exp(-y * .06) + .12 * smoothstep(24., 38., y) : .04 + .12 * exp(-y * .15)') }; };
  return { parts: {}, joints: { church: { at: [CX, 0, CZ], rot: [0, Math.atan2(SA, CA), 0], parts: P, extra: [of('stone')] } } };
}
