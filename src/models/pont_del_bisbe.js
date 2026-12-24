// The bridge over carrer del Bisbe, Joan Rubió i Bellver, 1928: neo-Gothic, between the Generalitat and the Canons' houses.
// Riders go under it. Own frame: x across the street, z along it.
const CX = .25, CZ = .4, CA = .682, SA = .7314;
const toMap = ([x, z]) => [+(x * CA + z * SA + CX).toFixed(2), +(-x * SA + z * CA + CZ).toFixed(2)];
const HX = 2.62, HZ = 2.3;                                                      // half the street, half the depth of the bridge

export const meta = {
  id: 'pont_del_bisbe', name: 'Pont del Bisbe',
  about: 'It looks medieval but is from 1928. Look up as you ride under it: a carved skull with a dagger hangs from the arch.',
  kind: 'landmark',
  at: [41.38328, 2.17644],
  covers: [[[-HX, -3.6], [HX, -3.6], [HX, 3.6], [-HX, 3.6]].map(toMap)],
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
  const { THREE, box, plate, put, paint, spire } = k, far = detail > 0, PI = Math.PI;
  const { arch, move, band, knob, rod, ringPts, fig } = masonry(k, far);
  const P = { stone: [], timber: [], paint: [], glow: [], roof: [] }, S0 = 0xb9b09f, S1 = 0xc9c1b1, S2 = 0x9f9686, WOOD = 0x5a3d28, RED = 0x7a4632, IRON = 0x1b1c1d;
  const add = (slot, g, at = [0, 0, 0], ry = 0) => { const a = [g].flat(4).filter(Boolean); if (at[0] || at[1] || at[2] || ry) put(a, { at, rot: [0, ry, 0] }); P[slot].push(...a); };
  const both = f => { for (const s of [1, -1]) f(s > 0 ? 0 : PI); };
  const W = HX * 2, D = HZ * 2, DECK = 6, SILL = 7.25, SPR = 9.15, TOP = 11.35;

  // ---------- the flat arch below, ribbed, with the skull in the middle
  const low = arch(W - .5, 1.25, 1.24, far ? 6 : 16).map(([x, y]) => [x, y + 4.5]).slice(1);
  add('stone', plate([[-HX, 4.2], [-HX + .25, 4.5], ...low.filter(p => p[1] > 4.51).sort((a, b) => a[0] - b[0]), [HX - .25, 4.5], [HX, 4.2], [HX, DECK], [-HX, DECK]], D, S0));
  both(ry => { const n = far ? 0 : 13; for (let i = 0; i < n; i++) { const x = ((i + .5) / n * 2 - 1) * 2.2, y = 4.5 + 1.24 * Math.sqrt(1 - (x / 2.37) ** 2), g = Math.atan2(-x / 2.37 ** 2, (y - 4.5) / 1.24 ** 2); add('stone', put(box(.35, .42, .1, i % 2 ? S1 : S0), { at: [x - Math.sin(g) * .2, y + Math.cos(g) * .2, HZ + .01], rot: [0, 0, g] }), [0, 0, 0], ry); } });
  for (const z of far ? [] : [-1.5, -.5, .5, 1.5]) { const r = low.filter(p => p[1] > 4.51).sort((a, b) => a[0] - b[0]); for (let i = 0; i + 1 < r.length; i++) add('stone', rod([r[i][0], r[i][1], z], [r[i + 1][0], r[i + 1][1], z], .09, S1, 5)); }
  if (!far) { const y = 5.55; add('stone', [k.ball(.19, 0xcfc6b2, 0, y, 0), box(.2, .16, .18, 0xcfc6b2, 0, y - .17, .06), ...[-1, 1].map(s => k.ball(.05, 0x2c2822, s * .075, y - .02, .16)), box(.03, .06, .03, 0x2c2822, 0, y - .1, .18)]); add('paint', [rod([-.42, y + .12, .02], [.4, y - .12, .02], .022, 0x4a4a48, 6), rod([-.3, y + .2, .02], [-.36, y - .0, .02], .02, 0x4a4a48, 5)]); }
  // corbels where the bridge leaves the walls
  for (const s of [-1, 1]) for (const z of [-1.75, 1.75]) add('stone', [box(.5, .5, .7, S1, s * (HX - .25), 4.35, z), box(.32, .4, .55, S0, s * (HX - .16), 3.95, z), knob(.2, S1, s * (HX - .2), 3.7, z)]);

  // ---------- the gallery: a parapet of flames, three traceried openings on each side
  add('stone', box(W, .3, D, S2, 0, DECK + .1, 0));
  both(ry => {
    add('stone', [box(W, .22, .34, S1, 0, DECK + .1, HZ + .06), box(W, .2, .36, S1, 0, SILL - .08, HZ + .02), box(W, SILL - DECK - .2, .1, S2, 0, (SILL + DECK) / 2, HZ - .16)], [0, 0, 0], ry); if (!far) { for (const x of [-1.72, 0, 1.72]) for (const [a, b] of [[-.42, 0], [.42, 0], [0, 0]]) add('stone', a ? [paint(new THREE.TorusGeometry(.3, .045, 4, 12), S1, x + a, 6.68, HZ - .03), rod([x + a - .2, 6.48, HZ - .03], [x + a + .2, 6.9, HZ - .03], .035, S1, 4), rod([x + a + .2, 6.48, HZ - .03], [x + a - .2, 6.9, HZ - .03], .035, S1, 4)] : knob(.09, S1, x, 6.68, HZ - .03), [0, 0, 0], ry); for (const x of [-2.55, -.86, .86, 2.55]) add('stone', [box(.2, 1.1, .3, S1, x, 6.65, HZ), knob(.17, S1, x, 5.9, HZ + .16), box(.24, .24, .24, S2, x, 5.88, HZ + .02)], [0, 0, 0], ry); }
    const bays = [[-1.72, 1.46, 2], [0, 1.5, 2.6], [1.72, 1.46, 2]], holes = far ? bays.map(([x, w, h]) => move(arch(w, SPR - SILL + h - .5, h - .6), x, .02)) : [];
    if (!far) for (const [x, w, h] of bays) { // open tracery hanging in the pointed heads
      const top = SPR - SILL, lw = w / 3, r = h - .75; for (let i = 0; i < 3; i++) holes.push(move(arch(lw - .1, top + (i === 1 ? .5 : .22), lw * .7, 4), x + (i - 1) * lw, i === 1 ? .02 : .03));
      holes.push(ringPts(.17, 7, x, top + r * .62), ringPts(.13, 6, x - .33, top + r * .33), ringPts(.13, 6, x + .33, top + r * .33), ringPts(.08, 5, x, top + r * .92), ringPts(.075, 5, x - .2, top + r * .62), ringPts(.075, 5, x + .2, top + r * .62)); }
    add('stone', plate([[-HX, 0], [HX, 0], [HX, TOP - SILL], [-HX, TOP - SILL]], .16, S0, holes), [Math.sin(ry) * (HZ - .12), SILL, Math.cos(ry) * (HZ - .12)], ry); if (far) return;
    for (const [x, w, h] of bays) { add('stone', put(band(w - .02, SPR - SILL + h - .62, .1, .28, S1, h - .7), { at: [x, SILL, HZ - .02] }), [0, 0, 0], ry); add('stone', [knob(.13, S1, x, SPR + h - .42, HZ + .06), ...[-1, 1].map(s => knob(.09, S1, x + s * .42, SPR + h * .5, HZ + .1))], [0, 0, 0], ry); }
    for (const x of [-2.56, -.86, .86, 2.56]) add('stone', [k.cyl(.09, .09, SPR - SILL, S1, 8, x, (SPR + SILL) / 2, HZ + .06), box(.28, .22, .28, S1, x, SPR + .05, HZ + .04), box(.26, .14, .26, S1, x, SILL + .07, HZ + .05), box(.12, TOP - SPR - .2, .16, S1, x, (TOP + SPR) / 2, HZ + .05)], [0, 0, 0], ry);
    // wooden lattice behind the parapet
    for (const x of [-1.72, 0, 1.72]) { for (let i = 0; i < 9; i++) for (const q of [-1, 1]) add('timber', put(box(.022, .98, .02, RED), { at: [x + (i - 4) * .16, SILL + .4, HZ - .3 + q * .012], rot: [0, 0, q * .7] }), [0, 0, 0], ry); add('timber', [box(1.5, .05, .06, RED, x, SILL + .8, HZ - .3), box(1.5, .05, .06, RED, x, SILL + .02, HZ - .3)], [0, 0, 0], ry); }
  });
  // ---------- cornice, deep wooden eaves, pierced crest
  add('stone', [box(W, .22, D + .3, S1, 0, TOP + .08, 0), box(W, .5, D, S0, 0, TOP + .4, 0)]); add('timber', [box(W, .1, D + 1.7, WOOD, 0, TOP + .82, 0), box(W, .16, .1, WOOD, 0, TOP + .92, HZ + .84), box(W, .16, .1, WOOD, 0, TOP + .92, -HZ - .84)]);
  if (!far) both(ry => { for (let i = 0; i < 12; i++) add('timber', box(.1, .14, .82, WOOD, (i - 5.5) * .44, TOP + .7, HZ + .42), [0, 0, 0], ry); for (const x of [-2.4, -.86, .86, 2.4]) add('timber', [box(.16, .2, .8, 0x4a3222, x, TOP + .56, HZ + .4), knob(.12, WOOD, x, TOP + .44, HZ + .74)], [0, 0, 0], ry); });
  add('roof', box(W, .08, D + 1.6, 0xa8674c, 0, TOP + .98, 0)); add('stone', [-1, 1].flatMap(s => [plate([[-HX, 0], [HX, 0], [HX, .8], [-HX, .8]], .12, S1, far ? [] : Array.from({ length: 9 }, (_, i) => ringPts(.17, 6, (i - 4) * .56, .42))), box(W, .1, .24, S1, 0, .84, 0)].map(g => put(g, { at: [0, TOP + 1, s * (HZ - .2)] }))));
  if (!far) for (const s of [-1, 1]) for (const x of [-1.7, 0, 1.7]) add('stone', [box(.2, .7, .2, S1, x, TOP + 2.1, s * (HZ - .2)), spire(.1, TOP + 2.4, TOP + 2.95, S1, 4)].map((g, i) => i ? put(g, { at: [x, 0, s * (HZ - .2)] }) : g));
  // lantern under the gallery roof
  add('paint', [rod([0, TOP, 0], [0, 9.6, 0], .02, IRON), spire(.2, 9.4, 9.7, IRON, 6), spire(.14, 8.86, 8.95, IRON, 6)]); add('glow', spire(.13, 8.95, 9.4, 0xffd9a0, 6, .18));
  const g = P.stone; delete P.stone; return { parts: {}, joints: { bridge: { at: [CX, 0, CZ], rot: [0, Math.atan2(SA, CA), 0], parts: P, extra: [{ geo: k.merge(g.flat(3)), mat: flood(k, 'stone', 'pont-bisbe', '.3 + .25 * exp(-abs(y - 7.5) * .5)') }] } } };
}
