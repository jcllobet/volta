// Arenas: the neo-Mudéjar bullring of August Font (1900), whose brick wall was propped up while a shopping centre was built inside it
// (Richard Rogers, 2011). The old front now hangs over a glass ground floor; a round terrace with a running track lies on the roof.
const C = [.4, -.7], R = 49.6, GATE = [.06, Math.PI / 2 + .06, Math.PI + .06, -Math.PI / 2 + .06];
const circ = (r, n = 40) => Array.from({ length: n }, (_, i) => [+(C[0] + Math.sin(i / n * 2 * Math.PI) * r).toFixed(2), +(C[1] + Math.cos(i / n * 2 * Math.PI) * r).toFixed(2)]);
export const meta = {
  id: 'arenes_bcn', name: 'Arenas',
  about: 'The old bullring wall was held in the air on steel props while the ground under it was dug away, to bring it down to the street.',
  kind: 'landmark', at: [41.3763, 2.1493], covers: [circ(52)], solid: [circ(47.5, 32)],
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
  const band = (R, y, h, out, hex, slot = 'plain') => add(slot, prism(grow(R, out), y, y + h, hex, [grow(R, -.3)]));
  const extra = [], N = 60, B = 0x7d5143, B2 = 0x6d453a, W = 0xd8cdb9, RED = 0xa3182a, yb = 5.2, H = 14.2, seg = 2 * R * Math.tan(PI / N), y3 = yb + H;
  const lay = (o, a, r = R) => { for (const t in o) add(t, o[t], [C[0] + Math.sin(a) * r, 0, C[1] + Math.cos(a) * r], a); }, gap = a => Math.min(...GATE.map(g => Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g)))));
  /** striped horseshoe arch: a ring of alternating red and pale stones */
  const stripes = (o, x, y, w, h, n, t, z = .05) => { const r = w / 2, cy = y + h - r; for (let i = 0; i < n; i++) { const a = -.25 + (PI + .5) * (i + .5) / n, l = (PI + .5) * (r + t / 2) / n; o.plain.push(put(box(l * .96, t, .16, i % 2 ? B2 : W), { at: [x + Math.cos(a) * (r + t / 2), cy + Math.sin(a) * (r + t / 2), z], rot: [0, 0, a + PI / 2] })); } };
  for (let i = 0; i < N; i++) {
    const a = i / N * 2 * PI, near = gap(a) < .16; if (near && gap(a) < .1) continue; const o = { brick: [], plain: [], window: [], paint: [], glass: [] }, tri = i % 2, w = seg + .06, open = [{ x: 0, y: 1.5, w: 1.75, h: 3.5 }, { x: 0, y: 6.5, w: 1.75, h: 3.1 }, ...(tri ? [-1, 0, 1].map(e => ({ x: e * .95, y: 11, w: .62, h: 1.7 })) : [{ x: 0, y: 11, w: 1, h: 1.75 }])];
    o.brick.push(far ? box(w, H, .6, i % 4 < 2 ? B : 0x774d40, 0, yb + H / 2, -.3) : put(k.wallWith(w, H, .6, i % 4 < 2 ? B : 0x774d40, open), { at: [0, yb, -.3] })); for (const q of open) { o.window.push(card(q.w + .1, q.h + .1, q.x, yb + q.y + q.h / 2, far ? .04 : -.5, i % 5 ? 0x2b2430 : 0x5b2a55)); if (!far) stripes(o, q.x, yb + q.y, q.w, q.h, q.w > 1.2 ? 11 : 7, q.w > 1.2 ? .42 : .2); if (!far && q.w > 1.2) { o.plain.push(box(q.w + .5, .14, .3, W, q.x, yb + q.y - .07, .08)); if (q.y < 3) for (let j = 0; j < 9; j++) o.paint.push(box(.03, .95, .03, 0x1b1c1d, q.x - .8 + j * .2, yb + q.y + .48, -.05)); } }
    o.brick.push(box(.62, H, .34, B2, -seg / 2, yb + H / 2, .12)); for (const [y, h, z] of [[0, .5, .3], [5.6, .3, .2], [10.2, .3, .2], [H - .7, .3, .25]]) o.plain.push(box(w, h, .34, y ? 0xb98a6c : W, 0, yb + y + h / 2, z - .1)); if (!far) for (let j = 0; j < 5; j++) o.brick.push(box(.5, .5, .4, B, (j - 2) * 1.04, y3 + .25, -.1)); else o.brick.push(box(w, .4, .4, B, 0, y3 + .2, -.1));
    // the street floor: glass behind white arches and red steel props
    o.window.push(card(w, yb, 0, yb / 2, -2.6, 0x27323a)); o.plain.push(box(w, .55, 2.6, 0xd9d6ce, 0, yb - .25, -1)); if (!far) { o.paint.push(box(.09, yb, .1, 0x54595b, 0, yb / 2, -2.5)); if (i % 3 === 0) for (const s of [-1, 1]) o.paint.push(k.rod([0, .1, -.6], [s * 2.3, yb - .4, -.4], .2, RED, .28, 6)); }
    lay(o, a);
  }
  // four gates; the one to Plaça d'Espanya is the tall one with the name
  GATE.forEach((a, g) => {
    const main = g === 0, w = main ? 19 : 11.5, h = main ? 22.6 : 20, o = { brick: [], plain: [], window: [], glass: [], glow: [], stone: [] }, aw = main ? 6.4 : 4.4, ah = main ? 14.4 : 11.4, z = 1.7;
    o.brick.push(put(k.wallWith(w, h, 1.4, B, [{ x: 0, y: .01, w: aw, h: ah }, ...[-1, 1].flatMap(s => [{ x: s * (aw / 2 + (w - aw) / 4), y: 6.6, w: 1.2, h: 2.7 }, { x: s * (aw / 2 + (w - aw) / 4), y: 11.6, w: 1.2, h: 2.5 }])]), { at: [0, 0, z - .7] })); o.brick.push(box(1, h, 7, B2, -w / 2 + .5, h / 2, z - 3.6), box(1, h, 7, B2, w / 2 - .5, h / 2, z - 3.6)); o.brick.push(box(w - .2, .6, 6.8, B2, 0, h - .6, z - 3.6)); o.window.push(card(w - 1, h - 1.6, 0, h / 2, z - 1.38, 0x2a2a31));
    o.stone.push(box((w - aw) / 2, 4.6, .3, 0xd9d6ce, -(w + aw) / 4, 2.3, z + .1), box((w - aw) / 2, 4.6, .3, 0xd9d6ce, (w + aw) / 4, 2.3, z + .1)); stripes(o, 0, 0, aw, ah, main ? 27 : 19, main ? 1.35 : 1, z + .06); if (main) stripes(o, 0, 0, aw + 3.2, ah + 1.6, 35, .35, z + .04); for (const s of [-1, 1]) for (const y of [6.6, 11.6]) stripes(o, s * (aw / 2 + (w - aw) / 4), y, 1.2, y > 10 ? 2.5 : 2.7, 9, .3, z + .06);
    o.plain.push(box(w + .5, .5, .5, 0xb98a6c, 0, h - 2, z + .1), box(w + .7, .4, .7, W, 0, h - .1, z + .1)); if (main) { for (const s of [-1, 1]) { o.brick.push(box(3.2, h + 1.4, .5, B, s * (w / 2 - 1.6), (h + 1.4) / 2, z + .2)); if (!far) for (let y = 15; y < 19; y += 1) for (let x = 0; x < 3; x++) o.plain.push(put(box(.52, .52, .1, (x + y) % 2 ? W : B2), { at: [s * (w / 2 - 1.6) + (x - 1) * .8, y, z + .47], rot: [0, 0, PI / 4] })); } o.brick.push(box(4.4, 3.2, .9, B, 0, h + 1.4, z - .2), box(2.4, 1.3, .9, B, 0, h + 3.4, z - .2)); o.plain.push(box(1.9, 2, .2, W, 0, h + 1.5, z + .3), box(4.8, .3, 1.1, W, 0, h + 3, z - .2)); }
    const m = Math.round(w / 1.5); for (let i = 0; i < m; i++) if (Math.abs((i - (m - 1) / 2) * w / m) > (main ? 2.4 : -1)) o.brick.push(box(.8, .95, .6, B, (i - (m - 1) / 2) * w / m, h + (main ? .6 : .5), z - .1)); if (!far) { for (let j = 1; j < 6; j++) o.glass.push(box(.09, ah - 3, .1, 0x3b3f42, (j / 6 - .5) * aw, ah / 2, z - 1.3)); o.glow.push(box(aw - 1, .1, .3, 0xffe5b6, 0, 5, z - 1.2)); }
    lay(o, a); if (main && !far) extra.push(k.decal(put(card(10.6, 1.35), { at: [C[0] + Math.sin(a) * (R + z + .06), h - 3, C[1] + Math.cos(a) * (R + z + .06)], rot: [0, a, 0] }), 1024, 130, (c, X, Y) => { c.fillStyle = '#d9d3c4'; c.fillRect(0, 0, X, Y); c.strokeStyle = '#6d2f28'; c.lineWidth = 8; c.strokeRect(6, 6, X - 12, Y - 12); c.fillStyle = '#2b4a78'; c.font = `700 ${Y * .62}px Georgia, serif`; c.textAlign = 'center'; c.fillText('ARENAS DE BARCELONA', X / 2, Y * .72, X * .92); }, { key: 'arenas' }));
  });
  // the roof: a grey ring, the terrace hung on red steel out over the wall, the shallow dome
  const cy = (r1, r2, h, hex, y, slot, open = true) => { const g = new THREE.CylinderGeometry(r1, r2, h, far ? 40 : 96, 1, open); add(slot, paint(g, hex, C[0], y + h / 2, C[1])); };
  cy(47.6, 48.6, 5.2, 0x5b6063, y3 - .2, 'metal'); cy(53.6, 46.5, 1.7, 0x6e1d28, y3 + 4, 'paint'); cy(53.7, 53.7, .5, RED, y3 + 5.7, 'paint'); add('timber', put(flat(circ(53.7, far ? 40 : 96).map(p => [p[0] - C[0], p[1] - C[1]]), 0, 0x8a7a66, [circ(38, 40).map(p => [p[0] - C[0], p[1] - C[1]])]), { at: [C[0], y3 + 6.2, C[1]] })); cy(53.5, 53.5, 1.1, 0xa9b6b8, y3 + 6.2, 'clear'); add('metal', put(k.torus(53.5, .05, 0x8f9698), { at: [C[0], y3 + 7.3, C[1]], rot: [PI / 2, 0, 0] }));
  add('plain', put(lathe([[38, 0], [37.8, 1], [30, 3.1], [18, 4.9], [8, 5.7], [.01, 5.9]], 0xcfccc3, far ? 28 : 64), { at: [C[0], y3 + 5.6, C[1]] })); if (!far) for (let i = 0; i < N; i++) { const a = (i + .5) / N * 2 * PI, s = Math.sin(a), c = Math.cos(a); add('paint', k.rod([C[0] + s * 49, y3 + 1.4, C[1] + c * 49], [C[0] + s * 53.2, y3 + 5.6, C[1] + c * 53.2], .12, RED, .12, 5)); }
  return { parts: P, extra };
}
