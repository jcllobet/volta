// Builds the Sagrada Família as it stands in December 2026 and writes public/data/m/sagrada_<piece>.bin, sagrada_mid.bin and sagrada_far.bin.
//   node tools/sagrada_bake.mjs [--quick] [--only piece,piece]       about a minute
// Frame: x along the nave to the Glory front (south-east), z to the Passion front (south-west), 0,0 under the tower of Jesus, y = 0 the floor of
// the temple, 34.85 m above the sea. Plan and heights are measured in the laser scan of the ICGC (LiDAR Territorial, 2021-2023, CC BY 4.0);
// what was built after the scan (Jesus, Matthew, John, the cross) follows the published 172.5, 135 and 17 x 13.5 m and photographs of 2026.
import fs from 'node:fs'; import path from 'node:path'; import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { Bench, K, PI, TAU, clamp, lerp, smooth, hash, noise, curve, arch, sculpt, rcone, slab, ell, smin, ready, shrink, weld, thin, shade, pack } from './sagrada_mesh.mjs'; import { figure, beast, clump, drip } from './sagrada_figures.mjs';
import { nativity } from './sagrada_nativity.mjs'; import { passion } from './sagrada_passion.mjs'; import { towers } from './sagrada_towers.mjs'; import { body } from './sagrada_body.mjs';
const ROOT = path.join(import.meta.dirname, '..'), OUT = path.join(ROOT, 'public/data/m'), quick = process.argv.includes('--quick'), only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : null;
await ready; const LETTERS = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'sagrada_letters.json'))), F = n => new FontLoader().parse(LETTERS[n]), serif = F('serif'), sans = F('sans');

/** Everything a part of the temple needs. L: 0 near, 1 middle, 2 far */
const carved = new Map(), small = (key, T, f) => { if (!carved.has(key)) carved.set(key, f()); const g = carved.get(key); return T ? shrink(g, T) : g; }; // one sculpture serves the near and the middle version
function kit(L) {
  const b = new Bench(), kept = new Map(), once = (key, f) => { if (!kept.has(key)) kept.set(key, f()); return kept.get(key); };
  const C = { OLD: 0x7b6850, OLD2: 0x6b5a45, WARM: 0x937c5f, FIG: 0xa39479, NEWF: 0xb2a387, PAS: 0xad9983, PAS2: 0xa18d76, PFIG: 0xbcac94, BONE: 0xc6c3ba, NEW: 0xae9b82, NEW2: 0xa08c73, PALE: 0xd3c9b4, WHITE: 0xe8e5dc, DARK: 0x14110e, GLASS: 0x1c2830, RED: 0x9c2f24, YEL: 0xd6a12a, GOLD: 0xc99a35, PORPH: 0x6d5049, GREEN: 0x4e6a45 };
  /** wall field with an opening: true depth near, a dark patch in the middle version, nothing far off */
  const hole = (map, r, a, c, lo, hi, n, depth, back) => { if (!L) return b.hole(map, r, a, c, lo, hi, n, depth, back); const [u0, u1, v0, v1] = r, m = [(u0 + u1) / 2, (v0 + v1) / 2], inn = map(...m, 2); b.quad(map(u0, v0, 0), map(u1, v0, 0), map(u1, v1, 0), map(u0, v1, 0), inn); if (L === 1) { const h = b.hex, k = b.kind; b.ink(back?.[0] ?? C.DARK, back?.[1] ?? K.CARVED); const e = -.05, t = lerp; b.quad(map(a, lo(0), e), map(c, lo(1), e), map(c, Math.max(hi(1), lo(1) + (hi(.5) - lo(.5)) * .6), e), map(a, Math.max(hi(0), lo(0) + (hi(.5) - lo(.5)) * .6), e), inn); b.ink(h, k); } };
  const flat = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l; return (u, v, d) => [x0 + ux * u + uz * d, v, z0 + uz * u - ux * d]; }; // wall seen from outside with x0,z0 at the left hand; d goes inwards
  const fig = (o, x, y, z, yaw, s, hex = C.FIG, kind = K.HEWN) => { if (L === 2) return; const was = b.name; if (was === 'nat' || was === 'pas') b.piece(was + 'F'); const T = L ? 46 : o.tris || (quick ? 500 : 900), key = 'f' + T + JSON.stringify(o) + (o.hold ? o.hold.toString() : ''); const g = once(key, () => small('f' + key.slice(key.indexOf('{')), L ? T : 0, () => figure({ ...o, tris: o.tris || (quick ? 500 : o.hard ? 950 : 1150) }))); b.ink(hex, kind); b.on(x, y, z, yaw, () => b.add(g), o.fall || 0, o.roll || 0, s); b.piece(was); };
  const pet = (kind, x, y, z, yaw, s, hex = C.FIG, o = {}) => { if (L === 2) return; const T = L ? 40 : o.tris || 700, g = once(kind + T + !!o.hard, () => small(kind + !!o.hard, L ? T : 0, () => beast(kind, { ...o, tris: o.tris || 700 }))); b.ink(hex, K.HEWN); const was = b.name; if (was === 'nat' || was === 'pas') b.piece(was + 'F'); b.on(x, y, z, yaw, () => b.add(g), 0, 0, s); b.piece(was); };
  const leaf = (x, y, z, yaw, s, seed, hex, kind = K.CARVED, pitch = 0) => { if (L) return; const g = once('leaf' + seed % 5, () => clump(seed % 5)); b.ink(hex, kind); b.on(x, y, z, yaw, () => b.add(g), pitch, hash(seed, 3) * TAU, s); };
  const wax = (x, y, z, yaw, w, h, seed, hex) => { if (L === 2) return; const g = once('drip' + seed % 5, () => drip(seed % 5, L ? 12 : 90)); b.ink(hex, K.CARVED); b.on(x, y, z, yaw, () => b.add(g), 0, 0, [w * 3, h, w * 3]); };
  /** cut letters; the frame's x runs with the word, y up, they stand d proud of z = 0. mid: 0 left, .5 centred */
  const text = (s, size, d, o = {}) => { if (L) return; for (const sh of (o.sans ? sans : serif).generateShapes(s, size)) { const P = sh.extractPoints(o.fine ? 3 : 1), pt = p => [p.x - (o.mid || 0) * s.length * size * .62, p.y]; try { b.plate(P.shape.slice(0, -1).map(pt), d, P.holes.map(h => h.slice(0, -1).map(pt))); } catch { /* a letter without a face */ } } };
  return { b, L, C, K, hole, flat, fig, pet, leaf, wax, text, once };
}
const build = L => { const k = kit(L); nativity(k); passion(k); towers(k); body(k); return k.b.pieces; };

