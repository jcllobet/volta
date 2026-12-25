// Barcelona Pavilion (Ludwig Mies van der Rohe, 1929; rebuilt on its old place in 1986): a travertine podium with two pools, eight cross-shaped chrome
// columns, a thin white roof and walls of green marble, golden onyx and glass that never close a room. Local frame: u along it to the south, v towards the square.
const O = [-15, -2.6], D = [.46, .888], E = [.888, -.46], map = (u, v) => [+(O[0] + D[0] * u + E[0] * v).toFixed(2), +(O[1] + D[1] * u + E[1] * v).toFixed(2)];
const POD = [[-5, 0], [-5, 13.8], [4, 13.8], [4, 18.4], [51, 18.4], [51, -6.6], [39.8, -6.6], [39.8, 0]].map(p => map(...p));
export const meta = {
  id: 'pavello_mies', name: 'Pavelló Mies van der Rohe',
  about: 'It stood for less than a year and was taken down in 1930. What you see was built again on the same spot in 1986.',
  kind: 'landmark', at: [41.3706, 2.1500], covers: [POD, [map(-1, -2), map(26, -2), map(26, 15), map(-1, 15)]], solid: [POD],
};
export function build(k, detail) {
  // ---------- walls with real openings. Local frame: x along the wall, +z out of it, base at y = 0
  const { THREE, paint, box, cyl, lathe, prism, put, merge, shade, hash, copy } = k, far = detail > 0, PI = Math.PI, P = {};
  const card = (w, h, x = 0, y = 0, z = 0, hex = 0x26313a) => paint(new THREE.PlaneGeometry(w, h), hex, x, y, z);
  const add = (slot, g, at, ry = 0) => { const a = [g].flat(4).filter(Boolean); if (at || ry) put(a, { at: at || [0, 0, 0], rot: [0, ry, 0] }); (P[slot] ||= []).push(...a); };
  const flat = (R, y, hex, holes = []) => { const f = r => r.map(p => new THREE.Vector2(p[0], -p[1])), s = new THREE.Shape(f(R)); for (const h of holes) s.holes.push(new THREE.Path(f(h))); const g = new THREE.ShapeGeometry(s); g.rotateX(-PI / 2); return paint(g, hex, 0, y, 0); };
  const area = R => R.reduce((a, p, i) => { const q = R[(i + 1) % R.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0);
  const grow = (R, d) => { const n = R.length, s = area(R) > 0 ? 1 : -1, N = R.map((p, i) => { const q = R[(i + 1) % n], x = q[0] - p[0], z = q[1] - p[1], l = Math.hypot(x, z) || 1; return [s * z / l, -s * x / l]; }); return R.map((p, i) => { const u = N[(i + n - 1) % n], v = N[i], q = Math.max(1 + u[0] * v[0] + u[1] * v[1], .4); return [p[0] + (u[0] + v[0]) / q * d, p[1] + (u[1] + v[1]) / q * d]; }); };
  /** each side of an outline: f(length, i) builds it in the local frame as {slot: geometry}; it is laid on the side */
  const sides = (R, y, f) => { const s = area(R) > 0 ? 1 : -1; R.forEach((p, i) => { const q = R[(i + 1) % R.length], x = q[0] - p[0], z = q[1] - p[1], l = Math.hypot(x, z); if (l < .05) return; const o = f(l, i); if (!o) return; const ry = Math.atan2(s * z, -s * x); for (const t in o) add(t, o[t], [(p[0] + q[0]) / 2, y, (p[1] + q[1]) / 2], ry); }); };
  /** wall of width w and height h; rows [{y, h, w, n or step, rise, sill, head, balcony, bars, xs}] */
  const wall = (w, h, rows, { hex = 0xc9bda5, trim = 0xd6ccb8, slot = 'stone', frame = 0x3a3530, d = .4, pane = 0x26313a, edge = 1 } = {}) => {
    const o = { [slot]: [], plain: [], window: [], paint: [] }, holes = [];
    for (const r of rows) { const n = r.xs ? r.xs.length : r.n ?? Math.max(0, Math.floor((w - edge) / r.step)), st = r.n ? w / r.n : n ? (w - edge) / n : 0; for (let i = 0; i < n; i++) { const x = r.xs ? r.xs[i] : (i - (n - 1) / 2) * st; if (Math.abs(x) + r.w / 2 > w / 2 - .05) continue; holes.push({ x, y: r.y, w: r.w, h: r.h, rise: r.rise || 'flat' }); const top = r.y + r.h;
      o.window.push(card(r.w + .02, r.h + .02, x, r.y + r.h / 2, far ? .04 : -d + .03, pane)); if (far) continue;
      const m = r.mull ?? 2, t = r.tran ?? 1; for (let j = 0; m && j <= m; j++) o.paint.push(box(.07, r.h, .06, frame, x + (j / m - .5) * (r.w - .07), r.y + r.h / 2, -d + .07)); for (let j = 0; j <= t; j++) o.paint.push(box(r.w, .07, .06, frame, x, r.y + .04 + j / (t || 1) * (r.h - .08) * (j && j < t ? 1.15 : 1), -d + .07));
      if (r.sill) o.plain.push(box(r.w + .35, .14, .3, trim, x, r.y - .07, .08)); if (r.head) o.plain.push(box(r.w + .5, .2, .34, trim, x, top + .28, .12), box(r.w + .3, .18, .14, trim, x, top + .09, .04)); if (r.jamb) for (const s of [-1, 1]) o.plain.push(box(.2, r.h, .12, trim, x + s * (r.w / 2 + .1), r.y + r.h / 2, .04));
      if (r.balcony) { o.plain.push(box(r.w + .7, .16, .8, trim, x, r.y - .06, .38)); for (let j = 0, q = Math.ceil((r.w + .6) / .16); j <= q; j++) o.paint.push(box(.022, .95, .022, 0x1b1c1d, x + (j / q - .5) * (r.w + .6), r.y + .48, .74)); o.paint.push(box(r.w + .66, .045, .045, 0x1b1c1d, x, r.y + .98, .74)); } } }
    const g = far ? box(w, h, d, hex, 0, h / 2, -d / 2) : put(k.wallWith(w, h, d, hex, holes), { at: [0, 0, -d / 2] }); o[slot].push(g); return o;
  };
  /** the glass of office towers with fewer lamps on than usual */
  const quiet = (id, less = .66) => { const b = k.materials().curtain, m = b.clone(), was = b.onBeforeCompile; m.onBeforeCompile = (q, r) => { was?.call(b, q, r); q.fragmentShader = q.fragmentShader.replace('step(.42, h * .6 + r * .4)', `step(${less}, h * .6 + r * .4) * .7`); }; m.customProgramCacheKey = () => 'quiet-' + id; m.name = 'quiet-' + id; return m; };
  /** warm floodlights after dark: the named slots leave the shared material for one of their own; e = strength, h = height over which it fades */
  const flood = (id, slots, e = .22, h = 40) => slots.filter(s => P[s]).map(s => { const b = k.materials()[s], m = b.clone(), was = b.onBeforeCompile; m.onBeforeCompile = (q, r) => { was?.call(b, q, r); q.fragmentShader = q.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\nif (uNight > .01) totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .76, .46) * (${e.toFixed(3)} * (.5 + .9 * exp(-kP.y / ${h.toFixed(1)}))) * clamp(1. - kN.y * .7, .2, 1.3) * uNight;`); }; m.customProgramCacheKey = () => id + s; m.name = id + '-' + s; const g = merge(P[s]); delete P[s]; return { geo: g, mat: m }; });
  const band = (R, y, h, out, hex, slot = 'plain') => add(slot, prism(grow(R, out), y, y + h, hex, [grow(R, -.3)]));
  const TR = 0xd6c9b0, TR2 = 0xc9bb9f, GM = 0x33483c, W = 0xeeeeea, Y = 1.25, RY = Math.atan2(-D[1], D[0]), CH = 0xd4d8da;
  /** a box in the local frame: middle u, v; length lu, lv; from y0 to y1 */
  const b = (slot, u, v, lu, lv, y0, y1, hex) => { const [x, z] = map(u, v); add(slot, box(lu, y1 - y0, lv, hex), [x, (y0 + y1) / 2, z], RY); };
  // local +z is -v, so that v = 0 is the garden side
  const L = (R, h = []) => R.map(p => map(...p));
  const BIG = [[28, 7.8], [28, 17.4], [49.6, 17.4], [49.6, 7.8]], SMALL = [[-4.6, 1.5], [-4.6, 13.3], [0, 13.3], [0, 1.5]], STEP = [[20.4, 14.4], [20.4, 18.41], [27, 18.41], [27, 14.4]];
  const POD2 = [[-5, 0], [-5, 13.8], [4, 13.8], [4, 18.4], [20.4, 18.4], [20.4, 14.4], [27, 14.4], [27, 18.4], [51, 18.4], [51, -6.6], [39.8, -6.6], [39.8, 0]];
  add('stone', prism(L(POD2), 0, Y - .12, TR2, [L(BIG), L(SMALL)])); add('plain', prism(L(POD2), Y - .12, Y, TR, [L(BIG), L(SMALL)]));
  add('plain', prism(L(BIG), 0, Y - .5, 0x4a4b42)); add('glass', flat(L(BIG), Y - .22, 0x1d2a29)); add('plain', prism(L(SMALL), 0, Y - .5, 0x1b1e1d)); add('glass', flat(L(SMALL), Y - .22, 0x101614));
  for (let i = 0; i < 7; i++) b('plain', 27 - .47 - i * .94, 16.4, .95, 4, 0, Y * (i + 1) / 8, i % 2 ? TR : TR2);
  if (!far) { for (let u = -4; u < 50; u += 1.1) for (let v = 0; v < 18; v += 1.1) { if (hash(u * 7 | 0, v * 9 | 0) < .5 || u > 26.6 && v > 6.6 || u < .8 || u < 4 && v > 12.6 || u > 19.2 && u < 28 && v > 13.2 || u > 48.8 || v > 17) continue; b('plain', u + .55, v + .55, 1.08, 1.08, Y, Y + .004, hash(u * 5 | 0, v * 3 | 0) > .5 ? 0xdccfb7 : 0xcfc1a6); } }
  // roofs
  b('plain', 12.4, 6.95, 24.8, 13.9, 4.37, 4.58, W); b('paint', 12.4, 6.95, 24.9, 14, 4.56, 4.62, 0xdadad4); b('plain', 12.4, 6.95, 16, 5, 4.6, 4.78, W); b('plain', 45.3, -1.1, 11.4, 11.4, 4.27, 4.48, W); b('paint', 45.3, -1.1, 11.5, 11.5, 4.46, 4.52, 0xdadad4);
  // eight columns
  for (const u of [1.9, 8.9, 15.9, 22.9]) for (const v of [3.3, 10.6]) { b('chrome', u, v, .19, .05, Y, 4.37, CH); b('chrome', u, v, .05, .19, Y, 4.37, CH); }
  // walls: slabs with joints. veins only by colour
  const slab = (u, v, lu, lv, hex, slot = 'plain', h = 3.12) => { b(slot, u, v, lu, lv, Y, Y + h, hex); if (far) return; const l = Math.max(lu, lv), n = Math.round(l / 2.2); for (let i = 1; i < n; i++) { const o = (i / n - .5) * l; if (lu > lv) b('matte', u + o, v, .015, lv + .012, Y, Y + h, 0x57503f); else b('matte', u, v + o, lu + .012, .015, Y, Y + h, 0x57503f); } for (let j = 1; j < 3; j++) b('matte', u, v, lu + (lu > lv ? .01 : .012), lv + (lu > lv ? .012 : .01), Y + h * j / 3 - .008, Y + h * j / 3 + .008, 0x57503f); };
  const marble = (u, v, lu, lv, h = 3.12) => { slab(u, v, lu, lv, GM, 'paint', h); if (far) return; const l = Math.max(lu, lv); for (let i = 0; i < l * 5; i++) { const o = (hash(i, u * 3 | 0) - .5) * (l - .7), y = Y + .2 + hash(i, 5) * (h - .5), s = .12 + hash(i, 9) * .5; if (lu > lv) b('paint', u + o, v, s, lv + .008, y, y + .03 + .08 * hash(i, 2), hash(i, 3) > .5 ? 0x5d7466 : 0x22322a); else b('paint', u, v + o, lu + .008, s, y, y + .03 + .08 * hash(i, 2), hash(i, 3) > .5 ? 0x5d7466 : 0x22322a); } };
  marble(-4.8, 7.4, .18, 12); marble(-1, 1.3, 7.8, .18); marble(-1.6, 13.4, 6.4, .18); marble(17.6, 12.4, 5.2, .18); slab(13, .4, 9.6, .18, TR); slab(31.5, 4.2, 17, .2, TR); slab(45.3, 4.2, 11, .2, TR); slab(50.8, -1, .2, 10.6, TR); slab(45.3, -6.3, 11, .2, TR); b('stone', 33.2, 5.1, 14, .55, Y + .42, Y + .52, TR); for (const u of [27.4, 31.2, 35, 38.8]) b('stone', u, 5.1, .3, .5, Y, Y + .42, TR2);
  b('gold', 11, 6.6, 5.6, .18, Y, Y + 3.12, 0xb0662a); if (!far) for (let i = 0; i < 26; i++) b('gold', 11 + (hash(i, 1) - .5) * 5, 6.6, .3 + hash(i, 2) * .8, .19, Y + hash(i, 3) * 2.8, Y + .05 + hash(i, 3) * 2.8 + .16, hash(i, 4) > .5 ? 0xd9a45c : 0x8a4a20);
  // glass with chrome bars
  const pane = (u, v, lu, lv, hex, n) => { b('clear', u, v, lu, lv, Y + .06, 4.33, hex); const l = Math.max(lu, lv); for (let i = 0; i <= n; i++) { const o = (i / n - .5) * l; b('chrome', u + (lu > lv ? o : 0), v + (lu > lv ? 0 : o), .05, .05, Y, 4.37, CH); } for (const y of [Y, 4.32]) b('chrome', u, v, lu > lv ? lu : .06, lu > lv ? .06 : lv, y, y + .05, CH); };
  pane(8.4, 12.4, 13.2, .03, 0x31403a, 4); pane(4.6, 1.3, 5.4, .03, 0x2b2f2b, 2); pane(17.8, 3, .03, 5, 0x31403a, 2); pane(20.2, 9.8, .03, 5.2, 0x31312b, 2); b('window', 17.4, 7.6, 4.2, .5, Y, 4.33, 0xd8dcd4); pane(40, -1, .03, 10.4, 0x2b2f2b, 5);
  // red curtain, black carpet, the white chairs
  if (!far) { for (let i = 0; i < 26; i++) b('cloth', 2.4 + i * .13, 12 + .06 * (i % 2), .12, .09, Y + .05, 4.3, i % 2 ? 0x8f1c1e : 0x741417); b('cloth', 9.6, 9.6, 5.6, 4.2, Y, Y + .02, 0x17181a); const chair = (u, v, a) => { const [x, z] = map(u, v), w = 0xece6da; add('leather', [box(.75, .1, .72, w, 0, .42, 0, .12), box(.75, .62, .1, w, 0, .7, -.34, -.32)], [x, Y, z], RY + a); add('chrome', [-.36, .36].flatMap(s => [k.rod([s, .02, .38], [s, .95, -.46], .016, CH), k.rod([s, .02, -.42], [s, .42, .36], .016, CH)]), [x, Y, z], RY + a); }; chair(9.4, 8, PI); chair(10.9, 8, PI); chair(7, 9.4, PI / 2); b('leather', 8.8, 10.4, .6, .55, Y + .36, Y + .44, 0xece6da); }
  for (const u of [5, 11.5]) b('glow', u, 9.6, 3.4, .5, 4.3, 4.36, 0xffe6c4); b('glow', 45.3, -1, 6, .4, 4.2, 4.26, 0xffe6c4);
  // Georg Kolbe's figure "Morning" on its block in the small pool
  { const [x, z] = map(-3.1, 2.9), B = 0x4d5a4c; add('stone', box(.9, 1, .9, 0x3d4a42, 0, 0, 0), [x, Y - .2, z], RY); const g = [k.capsule([-.12, .3, 0], [-.1, 1.05, .02], .1, B), k.capsule([.12, .3, 0], [.1, 1.05, 0], .1, B), k.capsule([0, 1.1, 0], [.03, 1.62, 0], .16, B), k.ball(.12, B, .06, 1.95, .02), k.capsule([-.17, 1.62, 0], [-.42, 1.95, .1], .055, B), k.capsule([-.42, 1.95, .1], [-.16, 2.25, .16], .045, B), k.capsule([.2, 1.62, 0], [.5, 1.8, .1], .055, B), k.capsule([.5, 1.8, .1], [.62, 1.5, .24], .045, B)]; add('metal', g, [x, Y + .02, z], RY - .5); }
  return { parts: P };
}
