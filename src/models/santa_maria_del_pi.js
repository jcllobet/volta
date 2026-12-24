// Santa Maria del Pi, 1319-1391 and later: one nave, bare walls, a rose ten metres wide and a squat octagonal bell tower of 54 m.
// Own frame: x to the right for somebody on Plaça del Pi, z out of the front, 0,0 in the middle of the front.
const CX = -13.55, CZ = -31.4, CA = -.6095, SA = -.7928;
const toMap = ([x, z]) => [+(x * CA + z * SA + CX).toFixed(2), +(-x * SA + z * CA + CZ).toFixed(2)];
const toOwn = ([x, z]) => [(x - CX) * CA - (z - CZ) * SA, (x - CX) * SA + (z - CZ) * CA];
const PLOT = [[-34.3, 6.2], [-24, 7.2], [-23.9, 13.1], [-19.7, 14.3], [-19.2, 10.5], [-6.9, 2.4], [1.4, 13.5], [-2.2, 17], [-15.7, 23.8], [-11.2, 32.6], [-.3, 29.2], [5.6, 26.1], [11.1, 21], [16.5, 18.4], [19.9, 19.9], [27.6, 11.7], [37.2, 2.6], [37.1, -5.2], [34.5, -12.6], [-4.6, -42], [-6.4, -40.7], [-20.7, -22.1], [-21.2, -18.6]];

