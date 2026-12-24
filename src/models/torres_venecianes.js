// The two Venetian Towers (Ramon Reventós, 1929) at the foot of Avinguda de la Reina Maria Cristina: 47 m, brick shafts on stone,
// a white loggia and a pointed roof, after the bell tower of Saint Mark's.
const AT = [[-14.65, 7.5], [14.65, -7.5]], RY = -.4736, HALF = 4.7;
const sq = (a, c = [0, 0]) => [[-a, -a], [a, -a], [a, a], [-a, a]].map(([x, z]) => [+(c[0] + x * Math.cos(RY) + z * Math.sin(RY)).toFixed(2), +(c[1] - x * Math.sin(RY) + z * Math.cos(RY)).toFixed(2)]);
export const meta = {
  id: 'torres_venecianes', name: 'Torres Venecianes',
  about: 'These two copies of the bell tower of Saint Mark in Venice were the gate to the International Exposition of 1929.',
  kind: 'landmark', at: [41.37404, 2.14980], covers: AT.map(c => sq(HALF + .8, c)), solid: AT.map(c => sq(HALF + .25, c)),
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
  const S = 0xc9beaa, B = 0x7a4e40, B2 = 0x6b4337, ROOF = 0x5d5144;
  const one = c => {
    const R = a => sq(a, c); band(R(HALF + .3), 0, .7, 0, 0xaea38f, 'stone'); add('stone', prism(R(HALF + .12), 0, 3.6, S)); band(R(HALF), 3.6, .4, .3, S);
    sides(R(HALF + .13), 0, (l, i) => ({ glass: box(1.7, 2.7, .1, 0x2a2622, 0, 1.55, 0), plain: [box(2.2, 3.05, .08, 0xd4cab6, 0, 1.6, -.01), box(2.5, .25, .3, S, 0, 3.15, .08)] }));
    add('brick', prism(R(HALF - .32), 3.9, 32, B2));
    // four raised strips and two rows of arches on every side
    sides(R(HALF - .32), 4, l => { const o = { brick: [], plain: [], window: [], glass: [] }, xs = [-4.08, -1.36, 1.36, 4.08]; for (const x of [-4.05, -1.32, 1.32, 4.05]) o.brick.push(box(Math.abs(x) > 3 ? 1.3 : .72, 27.4, .34, B, x, 13.7, .17)); o.brick.push(box(l + .6, 1, .34, B, 0, .5, .17), box(l + .6, 1.3, .34, B, 0, 27.4, .17)); for (const x of [-2.6, 0, 2.6]) { o.brick.push(put(k.plate([[-.98, 0], [.98, 0], [.98, 2.2], [-.98, 2.2]], .34, B, [k.archPts(1.55, 1.6).map(([a, b]) => [a, b + .001])]), { at: [x, 25, .17] })); if (!far) for (const y of [4.4, 11, 17.6]) o.glass.push(box(.4, 1.9, .06, 0x201c19, x, y, .02)); } return o; });
    band(R(HALF), 32, .55, .25, S); band(R(HALF), 32.55, .35, .5, S);
    // the loggia: a plain block, six openings a side between columns, a heavy cornice
    add('plain', prism(R(HALF - .1), 32.9, 34.9, S)); band(R(HALF - .1), 34.9, .3, .3, 0xd6ccb9); add('plain', prism(R(HALF - 1.6), 35, 38.6, 0x6e675b)); sides(R(HALF - .35), 35.2, l => ({ plain: [...k.row(7, [(l - .7) / 6, 0, 0], (i) => i % 6 === 0 ? box(.95, 3.1, .8, S, 0, 1.55, -.3) : far ? box(.35, 3.1, .35, S, 0, 1.55, -.2) : k.put(k.column(3.1, .2, S, 'doric', 8), { at: [0, 0, -.25] }))] })); band(R(HALF - .2), 38.3, .5, .1, S); band(R(HALF), 38.8, .4, .45, 0xd6ccb9); band(R(HALF), 39.2, .3, .7, S);
    // the roof
    { const g = k.spire(HALF + .55, 39.5, 46.6, ROOF); put(g, { rot: [0, RY, 0] }); g.translate(c[0], 0, c[1]); add('roof', g); add('metal', cyl(.05, .1, 1.2, 0x6b6250, 6), [c[0], 46.9, c[1]]); }
    if (!far) for (const s of [0, 1, 2, 3]) add('glow', put(box(6, .08, .14, 0xffdfa8, 0, 35.12, HALF - .9), { rot: [0, RY + s * PI / 2, 0], at: [c[0], 0, c[1]] }));
  };
  AT.forEach(one); const extra = flood('torres', ['stone', 'plain', 'brick'], .2, 30); return { parts: P, extra };
}
