/** Driver's ends cut from the models of the film: tools/trains/game.py writes the pieces, this unpacks them and sets them down in a car. */
import { decodeBase64 } from '../../base64.js';
import { LAMP } from './ink.js';
import { curve, desk, driver, inner } from './fronts.js';

const PENS = {
  roof_box: { c: 0xb9bcbc, ro: .5 },
  gap: { c: 0x0a0b0c, ro: .85 }, steel: { c: 0x8f9496, ro: .34, me: .7 }, damper: { c: 0x565a5d, ro: .42, me: .5 }, cable: { c: 0x1b1c1e, ro: .7 },
  glass_cab: { c: 0x1a2024, ao: .34, ro: .04 },
};
const files = new Map(), lerp = (a, b, t) => a + (b - a) * t;

/** Pieces of one end: `{ m, P, N, I }` with the material, points, normals and triangles; z runs back from the foremost point. Rejects if the file is missing. */
export function casting(id) {
  if (!files.has(id)) files.set(id, (async () => {
    const r = await fetch(`./data/transit/stock/${id}.json`);
    if (!r.ok) throw new Error(`${r.url}: ${r.status}`);
    const packed = new Blob([decodeBase64((await r.json()).z)]).stream().pipeThrough(new DecompressionStream('gzip')), b = await new Response(packed).arrayBuffer();
    const size = new DataView(b).getUint32(0, true), { min, max, parts } = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, size))), bin = new Uint8Array(b, 4 + size);
    const read = (at, n, A) => {
      const out = new A(n * 3);
      for (let c = 0; c < 3; c++) { let v = 0; for (let i = 0; i < n; i++) { const k = at + c * n + i, z = bin[k] | bin[k + 3 * n] << 8; v = v + (z & 1 ? ~(z >> 1) : z >> 1) & 65535; out[i * 3 + c] = v; } }
      return out;
    };
    return parts.map(({ m, n, t, at }) => ({ m, P: Float32Array.from(read(at[0], n, Uint16Array), (v, i) => min[i % 3] + v / 65535 * (max[i % 3] - min[i % 3])), N: read(at[1], n, Int16Array), I: read(at[2], t, Uint16Array) }));
  })());
  return files.get(id);
}

/** How far the face lies back at a height y, x metres from its middle. */
export const leaning = F => { const back = curve(F.nose.zf), bow = curve(F.nose.bow); return (y, x = 0) => back(y) + bow(Math.abs(x)); };

