import { AT, SOLID } from '../sants/plan.js';
import { front } from '../sants/front.js';
import { PLAZA_SCREENS } from '../sants/plaza.js';

const HALL = [[-88.2, -21.8], [-2.7, 82.1], [113.6, -12.8], [27.5, -117.4], [-13.3, -85], [-22.7, -75.2]], LOW = [[-55.3, -26.5], [9.7, 54.7], [48.6, 23.9], [-16.4, -57.4]], SLAB = [[-44.9, -34.8], [20.1, 46.5], [27.6, 40.6], [-37.4, -40.7]];
export const meta = {
  id: 'estacio_sants', name: 'Estació de Barcelona-Sants',
  about: 'Walk around either side of the works on Plaça dels Països Catalans or enter from Plaça de Joan Peiró. Follow the signs for Metro L3/L5, AVE or Rodalies.',
  kind: 'landmark', at: AT, covers: [[[-90, -21.8], [-2.7, 84], [115.5, -12.8], [27.5, -119.5], [-14, -87], [-24, -76]]],
  open: [89359, 89360, 89361, 89362, 89363, 89365], replaces: [131580, 131581, ...PLAZA_SCREENS], solid: SOLID, footing: false,
};
export function build(k, detail) {
  // ---------- walls with real openings. Local frame: x along the wall, +z out of it, base at y = 0
  const { THREE, paint, box, cyl, prism, put, hash, skin } = k, far = detail > 0, P = {};
  const card = (w, h, x = 0, y = 0, z = 0, hex = 0x26313a) => paint(new THREE.PlaneGeometry(w, h), hex, x, y, z);
  const add = (slot, g, at, ry = 0) => { const a = [g].flat(4).filter(Boolean); if (at || ry) put(a, { at: at || [0, 0, 0], rot: [0, ry, 0] }); (P[slot] ||= []).push(...a); };
  const flat = (R, y, hex, holes = []) => { const f = r => r.map(p => new THREE.Vector2(p[0], -p[1])), s = new THREE.Shape(f(R)); for (const h of holes) s.holes.push(new THREE.Path(f(h))); const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); return paint(g, hex, 0, y, 0); };
  const area = R => R.reduce((a, p, i) => { const q = R[(i + 1) % R.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0);
  const grow = (R, d) => { const n = R.length, s = area(R) > 0 ? 1 : -1, N = R.map((p, i) => { const q = R[(i + 1) % n], x = q[0] - p[0], z = q[1] - p[1], l = Math.hypot(x, z) || 1; return [s * z / l, -s * x / l]; }); return R.map((p, i) => { const u = N[(i + n - 1) % n], v = N[i], q = Math.max(1 + u[0] * v[0] + u[1] * v[1], .4); return [p[0] + (u[0] + v[0]) / q * d, p[1] + (u[1] + v[1]) / q * d]; }); };
  /** each side of an outline: f(length, i) builds it in the local frame as {slot: geometry}; it is laid on the side */
  const sides = (R, y, f) => { const s = area(R) > 0 ? 1 : -1; R.forEach((p, i) => { const q = R[(i + 1) % R.length], x = q[0] - p[0], z = q[1] - p[1], l = Math.hypot(x, z); if (l < .05) return; const o = f(l, i); if (!o) return; const ry = Math.atan2(s * z, -s * x); for (const t in o) add(t, o[t], [(p[0] + q[0]) / 2, y, (p[1] + q[1]) / 2], ry); }); };
  const hotelWall = (width, height, rows, xs, w, h) => {
    const o = { plain: [], window: [], paint: [] };
    const ring = (edge, z) => [[-w / 2 + edge, edge, z], [w / 2 - edge, edge, z], [w / 2 - edge, h - edge, z], [-w / 2 + edge, h - edge, z]];
    const profile = { closeU: true, smooth: false }, half = width / 2;
    const reveal = !far && skin([ring(0, 0), ring(0, -.15)], BE, profile);
    const frame = !far && skin([ring(0, -.15), ring(.07, -.22)], 0x53585c, profile);
    const pane = card(w + .02, h + .02, 0, h / 2, far ? .04 : -.22, 0x3a5570);
    const panel = (a, b, y, top) => o.plain.push(card(b - a, top - y, (a + b) / 2, (y + top) / 2, 0, BE));
    let bottom = 0;
    for (const y of rows) {
      let left = -half;
      if (!far) panel(left, half, bottom, y);
      for (const x of xs) {
        o.window.push(pane.clone().translate(x, y, 0));
        if (far) continue;
        panel(left, x - w / 2, y, y + h);
        o.plain.push(reveal.clone().translate(x, y, 0));
        o.paint.push(frame.clone().translate(x, y, 0));
        left = x + w / 2;
      }
      if (!far) panel(left, half, y, y + h);
      bottom = y + h;
    }
    panel(-half, half, far ? 0 : bottom, height);
    return o;
  };
  const band = (R, y, h, out, hex, slot = 'plain') => add(slot, prism(grow(R, out), y, y + h, hex, [grow(R, -.3)]));
  const BE = 0xa89782, BE2 = 0x968672, FA = 0xd4d3cd, H = 6.4;
  const extra = front(k, far, P, H);
  add('plain', prism(HALL, H, H + .5, 0x8f8f8b)); add('paint', prism(grow(HALL, .2), H + .1, H + 1.7, FA, [grow(HALL, -.5)])); add('plain', flat(grow(HALL, -.4), H + .52, 0x7b7a77));
  sides(HALL, 0, l => { const n = Math.max(1, Math.round(l / (far ? 17 : 5.8))), g = []; for (let i = 0; i < n; i++) g.push(cyl(.22, .22, .08, 0xfff1d8, 8, (i + .5 - n / 2) * l / n, H - .02, -1.6)); return { glow: g, paint: far ? [] : [box(l, .05, .05, 0x9ca0a2, 0, H + 2.7, -.4), box(l, .05, .05, 0x9ca0a2, 0, H + 2.2, -.4), ...Array.from({ length: Math.round(l / 2.6) }, (_, i, a) => box(.05, 1, .05, 0x9ca0a2, (i + .5) * 2.6 - l / 2, H + 2.2, -.4))] }; });
  // parked cars on the roof
  if (!far) for (let i = 0; i < 46; i++) { const row = i % 2, u = ((i / 2) | 0) * 3 - 33, a = [.635, .772], b = [.772, -.635], v = row ? 44 : 37.5, x = 16 + a[0] * u + b[0] * v, z = -18 + a[1] * u + b[1] * v; if (hash(i, 3) < .25) continue; const c = [0xd8d9d8, 0x2a2c30, 0x8d9296, 0x5b1f22, 0x23395a, 0xc9c8c2][(hash(i, 4) * 6) | 0], ry = Math.atan2(b[0], b[1]); add('paint', box(1.7, .7, 4.1, c, 0, 0, 0), [x, H + 1.1, z], ry); add('glass', box(1.5, .55, 2.1, 0x1b2126, 0, 0, 0), [x, H + 1.7, z], ry); }
  // the block above, in panels
  const win = (R, y, h, rows, step, w, wh, glassy) => sides(R, y, (l, i) => {
    const g = glassy?.(l, i) || 0, n = Math.floor((l - g) / step), o = glassy ? glassy.dir(i) : 1;
    const xs = Array.from({ length: n }, (_, j) => o * g / 2 + (j - (n - 1) / 2) * step);
    const q = hotelWall(l, h, rows, xs, w, wh);
    if (!far) {
      for (let j = 1; j < n; j++) q.plain.push(card(.03, h, xs[j] - step / 2, h / 2, .015, 0x86796a));
      for (const a of rows) q.plain.push(card(l, .03, 0, a - .16, .015, 0x86796a), card(l, .03, 0, a + wh + .16, .015, 0x86796a));
    }
    if (g) { q.glass = [box(g, h + .1, .3, 0x46617e, -o * (l / 2 - g / 2), h / 2, .1)]; if (!far) { for (let j = 0; j <= g / 1.75; j++) q.paint.push(box(.05, h, .06, 0x24446c, -o * (l / 2 - j * 1.75), h / 2, .26)); for (let j = 0; j <= h / 1.55; j++) q.paint.push(box(g, .05, .06, 0x24446c, -o * (l / 2 - g / 2), j * 1.55, .26)); } } return q; });
  win(LOW, H + .5, 8.6, [1.4, 5], 4.6, 2.6, 1.5); add('plain', prism(LOW, H + 9, H + 9.2, 0x8d877d)); band(LOW, H + 8.9, .7, .1, BE2);
  const face = l => l > 50 ? 34 : 0; face.dir = i => i === 0 ? 1 : -1; win(SLAB, H + 9, 26, Array.from({ length: 8 }, (_, i) => 1 + i * 3.1), 3.05, 2.05, 1.75, face); add('plain', prism(SLAB, H + 34.7, H + 34.9, 0x8d877d)); band(SLAB, H + 34.6, .6, .12, BE2);
  { const e = (f, g) => [SLAB[0][0] + (SLAB[1][0] - SLAB[0][0]) * f + (SLAB[3][0] - SLAB[0][0]) * g, SLAB[0][1] + (SLAB[1][1] - SLAB[0][1]) * f + (SLAB[3][1] - SLAB[0][1]) * g]; for (const [f, w, h] of [[.36, 9, 2.6], [.6, 7, 2], [.84, 10, 2.8]]) { const [x, z] = e(f, .5); add('plain', box(5, h, w, BE2, 0, 0, 0), [x, H + 35 + h / 2, z], .688); } }
  const A = HALL[0], B = HALL[1], P2 = f => [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f];
  if (!far) for (const [f, c] of [[.4, [0xc3202a, 0xe8b820]], [.43, [0x24408f, 0x24408f]], [.46, [0xe8b820, 0xc3202a]]]) { const [x, z] = P2(f); add('metal', k.rod([x, H + 1, z], [x, H + 8, z], .05, 0xc9cccc)); for (let i = 0; i < 4; i++) add('cloth', box(1.9, .3, .03, c[i % 2], x + 1, H + 6.7 + i * .3, z)); }
  return { parts: P, extra };
}