export const meta = {
  id: 'santa_maria_del_pi', name: 'Santa Maria del Pi',
  about: 'Josep Maria Jujol, who worked with Gaudí, rebuilt the great rose from old photographs after the church burned in 1936.',
  kind: 'landmark',
  at: [41.3820, 2.1739],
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
  const { THREE, box, plate, prism, put, paint, spire } = k, far = detail > 0, PI = Math.PI;
  const { arch, move, flat, band, knob, rod, ringPts, win, gable, corbels } = masonry(k, far);
  const P = { stone: [], plain: [], glass: [], timber: [], paint: [] };
  const S0 = 0xa0937f, S1 = 0xb0a48f, S2 = 0x8b7e6b, WARM = 0x85715f, WARM2 = 0x95826f, GL = 0x55626a, DOOR = 0x2f2a27;
  const add = (slot, g, at = [0, 0, 0], ry = 0) => { const a = [g].flat(4).filter(Boolean); if (at[0] || at[1] || at[2] || ry) put(a, { at, rot: [0, ry, 0] }); P[slot].push(...a); };
  const window_ = (w, h, hex, o, at, ry = 0) => { const g = win(w, h, hex, { glass: 0x39444c, ...o }); add('stone', g.stone, at, ry); add('glass', g.glass, at, ry); };
  const sides = f => { for (const s of [-1, 1]) f(s); };
  const W = 23.4, H = 27, L = 54;

  // ---------- front: a wall like a cliff, with the rose
  add('stone', plate([[-W / 2, 0], [W / 2, 0], [W / 2, 15.4], [8.6, 17], [8.6, H], [-8.6, H], [-8.6, 17], [-W / 2, 15.4]], .9, S0, [ringPts(5, far ? 16 : 36, 0, 20), move(arch(3.5, 8.3, 2.45), 0, .01)]), [0, 0, -.45]); add('stone', [box(17.8, .4, 1.4, S1, 0, H, -.4), box(17.4, .3, .5, S1, 0, 14.6, .1), box(W, .24, .3, S1, 0, 6, .08)]);
  add('glass', paint(new THREE.CircleGeometry(4.95, far ? 16 : 32), GL, 0, 20, -.3)); add('stone', paint(new THREE.TorusGeometry(5.05, .22, 5, far ? 16 : 40), S1, 0, 20, .04));
  if (!far) { const T = (r, t, x, y, n = 10) => add('stone', paint(new THREE.TorusGeometry(r, t, 4, n), S1, x, 20 + y, -.2)); T(1.05, .1, 0, 0, 18); T(2.9, .07, 0, 0, 30); T(4.55, .09, 0, 0, 36); T(.45, .07, 0, 0); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, c = Math.cos(a), s = Math.sin(a), b = a + PI / 12; add('stone', rod([c * 1.05, 20 + s * 1.05, -.2], [c * 4.6, 20 + s * 4.6, -.2], .08, S1, 4)); T(.55, .06, Math.cos(b) * 3.75, Math.sin(b) * 3.75); T(.36, .05, Math.cos(b) * 2.35, Math.sin(b) * 2.35, 8); } }
  sides(s => { const x = s * 9.4; add('stone', [spire(1.75, 0, 15.2, S0, 8, 1.7), spire(1.9, 15, 15.4, S1, 8, 1.9), spire(1.6, 15.4, 26.6, S0, 8, 1.55), spire(1.85, 26.4, 27.6, S1, 8, 1.8)], [x, 0, -.1]); add('stone', box(2.4, 15, 1.2, S0, s * 11, 7.5, -.1)); });
  // portal in a frame of blind arches under a frieze
  { add('stone', [plate([[-6.4, 0], [6.4, 0], [6.4, 13], [-6.4, 13]], 1, S0, [move(arch(5.9, 10.6, 4.9), 0, .02)]), box(13.2, .35, 1.4, S1, 0, 13.1, .15), box(13, .24, 1.2, S1, 0, 6, .1)].map(g => put(g, { at: [0, 0, .75] })));
    if (!far) { sides(s => { for (let i = 0; i < 4; i++) add('stone', put(band(.55, 3.7, .09, .2, S1, .55, 4), { at: [s * (3.75 + i * .76), 6.4, 1.3] })); for (let i = 0; i < 4; i++) add('stone', box(.12, 5.8, .22, S1, s * (3.4 + i * .95), 3, 1.3)); }); for (let i = 0; i < 16; i++) add('stone', [put(band(.56, 1.5, .08, .2, S1, .5, 3), { at: [(i - 7.5) * .8, 11.2, 1.3] }), knob(.14, S1, (i - 7.5) * .8, 13, 1.75)]); }
    for (let i = 0; i < 6; i++) { const a = 2.8 - i * .25, r = 4.6 - i * .42; add('stone', put(band(a * 2, 5.9 + r, .26, .34, i % 2 ? S1 : S2, r, far ? 4 : 10), { at: [0, 0, 1.2 - i * .3] })); if (!far) sides(s => add('stone', rod([s * a, .3, 1.35 - i * .3], [s * a, 5.9, 1.35 - i * .3], .09, S1, 5))); }
    add('stone', flat(arch(3.6, 8.4, 2.5), S1, 0, 0, -.35)); add('stone', [box(3.4, .5, .3, S1, 0, 5.4, -.25), ...(far ? [] : [-1, 0, 1].map(i => put(band(.62, i ? 1.3 : 1.8, .08, .16, S2, .5, 4), { at: [i * .8, 5.9, -.28] })))]); add('timber', box(2.9, 5, .12, DOOR, 0, 2.5, -.28)); if (!far) add('stone', gable(6.6, 5.4, .2, S1, [arch(6, 4.4, 4.1, 8).map(([x, y]) => [x * .94, y * .98 + .02])], 7), [0, 7.4, 1.35]); sides(s => add('stone', [box(1.9, 2.6, .12, S1, s * 9.2, 3.2, 1.75), box(1.4, 2.1, .14, S2, s * 9.2, 3.1, 1.78)])); }

  // ---------- nave: chapels between the buttresses below, tall piers above
  { const y0 = 13.2, x = W / 2, ch = [[-x, -.9], [x, -.9], [x, -L + 9], [8, -L - 1], [-8, -L - 1], [-x, -L + 9]], na = [[-8.2, -.9], [8.2, -.9], [8.2, -L + 7], [4.4, -L + 1.5], [-4.4, -L + 1.5], [-8.2, -L + 7]]; add('stone', [prism(ch, 0, y0, S0), prism(ch.map(([a, b]) => [a * 1.012, b]), y0 - .1, y0 + .25, S1), prism(na, y0, H - .6, S0), prism(na.map(([a, b]) => [a * 1.03, b]), H - .6, H - .2, S1)]);
    sides(s => { for (let i = 0; i < 7; i++) { const z = -4.2 - i * 6.7; add('stone', [box(3.6, 12.6, 1.5, S0, s * 9.9, y0 + 6.3, z), box(3.8, .3, 1.7, S1, s * 9.9, y0 + 12.7, z)]); if (i < 6) { window_(1.5, 6, S1, { lights: 2, deep: -.03, hood: .2 }, [s * (x + .02), 5.6, z - 3.35], s * PI / 2); window_(2, 8.2, S1, { lights: 2, deep: -.03, hood: .18 }, [s * 8.24, 15.6, z - 3.35], s * PI / 2); } if (!far) add('stone', rod([s * 11.6, y0 + 12.2, z], [s * 12.7, y0 + 12.5, z], .15, S2, 5, .1)); }
      add('stone', box(.2, .22, L - 10, S1, s * (x + .05), 4.6, -L / 2 + 3)); });
    for (const [a, b] of [[ch[2], ch[3]], [ch[3], ch[4]], [ch[4], ch[5]]]) { const D = Math.hypot(b[0] - a[0], b[1] - a[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], ry = Math.atan2(m[0], m[1] + 38); window_(1.6, 6, S1, { deep: -.05, hood: .2 }, [m[0], 5.6, m[1]], D > 14 ? PI : Math.atan2(-(b[1] - a[1]), b[0] - a[0]) + PI); add('stone', [box(1.5, 25.8, 3, S0, 0, 12.9, -1)], [a[0] * .8, 0, a[1] + 1], ry); }
    // door to Plaça de Sant Josep Oriol: round arches of the older church
    const at = [-x - .05, 0, -27], ry = -PI / 2; add('stone', box(5, 8.4, .5, S0, 0, 4.2, 0), at, ry); for (let i = 0; i < 4; i++) add('stone', put(band(3 - i * .36, 5.8 - i * .24, .2, .26, i % 2 ? S1 : S2, 2.5 - i * .2), { at: [0, 0, .42 - i * .07] }), at, ry); add('timber', flat(arch(2, 5, 1.8), DOOR, 0, 0, .27), at, ry); }

  // ---------- bell tower, 54 m, three metres and a half thick at the foot
  { const [x, z] = toOwn([10.9, 14.4]), R = 6.45, ap = R * Math.cos(PI / 8); add('stone', [spire(R, 0, 39.5, WARM, 8, R - .1), spire(R + .2, 24, 24.4, WARM2, 8, R + .2), spire(R + .2, 39.3, 39.8, WARM2, 8, R + .2), spire(R - 1.5, 39.8, 51, 0x33291f, 8, R - 1.5), spire(R, 50.2, 53.2, WARM, 8, R), spire(R + .3, 53, 53.5, WARM2, 8, R + .3), spire(R + .1, 53.5, 54, WARM, 8, R + .1)], [x, 0, z]);
    for (let i = 0; i < 8; i++) { const a = i * PI / 4, w = 2 * R * Math.sin(PI / 8), p = [x + Math.sin(a) * (ap - .35), 39.8, z + Math.cos(a) * (ap - .35)]; add('stone', plate([[-w / 2, 0], [w / 2, 0], [w / 2, 10.6], [-w / 2, 10.6]], .7, WARM, [move(arch(1.7, 8.4, 1.2), 0, .8)]), p, a); if (!far) { add('stone', put(band(1.7, 8.4, .24, .3, WARM2, 1.2), { at: [0, .8, .3] }), p, a); for (let j = 0; j < 5; j++) add('stone', put(band(.6, .8, .1, .24, WARM2, .4, 3), { at: [(j - 2) * .92, 11.6, .4] }), p, a); add('stone', box(.6, 13, .5, WARM2, 0, 46.4, 0), [x + Math.sin(a + PI / 8) * R, 0, z + Math.cos(a + PI / 8) * R], a + PI / 8); add('stone', box(.4, 1.8, .1, 0x33291f, 0, i % 2 ? 18 : 31, 0), [x + Math.sin(a) * (ap + .0), 0, z + Math.cos(a) * ap], a); } }
    add('paint', rod([x, 54, z], [x, 61, z], .06, 0xc9c6be)); const n = 9; for (let i = 0; i < n; i++) add('paint', box(1.9, 1.3 / n, .03, i % 2 ? 0xa81e22 : 0xe0b030, 1, 60.2 - i * 1.3 / n, 0), [x, 0, z], .7); }
  // rectory and lower rooms on the south side
  add('stone', prism(PLOT.slice(0, 15).concat([[4, 2], [-21.2, -18.6]]).map(toOwn), 0, 11, S2)); add('plain', prism(PLOT.slice(0, 15).concat([[4, 2], [-21.2, -18.6]]).map(toOwn), 11, 11.15, 0xa8745a));
  { const a = toOwn([-21.2, -18.6]), b = toOwn([-34.3, 6.2]), D = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), n = far ? 0 : 7; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const f = (i + .5) / n, at = [a[0] + (b[0] - a[0]) * f, 0, a[1] + (b[1] - a[1]) * f], w = j ? 1.1 : 1.3, h = [2.6, 2.1, 1.3][j], y = [.9, 5, 8.4][j]; add('glass', box(w, h, .06, 0x39444c, 0, y + h / 2, .03), at, ry); add('stone', [box(w + .4, .2, .24, S1, 0, y + h + .1, .1), box(w + .5, .14, .32, S1, 0, y - .07, .12), box(.2, h, .2, S1, w / 2 + .1, y + h / 2, .08), box(.2, h, .2, S1, -w / 2 - .1, y + h / 2, .08), box(.08, h, .1, 0x4a4038, 0, y + h / 2, .06)], at, ry); } }
  const of = slot => { const g = P[slot]; delete P[slot]; return { geo: k.merge(g.flat(3)), mat: flood(k, slot, 'santa-maria-pi', 'kP.z > -3. ? .1 + .32 * exp(-y * .06) : .03 + .16 * smoothstep(38., 50., y)') }; };
  return { parts: {}, joints: { church: { at: [CX, 0, CZ], rot: [0, Math.atan2(SA, CA), 0], parts: P, extra: [of('stone')] } } };
}