/** Front of a cab car from its pieces, with what shines, moves or stands behind the glass drawn here. */
export function cast(o, g, F, pieces, { E, z0, P, xAt, X }) {
  const N = -E, Z = leaning(F), C = F.nose, [w0, w1] = C.glass, reach = y => xAt(P, y) - .015, own = { black_gloss: { c: F.window.color, ro: .12 }, pearl: { c: F.white, ro: .3 }, orange: { c: F.belt.line[2], ro: .3 } };
  for (const p of pieces) {
    const pane = p.m.startsWith('glass'), ink = pane ? g : o, first = ink.m;
    ink.fresh(own[p.m] || PENS[p.m]);
    for (let i = 0; i < p.P.length; i += 3) { if (pane) ink.set({ cab: p.N[i + 2] < -38 ? 1 : 0 }); ink.v(p.P[i], p.P[i + 1], N + p.P[i + 2], p.N[i], p.N[i + 1], p.N[i + 2]); }
    for (const i of p.I) ink.i.push(first + i);
  }
  const S = (u, y) => { const x = u * reach(y); return [x, y, N + Z(y, x) + .22 * Math.abs(u) ** 8]; };
  const side = (y, t) => { const e = S(1, y); return [lerp(e[0], xAt(P, y), Math.sin(Math.min(1, t * 1.25) * Math.PI / 2)), y, lerp(e[2], z0, t)]; };
  const tz = (y, z) => { const e = S(1, y)[2]; return Math.max(0, Math.min(1, (N + z - e) / (z0 - e))); }, [[za, ya], [zb, yb], zc] = C.pane;
  X.face = { S, half: y => C.wide / reach(y), glass: [w0, w1], top: 3.44, side, pane: [y => tz(y, lerp(za, zb, (y - ya) / (yb - ya))), y => tz(y, zc), ya, yb] };

  const on = (x, y, draw) => { const d = .01, yaw = Math.atan2(Z(y, x + d) - Z(y, x - d), 2 * d), tilt = Math.atan2(Z(y + d, x) - Z(y - d, x), 2 * d); o.placed([x, y, N + Z(y, x)], -yaw, tilt, draw); };
  const shine = { head: [LAMP.head, 0xe6ebee], tail: [LAMP.tail, 0x5a1512], both: [LAMP.both, 0xc9cfd3] };
  for (const s of [-1, 1]) for (const { x, y, r, is, box } of C.lamps) on(s * x, y, () => {
    const [lamp, c] = shine[is];
    if (box) { o.fresh({ c, ro: .1, lamp }); o.quad([box[0], -box[1], -.005], [-box[0], -box[1], -.005], [-box[0], box[1], -.005], [box[0], box[1], -.005], [0, 0, -1]); return; }
    o.fresh({ c: 0xa9aeb1, ro: .2, me: .9 }); o.turn([[r * .9, .012], [r, -.006], [r * 1.13, -.008], [r * 1.2, .012]], [0, 0, 0], 'z', 22);
    o.set({ c, me: 0, ro: .1, lamp }); o.turn([[0, -.004], [r * .55, -.001], [r * .95, .008]], [0, 0, 0], 'z', 18);
  });
  for (const s of [-1, 1]) on(s * .85, 3.217, () => { o.fresh({ c: 0x0f1113, ro: .3 }); o.quad([.134, -.07, .002], [-.134, -.07, .002], [-.134, .07, .002], [.134, .07, .002], [0, 0, -1]); });

  const M = o.mark();
  o.fresh({ c: 0x999ea1, ro: .3, me: .6 }); o.box(F.w + .03, 2.5, N + 1.3, F.w + .2, 2.92, N + 1.56);
  o.fresh({ c: 0x17191b, ro: .45 }); o.box(F.w - .04, 2.66, N + 1.38, F.w + .05, 2.76, N + 1.5);
  for (const x of [.36, .6]) { o.turn([[0, -.02], [.052, 0], [.062, -.01], [.062, 0], [.03, .1], [.022, .2], [0, .21]], [x, 3.56, N + 1.55], 'z', 12); o.box(x - .012, 3.44, N + 1.64, x + .012, 3.56, N + 1.665, 'Yy'); }
  const [d0, d1] = C.door, out = (y, z) => [xAt(P, y) + .003, y, N + z], rows = [1.02, ...P.map(p => p[1]).filter(y => y > 1.03 && y < 3.12), 3.12];
  o.fresh({ c: 0x17191b, ro: .8 });
  for (let i = 1; i < rows.length; i++) for (const z of [d0, d1]) o.quad(out(rows[i - 1], z + .006), out(rows[i - 1], z - .006), out(rows[i], z - .006), out(rows[i], z + .006));
  o.quad(out(3.112, d1), out(3.112, d0), out(3.124, d0), out(3.124, d1));
  o.fresh({ c: 0xb6babd, ro: .25, me: .9 }); o.box(F.w, 1.47, N + d1 - .2, F.w + .02, 1.5, N + d1 - .07, 'x');
  o.mirror(M);
  const seal = [], [half, r] = [C.wide + .016, .06]; for (const [cx, cy, k] of [[half - r, w1 + .016 - r, 0], [r - half, w1 + .016 - r, 1], [r - half, w0 - .016 + r, 2], [half - r, w0 - .016 + r, 3]]) { if (k % 2) seal.push([(half - r) * (k === 1 ? .5 : -.5), k === 1 ? w1 + .016 : w0 - .016], [0, k === 1 ? w1 + .016 : w0 - .016], [(half - r) * (k === 1 ? -.5 : .5), k === 1 ? w1 + .016 : w0 - .016]); for (let i = 0; i <= 3; i++) { const a = (k + i / 3) * Math.PI / 2; seal.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } }
  seal.push(seal[0]); o.fresh({ c: 0x121314, ro: .75 }); o.bar(seal.map(([x, y]) => [x, y, N + Z(y, x) + .006]), .017, 6);
  const wipe = (x, y, off) => [x, y, N + Z(y, x) - off];
  o.fresh({ c: 0x0d0e0f, ro: .6 }); o.bar([wipe(-.8, 2.02, .045), wipe(-.25, 2.1, .045), wipe(.3, 2.16, .045)], .012, 6); o.bar([wipe(-.45, 2.12, .027), wipe(.1, 2.165, .027), wipe(.62, 2.2, .027)], .012, 6); o.bar([wipe(-.8, 2.02, 0), wipe(-.8, 2.02, .06)], .028, 10, 0, true);
  inner(o, F, S, P, xAt, z0, E, 1.93); desk(o, F, N + Z(2.2) + .4, Math.min(1, F.w - .35)); driver(o, N + Z(2.2) + .4);
}
