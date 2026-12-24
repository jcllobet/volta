// Drassanes Reials: the royal shipyard, stone arches under a field of tiled gables, begun in the 13th century and rebuilt from 1590.
// Own frame: the gable ends towards the Columbus column; x to the right for somebody who stands before them, z out of the front.
const CX = 50.9, CZ = 37.3, CA = .4035, SA = .915;
const toMap = ([x, z]) => [+(x * CA + z * SA + CX).toFixed(2), +(-x * SA + z * CA + CZ).toFixed(2)];
const PLOT = [[-103.3, 22.3], [-86.1, 30], [-81.5, 18.9], [-75.8, 21.5], [-71, 23.7], [16.4, 62.6], [35.9, 71.4], [65.9, 3.3], [46.5, -9.7], [61.8, -44], [4.1, -69.8], [-6.7, -47], [2.9, -29.1], [4.7, -33.4], [-57.9, -61.1], [-65.8, -69.5], [-101.7, 10.3]];

export const meta = {
  id: 'drassanes', name: 'Drassanes Reials',
  about: 'The flagship that led the Christian fleet at Lepanto in 1571 was built here; a full-size copy still fills one of the naves.',
  kind: 'landmark',
  at: [41.37532, 2.17608],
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
  const { THREE, box, plate, put, skin, hash } = k, far = detail > 0, PI = Math.PI;
  const { arch, move, flat, band, knob, rod } = masonry(k, far);
  const P = { stone: [], roof: [], glass: [], timber: [], paint: [], plain: [], glow: [] };
  const S0 = 0xb09a7a, S1 = 0xbfab8c, S2 = 0x9a8568, TILE = [0xa86a4c, 0x9c5f45, 0xb27556, 0x94593f], GL = 0x4b5f66, SLAT = 0x7a4f32, STEEL = 0x3b4144;
  const add = (slot, g, at = [0, 0, 0], ry = 0) => { const a = [g].flat(4).filter(Boolean); if (at[0] || at[1] || at[2] || ry) put(a, { at, rot: [0, ry, 0] }); P[slot].push(...a); };
  const EV = 6.6;
  /** one nave: centre x, width, from z0 back to z1; open = what fills the arch at the front */
  const nave = (x, w, z0, z1, open, i, back = 1) => { const L = z0 - z1, m = (z0 + z1) / 2, top = EV + w * .3, h = top - EV, t = Math.atan2(h, w / 2), sl = Math.hypot(w / 2, h);
    for (const s of [-1, 1]) { const strips = far ? 1 : 4; for (let j = 0; j < strips; j++) { const f = (j + .5) / strips; add('roof', put(box(sl / strips + .06, .16, L + .5, TILE[Math.floor(hash(i * 3 + j, s + 5) * 4)]), { at: [x + s * w / 2 * (1 - f), EV + h * f + .1, m], rot: [0, 0, -s * t] })); } if (!far) for (let j = 0; j < Math.floor(L / 6); j++) add('roof', put(box(sl, .1, .22, TILE[(i + j) % 4]), { at: [x + s * w / 4, EV + h / 2 + .24, z0 - 3 - j * 6], rot: [0, 0, -s * t] })); }
    add('roof', box(.4, .22, L + .5, TILE[3], x, top + .16, m));
    for (const [z, ry, on] of [[z0, 0, 1], [z1, PI, back]]) { if (!on) continue; const a = w - 2, H = Math.min(EV + h * .78, 2.6 + a * .62 + 1.6), r = Math.min(a * .56, H - 2.4), hole = ry === 0 && open; add('stone', plate([[-w / 2, 0], [w / 2, 0], [w / 2, EV], [0, top], [-w / 2, EV]], .9, S0, hole ? [move(arch(a, H, r), 0, .02)] : []), [x, 0, z], ry); const cop = Math.hypot(w / 2, h) + .2; add('stone', [-1, 1].map(s => put(box(cop, .26, 1.2, S1), { at: [s * w / 4, EV + h / 2 + .1, 0], rot: [0, 0, -s * t] })), [x, 0, z], ry); add('stone', [knob(.36, S1, 0, top + .4, 0), box(1.5, EV - .2, 1.6, S2, w / 2, EV / 2, 0), box(1.7, .3, 1.8, S1, w / 2, EV - .1, 0)], [x, 0, z], ry); if (ry || !hole) { if (!far) { add('stone', put(band(a, H, .5, .16, S1, r, 9), { at: [0, 0, .46] }), [x, 0, z], ry); add('glass', box(.9, 1.4, .1, GL, 0, 5.4, .44), [x, 0, z], ry); } continue; }
      add('stone', put(band(a, H, .5, .3, S1, r, far ? 5 : 12), { at: [0, 0, .36] }), [x, 0, z]); if (open === 'glass') { add('glass', flat(arch(a, H, r), GL, 0, 0, -.5), [x, 0, z]); add('paint', [box(a, .34, .3, STEEL, 0, 3.5, -.4), ...[-.33, 0, .33].map(f => box(.12, H * .9 - Math.abs(f) * 3, .2, STEEL, f * a, H * .43, -.42)), box(a * .94, .1, .2, STEEL, 0, 5.4, -.42)], [x, 0, z]); } else { add('glass', flat(arch(a, H, r), 0x20282b, 0, 0, -.7), [x, 0, z]); const n = far ? 8 : Math.floor(a / .3); for (let j = 0; j < n; j++) { const X = ((j + .5) / n - .5) * a, q = arch(a, H, r, 24).filter(p => p[1] > .1).reduce((b, p) => Math.abs(p[0] - X) < Math.abs(b[0] - X) ? p : b)[1] - .15; if (q > 3.2) add('timber', box(far ? .5 : .13, q - 3.1, .22, SLAT, X, (q + 3.1) / 2, -.35), [x, 0, z]); } add('paint', box(a, .4, .4, STEEL, 0, 3, -.35), [x, 0, z]); } } };
  // main hall, eight naves; the middle two are wider
  const W = [8.6, 8.6, 8.6, 11.2, 11.2, 8.6, 8.6, 8.6]; let x = -37; W.forEach((w, i) => { nave(x + w / 2, w, 0, i < 7 ? -117 : -84, i % 3 === 1 ? 'slats' : 'glass', i, i === 7 ? 1 : 0); x += w; });
  // yard and the older gallery behind it, naves the other way round
  for (let i = 0; i < 3; i++) nave(-41 + 26 * i + 13, 25, -122.5, -147, null, i + 20); 
  // the northern hall, four naves
  for (let i = 0; i < 4; i++) nave(41 + 4.7 + i * 9.4, 9.4, -23, -84, i === 1 ? 'slats' : 'glass', i + 10);
  // long walls: rough stone, buttresses, small windows
  const wall = (X, z0, z1, s) => { const L = z0 - z1, at = [X, 0, (z0 + z1) / 2], ry = s * PI / 2; add('stone', [box(L, EV, .9, S0, 0, EV / 2, 0), box(L + .3, .3, 1.3, S1, 0, EV, 0)], at, ry); const n = Math.floor(L / 9); if (!far) for (let i = 0; i <= n; i++) { const q = (i - n / 2) * L / n; add('stone', [box(1.3, EV - 1, 1, S2, q, (EV - 1) / 2, .8), put(box(1.3, .2, 1.3, S1), { at: [q, EV - .8, .9], rot: [.5, 0, 0] })], at, ry); if (i < n) { add('glass', box(1, 1.5, .1, 0x28323a, q + L / n / 2, 4.4, .44), at, ry); add('stone', [box(1.5, .26, .24, S1, q + L / n / 2, 5.3, .46), box(1.5, .2, .3, S1, q + L / n / 2, 3.55, .48)], at, ry); } } };
  wall(-37.4, -.4, -117, -1); wall(78.8, -23, -84, 1); wall(37.4, -.4, -22.5, 1); add('stone', box(4, 5, 60, S0, 39, 2.5, -53));
  // lamps by the arches, name over the door
  for (const X of far ? [] : [-28.4, -11.2, 11.2, 28.4]) { add('paint', [box(.3, .5, .3, STEEL, X, 4.6, .9), box(.1, .1, .6, STEEL, X, 4.9, .7)]); add('glow', box(.22, .1, .22, 0xffe0b0, X, 4.32, .9)); }
  const list = [k.decal(k.card(7.4, .5, -24.1, 3, -.13), 1024, 70, (c, w, h) => { c.fillStyle = '#3b4144'; c.fillRect(0, 0, w, h); c.fillStyle = '#e6e2d6'; c.font = `600 ${h * .62}px ${k.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MUSEU MARÍTIM DE BARCELONA', w / 2, h * .54, w * .96); }, { glow: .7, key: 'drassanes-sign' })];
  const g = P.stone; delete P.stone; list.push({ geo: k.merge(g.flat(3)), mat: flood(k, 'stone', 'drassanes', '.04 + .28 * exp(-y * .18)') });
  return { parts: {}, joints: { yard: { at: [CX, 0, CZ], rot: [0, Math.atan2(SA, CA), 0], parts: P, extra: list } } };
}
