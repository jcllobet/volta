// The fountain of Plaça d'Espanya (Josep Maria Jujol, 1929), an ode to the waters of Spain: a three-sided tower of columns and niches with a fire
// bowl on top, three pools for the three seas and a group of river figures on the end of each arm.
const TIPS = [[-12.3, 15.3], [19.2, 2.9], [-7, -18.2]], A = TIPS.map(([x, z]) => Math.atan2(x, z)), HUB = [6.1, 3.5];
const BASE = [[-13.4, 14.4], [-11.2, 16.1], [-6.8, 11.2], [-1.1, 7.5], [5.3, 5.1], [11.7, 4.1], [19.1, 4.1], [19.3, 1.7], [12, .5], [7.2, -1.9], [2, -6.3], [-2.5, -11.4], [-5.7, -18.7], [-8.3, -17.7], [-6.7, -12.5], [-5.9, -.3], [-6.9, 3.6], [-10, 9.6]];
const POOL = Array.from({ length: 36 }, (_, i) => { const a = i / 36 * 2 * Math.PI, d = 15.8 + 2.2 * Math.cos(3 * (a - A[1] - Math.PI / 3)); return [+(Math.sin(a) * d).toFixed(2), +(Math.cos(a) * d).toFixed(2)]; });
export const meta = {
  id: 'font_espanya', name: "Font de la Plaça d'Espanya",
  about: "Jujol called it the Fountain of the Three Seas; its white marble groups are the rivers Ebro, Tagus and Guadalquivir.",
  kind: 'landmark', at: [41.37503, 2.14913], covers: [POOL.map(([x, z]) => [x * 1.12, z * 1.12])], solid: [POOL, BASE],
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
  const { body } = k, S = 0xbdb2a0, S2 = 0xaea290, D = 0x9a8f7e, BR = 0x3c3f36, W = 0x567f78;
  const ring = (r, n = far ? 40 : 90) => Array.from({ length: n }, (_, i) => [HUB[0] + Math.cos(i / n * 2 * PI) * r, HUB[1] + Math.sin(i / n * 2 * PI) * r]);
  // the round green island
  add('stone', prism(ring(41), .02, .2, 0x9d978b, [ring(40.6)])); add('cloth', flat(ring(40.6), .18, 0x3f4f27, [ring(23.5)])); add('plain', flat(ring(23.5), .17, 0xa79e8f, [grow(POOL, .6)])); { const h = ring(25), rows = [[-.55, .15], [-.6, .8], [0, 1], [.6, .8], [.55, .15]].map(([o, y]) => ring(24.6 + o).map(([x, z], i) => [x, y + (y > .2 ? (hash(i, y * 9) - .5) * .12 : 0), z])); add('cloth', k.skin(rows.reverse(), 0x2c3c20, { closeU: true })); }
  // pools and steps
  add('stone', prism(grow(POOL, .6), .02, .95, S2, [POOL])); band(POOL, .95, .16, .75, S); add('plain', flat(POOL, .3, 0x4d6a62)); add('water', flat(POOL, .72, W));
  for (const [g, y0, y1, c] of [[.9, .1, 1.3, D], [.2, 1.3, 2.2, S2], [-.5, 2.2, 3, S]]) add('stone', prism(grow(BASE, g), y0, y1, c));
  const hex6 = (r, cut) => A.flatMap(a => [-1, 1].map(s => { const b = a + s * cut; return [Math.sin(b) * r, Math.cos(b) * r]; }));   // a triangle with its corners cut off, corners on the arms
  // the tower: plinth, a core with three deep niches, clustered columns at the corners, entablature
  add('stone', prism(hex6(6.4, .42), 3, 5.4, S2)); band(hex6(6.4, .42), 5.4, .4, .3, S); add('stone', prism(hex6(5.6, .4), 5.8, 7.4, S)); band(hex6(5.6, .4), 7.4, .35, .25, S);
  const yb = 7.75, hc = 10.6; add('stone', prism(hex6(3.9, .5), yb, yb + hc, S2));
  const fig = (h, i, hex, sit) => { const n = far ? 5 : 8, m = i % 2 ? 1 : -1, L = [], hip = sit ? .5 : .92; if (sit) for (const q of [-1, 1]) L.push(body([{ at: [q * .12, 0, .44], r: .07 }, { at: [q * .13, .48, .4], r: .09 }, { at: [q * .08, .5, 0], r: .12 }], hex, n)); else L.push(body([{ at: [0, 0, 0], r: [.27, .24] }, { at: [.02, .4, .02], r: [.22, .19] }, { at: [0, .95, 0], r: [.18, .14] }], hex, n)); L.push(body([{ at: [0, hip - .05, 0], r: [.18, .14] }, { at: [0, hip + .25, .01], r: [.15, .11] }, { at: [0, hip + .5, 0], r: [.2, .12] }, { at: [0, hip + .62, 0], r: .06 }, { at: [0, hip + .72, .02], r: [.1, .11] }, { at: [0, hip + .9, .02], r: [.05, .06] }], hex, n), body([{ at: [m * .2, hip + .5, 0], r: .06 }, { at: [m * .4, hip + .6, .1], r: .05 }, { at: [m * .42, hip + .95, .12], r: .035 }], hex, 5), body([{ at: [-m * .2, hip + .5, 0], r: .06 }, { at: [-m * .33, hip + .2, .1], r: .05 }, { at: [-m * .15, hip + .1, .28], r: .035 }], hex, 5)); return put(merge(L), { scale: h / 1.8 }); };
  const at = (slot, g, x, y, z, ry = 0) => add(slot, g, [x, y, z], ry);
  A.forEach((a, i) => {
    const u = [Math.sin(a), Math.cos(a)], n = [Math.cos(a), -Math.sin(a)], f = a + PI / 3, w = [Math.sin(f), Math.cos(f)];
    // corner: two fluted columns before a pier
    at('stone', box(3.1, hc, 1.5, S, 0, hc / 2, 0), u[0] * 3.9, yb, u[1] * 3.9, a); for (const s of [-1, 1]) at('plain', k.column(hc, .56, 0xc9bfae, 'corinthian', far ? 7 : 16), u[0] * 5 + n[0] * s * .95, yb, u[1] * 5 + n[1] * s * .95);
    // the face between two corners: an arch over a niche with its group, water below
    const wl = 4.5; at('stone', put(k.wallWith(wl, hc, .8, S, [{ x: 0, y: 1.2, w: 2.7, h: 7.4, rise: 'round' }]), {}), w[0] * 2.95, yb, w[1] * 2.95, f); at('plain', box(2.8, 7.6, .1, 0x4a443a, 0, 5, 0), w[0] * 2.25, yb, w[1] * 2.25, f);
    at('plain', [fig(3.3, i, 0xd8d1c2), put(fig(2.2, i + 1, 0xd8d1c2, 1), { at: [.85, 0, .2] }), put(fig(2.2, i + 2, 0xd8d1c2, 1), { at: [-.85, 0, .2] })], w[0] * 3.1, yb + 1.25, w[1] * 3.1, f); at('stone', box(3.4, 1.2, 1.7, S, 0, .6, 0), w[0] * 3.3, yb, w[1] * 3.3, f);
    if (!far) for (let j = 0; j < 5; j++) at('water', k.tube([[0, 0, 0], [0, .5, .9], [0, -.6, 2.1], [0, -3.6, 3]], .05, 0xe2edeb, 6, 4), w[0] * 5 + w[1] * (j - 2) * .7, 4.6, w[1] * 5 - w[0] * (j - 2) * .7, f);
    // the end of the arm: a block with reclining rivers and a bronze standing group
    const t = TIPS[i], b = [t[0] * .86, t[1] * .86]; at('stone', box(4.2, 2.4, 3.4, S2, 0, 1.2, 0), b[0], 2.4, b[1], a); at('stone', box(4.6, .3, 3.8, S, 0, 2.5, 0), b[0], 2.4, b[1], a); at('plain', [put(fig(2.6, i, 0xc4baa9, 1), { at: [-.8, 0, .2], rot: [0, .5, 0] }), put(fig(2.6, i + 3, 0xc4baa9, 1), { at: [.8, 0, .2], rot: [0, -.5, 0] }), box(3, .7, 1.4, 0xb3a897, 0, .2, -.4)], b[0], 5.05, b[1], a);
    at('metal', fig(2.6, i + 5, BR), t[0] * .52, 6.4, t[1] * .52, a); at('stone', box(2, 3.4, 1.8, S2, 0, 1.7, 0), t[0] * .52, 3, t[1] * .52, a);
    // lamps with branches: on the arms and round the crown
    if (!far) for (const [r, y, s] of [[7.4, 5.9, 1], [4.3, yb + hc + 2.4, .8]]) for (const e of [-1, 1]) { const x = u[0] * r + n[0] * e * 1.5, z = u[1] * r + n[1] * e * 1.5; add('metal', [cyl(.08, .14, 2.6 * s, BR, 6, 0, 1.3 * s, 0), ...[0, 1, 2].map(j => k.rod([0, 1.6 * s, 0], [Math.sin(j * 2.1) * .7 * s, 2 * s, Math.cos(j * 2.1) * .7 * s], .04, BR))], [x, y, z]); add('glow', [...[0, 1, 2].map(j => cyl(.17, .12, .42, 0xffe7bd, 6, Math.sin(j * 2.1) * .7 * s, 2.25 * s, Math.cos(j * 2.1) * .7 * s)), cyl(.19, .13, .48, 0xffe7bd, 6, 0, 2.85 * s, 0)], [x, y, z]); }
  });
  const yt = yb + hc; for (const [g, y, h, c] of [[.35, 0, .55, S], [.15, .55, .8, S2], [.6, 1.35, .4, S], [1, 1.75, .4, 0xc9bfae]]) add('stone', prism(grow(hex6(5.4, .33), g), yt + y, yt + y + h, c));
  add('stone', prism(hex6(3.6, .45), yt + 2.1, yt + 3.6, S2)); add('stone', prism(hex6(2.6, .5), yt + 3.6, yt + 5.2, S)); A.forEach((a, i) => at('metal', fig(3.4, i + 7, BR), Math.sin(a + PI / 3) * 2.3, yt + 3.6, Math.cos(a + PI / 3) * 2.3, a + PI / 3)); add('stone', lathe([[1.3, 0], [.8, .5], [.7, 2.2], [1.2, 2.9], [1.9, 3.6], [2, 4.1], [1.6, 4.2], [.02, 3.9]], S, far ? 8 : 18), [0, yt + 5.2, 0]); add('glow', cyl(1.3, 1.5, .12, 0xffb765, 12), [0, yt + 9.25, 0]);
  const extra = flood('font-espanya', ['stone', 'plain'], .2, 14); return { parts: P, extra };
}