const t0 = Date.now(), say = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...a), T = g => g.i.length / 3;
const near = {}; for (const [n, o] of Object.entries(build(0))) if (o.p.length) near[n] = weld(o); const MAX = { nat: 78000, natF: 66000, natT: 46000, pas: 30000, pasF: 54000, pasT: 46000, centre: 45000, body: 36000, court: 26000, site: 15000 }; say('near built', Object.entries(near).map(([n, g]) => `${n} ${T(g)}`).join(', '));
for (const n in near) if (MAX[n] && T(near[n]) > MAX[n]) for (const e of [.05, .1, .2]) if (T(near[n]) > MAX[n] * 1.02) near[n] = thin(near[n], MAX[n], e); const cast = Object.values(near); await shade(cast, cast); say('near shaded', cast.reduce((s, g) => s + T(g), 0), 'triangles:', Object.entries(near).map(([n, g]) => `${n} ${T(g)}`).join(', '));
const join = P => { const o = { p: [], n: [], c: [], k: [] }; for (const q of Object.values(P)) for (const a in o) for (let i = 0; i < q[a].length; i++) o[a].push(q[a][i]); return o; };
const mids = {}; for (const [n, o] of Object.entries(build(1))) if (o.p.length) mids[n] = weld(o); say('middle built', Object.entries(mids).map(([n, g]) => `${n} ${T(g)}`).join(', ')); const all = Object.values(mids).reduce((s, g) => s + T(g), 0); for (const n in mids) mids[n] = thin(mids[n], Math.round(T(mids[n]) * Math.min(1, 25000 / all)), .6); await shade(Object.values(mids), Object.values(mids)); say('middle', Object.values(mids).reduce((s, g) => s + T(g), 0));
let far = weld(join(build(2))); say('far built', T(far)); far = thin(far, 4000, 1.2); await shade([far], [far]); say('far', T(far));
fs.mkdirSync(OUT, { recursive: true }); let kb = 0; const save = (n, p) => { const a = pack(p); fs.writeFileSync(path.join(OUT, `sagrada_${n}.bin`), a); kb += a.length / 1024; };
for (const n in near) if (!only || only.includes(n)) save(n, { [n]: near[n] }); save('mid', mids); save('far', { far }); say('written', Math.round(kb), 'KB'); process.exit();
