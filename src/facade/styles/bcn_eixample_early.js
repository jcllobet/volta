// The first houses of Cerdà's Eixample, about 1860 to 1890: a calm flat front of stucco, now and then with sgraffito, French windows each with its own balcony,
// one long balcony on the principal floor, slatted blinds hung over the railings, a plain cornice.
// The other Eixample styles borrow the ground floor, the windows and the balconies from here (plan, street, base, windows, crown).
export const meta = { id: 'bcn_eixample_early', name: 'Early Eixample house', years: [1860, 1890], chimneys: false, districts: ['eixample_dreta', 'eixample_esquerra', 'passeig', 'santantoni', 'sagrada', 'fortpienc', 'gracia'],
  sample: { w: [14, 12, 16.5, 11, 14], h: [21, 20.5, 21.5, 20, 21], mat: ['stucco', 'stucco', 'stone', 'stucco', 'stucco'], use: 'shop', d: 14, district: 'eixample_dreta', street: "Carrer d'Aragó", rank: 3 } };

export const EIXAMPLE = ['eixample_dreta', 'eixample_esquerra', 'passeig', 'santantoni', 'sagrada', 'fortpienc'];
/** 1 for a plot built between years a and b, less just outside, 0 beyond; where the year is not known, `blind`. */
export const built = (p, a, b, blind = .5) => { const y = p.year > 0 ? p.year : 0; if (!y) return ['postwar', 'modern'].includes(p.era) ? blind * .4 : blind; const out = Math.max(a - y, y - b); return out <= 0 ? 1 : out < 12 ? .45 * (1 - out / 12) : 0; };
export function fits(p) { if (p.mat === 'glass' || p.H < 13 || p.H > 27 || p.W < 7.5 || p.W > 34) return 0; const d = EIXAMPLE.includes(p.district) ? 1 : meta.districts.includes(p.district) ? .6 : .25; return d * built(p, 1855, 1890, .5) * (p.mat === 'stucco' ? 1 : .8) * (p.corner ? .7 : 1); }
export const roof = () => 'parapet';

export const STONE = [0xb7a184, 0xaa9a80, 0xb9ab95, 0xa59a87, 0xb0a593], BLIND = [0x43544a, 0x4b5a50, 0x57443a, 0x6a594b, 0x716f68, 0x37443c, 0x8a8578, 0x52605b, 0x646e6a], TIMBER = [0x5b4030, 0x6d4d36, 0xcfc8b6, 0x4a5a4c, 0x3e3026, 0xb9b3a4];
/** What the layout and the mouldings both need: bays, storeys, where the door is. o: bay widths, ground, first, upper, attic, parapet, long (floors above the ground with one balcony right across) */
export function plan(f, h, o = {}) {
  const p = f.plot, W = f.W, open = f.main || f.e >= 0, par = o.par ?? .95, bay = h.range(p, 'bay', ...(o.bay ?? [2.65, 3])); let n = W < 2.4 ? 0 : W < 4.2 ? 1 : Math.max(2, Math.round(W / bay)); if (n > 3 && !(n & 1) && h.chance(p, 'odd', .7)) n += W / (n + 1) > 2.5 ? 1 : -1;
  const G = h.range(p, 'ground', ...(o.G ?? [4.7, 5.4])), hs = h.storeys(f.H - par, { ground: G, first: o.first ?? 3.9, upper: o.upper ?? 3.45, attic: o.attic ?? 3, max: 7 }), mezz = hs.length > 2 && hs[0] > 4.55 && h.chance(p, 'mezz', o.mezz ?? .75); if (mezz) hs.splice(0, 1, hs[0] - 1.55, 1.55);
  const b = mezz ? 2 : 1, B = W / Math.max(1, n), shop = open && n > 0 && (p.use !== 'house' || h.chance(p, 'let', .5)), door = !f.main || !n ? -1 : n & 1 ? n >> 1 : n < 4 ? (h.chance(p, 'side', .5) ? 0 : n - 1) : h.pick(p, 'side', [n >> 1, 0, n - 1]);
  return { p, W, n, B, hs, mezz, b, par, open, shop, door, last: hs.length - 1, top: f.H - par, ww: Math.min(h.range(p, 'ww', 1.05, 1.2), B - .5) };
}
/** Ground floor in stone frames, with the low windows of the mezzanine over it when there is one. arch: 'arch' | 'segment' | 'square' */
export function street(f, h, P, { stone, arch = 'square', rust = 0, skin = 'stone' }) {
  const { p, n, B, hs, mezz, shop, door } = P, out = [], H = hs[0], top = H - (mezz ? .1 : .3), fascia = mezz ? .5 : .58, w = Math.min(B - .52, 2.5);
  if (shop) { let g = -1, left = 0, sells, ink; out.push({ h: H, wall: 'smooth', color: stone, shops: Array.from({ length: n }, (_, i) => { if (i === door) { left = 0; return { porch: true, paint: stone, sign: -1, door: 'middle', sells: 'office', stall: .12, top, fascia }; } const first = left <= 0; if (first) { g++; left = h.pick(p, 'units' + g, [1, 2, 2, 3]); sells = h.pick(p, 'sells' + g, ['shelves', 'cafe', 'clothes', 'shelves', 'cafe', 'shut', 'office']); ink = h.chance(p, 'board' + g, .3) ? h.pick(p, 'ink' + g, [0x1f2b28, 0x2a2522, 0x3c1f1e, 0xd6cfbd, 0x24313c]) : stone; } left--; return { cont: !first, paint: ink, sign: first ? f.name(g) : -1, door: first || h.chance(p, 'way' + i, .2) ? 'middle' : 'none', sells, stall: h.pick(p, 'stall' + g, [.15, .3, .5]), top, fascia, recess: .3 }; }) }); }
  else { out.push({ h: H, n, wall: skin, color: stone, rust, sills: true, win: { w: Math.min(1.35, B - .8), h: Math.min(2.35, H - 1.35), sill: .85, cols: 2, rows: 3, depth: .35 } }); }
  if (!shop && door >= 0) { out[0].doors = [door]; out[0].door = { w: Math.min(1.7, w), h: Math.min(3.3, H - .4), fan: .7, arch: arch === 'arch' ? 1 : 0, sill: .12, kind: 'glazed', color: P.leaf, depth: .4 }; }
  if (mezz) out.push({ h: hs[1], n, wall: 'smooth', color: stone, sills: false, win: { w: shop ? w : Math.min(1.35, B - .8), h: arch === 'arch' ? 1.08 : .98, sill: .22, arch: arch === 'arch' ? .45 : 0, cols: shop ? 3 : 2, rows: 1, depth: .3, fw: .07 } }); return out;
}
/** The mouldings of that ground floor: stone frames round the shops, their names and awnings, the street door. */
export function base(f, h, P, { arch = 'square', key = 1, blinds = .3 }) {
  const { p, n, B, hs, shop, door, mezz } = P, q = f.L.floors[0]; if (!n) return; const no = 1 + p.seed % 298, leaf = P.leaf, leaves = h.chance(p, 'solid', .35) ? 2 : 1;
  if (!shop) { if (door >= 0 && f.W > 3) f.put('bcn_portal', (door + .5) * B, .12, { far: true, color: leaf, o: { w: Math.min(1.7, B - .6), h: Math.min(3.3, hs[0] - .5), bw: Math.min(2.6, B), top: hs[0] - .2, kind: arch, leaves, key, no } }); return; }
  const ar = arch === 'arch' && B > 2.2 ? 'segment' : arch, shade = h.pick(p, 'canvas', [0x34473b, 0xd0c7b0, 0x6b3a30, 0xbdae8e, 0x3a3d3c, 0x34473b]); q.shops.forEach((s, i) => { const x = (i + .5) * B, H = s.top - s.fascia; if (i === door) { f.put('bcn_portal', x, .12, { far: true, color: leaf, trimColor: q.color, o: { w: Math.min(1.8, B - .7), h: Math.min(3.35, H + .1), bw: B, top: hs[0] - .12, kind: arch, leaves, key, no } }); return; }
    f.put('bcn_portal', x, .02, { far: true, trimColor: q.color, o: { w: Math.min(B - .5, 2.6), h: H, bw: B, top: hs[0] - .02, kind: ar, leaves: 0, key: key && arch !== 'square' && s.sign < 0 ? 1 : 0 } }); if (s.sign >= 0) f.sign(x, H + s.fascia * .16, Math.min(B * .72, 2.2), s.fascia * .66, s.sign, s.paint, { z: .165 });
    if (s.sells !== 'shut' && H > 2.8 && h.chance(p, 'sun' + i, blinds)) f.put('awning', x, H - .02, { z: .17, far: true, color: shade, o: { w: B - .5, d: 1.15, drop: Math.min(.5, H - 2.66), stripes: h.chance(p, 'striped', .4) ? 1 : 0 } }); });
}
/** One household: its balcony (unless a long one passes), its blind, and what hangs there. */
export function windows(f, h, P, { from = P.b, to = 99, skip, long = () => 0, balcony = () => ({}), blind, how = 'roll', life = 1 }) {
  const { p, B } = P, W = f.W, F = f.L.floors; for (const q of F) { if (q.i < from || q.i > to) continue; const c = balcony(q.i - P.b), L = long(q.i - P.b); if (L && c) { const w = W - (L === 1 ? .5 : L); f.put('bcn_balcony', W / 2, q.y, { far: true, o: { w, br: P.n + 1, ...c } }); } }
  f.each((o, q) => { if (skip?.(o, q)) return; const k = o.floor - P.b, c = balcony(k), L = long(k), r = j => h.hash(p.seed % 9973 + o.i * 31, j + o.floor * 7), d = c?.d ?? .5, rail = c?.h ?? 1; if (c && !L) f.put('bcn_balcony', o.x, q.y, { far: true, o: { w: Math.min(B - .18, o.w + .55), ...c } });
    const t = r(400), tone = h.tone(blind, .82 + .36 * r(401)), O = { w: o.w, h: Math.round(o.h * 10) / 10 }; if (how === 'roll') { if (t > .2) { const lay = t > .66 && c && t < .93; f.put('bcn_persiana', o.x, o.y, { far: true, color: tone, o: lay ? { ...O, lay: 1, d, r: rail } : { ...O, drop: t < .45 ? .2 : t < .58 ? .5 : t < .66 ? .7 : .95 } }); } } else if (t > .22) f.put('bcn_persiana', o.x, o.y, { far: true, color: tone, o: { ...O, kind: t > .6 && B - o.w > .9 ? 'open' : 'shut' } });
    if (!c || t > .66 && how === 'roll') return; const s = r(402) / life, w = Math.min(B - .4, o.w + .3), n = Math.floor(r(403) * 8); if (s < .17) f.put('bcn_life', o.x, q.y, { far: s < .06, o: { w, d, kind: 'plants', s: n } }); else if (s < .22) f.put('bcn_life', o.x, q.y, { o: { w, d, kind: 'laundry', s: n } }); else if (s < .25) f.put('bcn_life', o.x, q.y, { o: { w, d, kind: 'gas' } });
    else if (s < .32) f.put('bcn_life', o.x, o.y + o.h - .02, { far: true, z: .08, color: h.pick(p, 'toldo', [0x45584b, 0xcfc6b0, 0x4a5e50, 0x8d7a62]), o: { w: o.w + .35, d, kind: 'toldo', stripes: r(404) < .5 ? 1 : 0 } }); else if (s < .37 && B - o.w > 1.5 && k > 0) f.put('bcn_life', o.x + B / 2, q.y + .1, { o: { kind: 'ac' } }); }, { from, to });
}
/** Cornice and roof edge. */
export function crown(f, P, { size = 1, blocks = 'modillion', prof = 'cornice' } = {}) { f.band(prof, P.top - .28 * size, { far: true, size }); if (blocks && P.open) f.put('blocks', P.W / 2, P.top - .06, { far: true, o: { len: P.W - .1, kind: blocks, gap: .55, h: .2, w: .14, d: .26 * size } }); f.band('coping', f.H - .13, { far: true }); }
/** The back, towards the yard inside the block: plain render and glazed galleries. */
export function yard(f, h, P) { const { p, n, hs } = P; return { wall: 'stucco', color: h.pick(p, 'back', [0xc9b48c, 0xbfb39a, 0xc4a583, 0xb5b2a2]), trim: 0xb9b0a0, frame: h.pick(p, 'gallery', [0x4d6b55, 0xcfc8b6, 0x5b4030]), dirt: .8, floors: hs.map((H, i) => ({ h: H, n, sills: i > 0, band: i > 0 ? .14 : 0, win: { w: Math.min(P.B - .35, 2.4), h: Math.min(2, H - 1), sill: .85, cols: 4, rows: 2, fw: .05, depth: .16 } })) }; }

const COAT = [0xb8a382, 0xd0c7b2, 0xad9778, 0xb89c8c, 0xa1a496, 0xc6bba2, 0xb3a390, 0xb3afa4, 0xccc5b6, 0xa88876];
const own = (f, h) => { const P = plan(f, h, { bay: [2.6, 3], G: [4.6, 5.3], first: 3.9, upper: 3.4, attic: 2.95, par: .8 }), p = P.p; P.leaf = h.pick(p, 'leaf', [0x4a3222, 0x3a2a20, 0x2f3f34, 0x5a3d28]); P.arch = h.pick(p, 'arch', ['square', 'segment', 'arch', 'square']); P.sg = p.mat !== 'stone' && h.chance(p, 'sgraffito', .3); return P; };
export function layout(f, h) {
  const P = own(f, h), { p, n, hs, b, last, ww } = P; if (!P.open) return yard(f, h, P); const stone = h.mix(h.pick(p, 'stone', STONE), 0x85765f, h.range(p, 'soot', .4, .95)), coat = p.color ?? (p.mat === 'stone' ? h.pick(p, 'ashlar', STONE) : h.pick(p, 'coat', COAT)), lines = p.mat !== 'stone' && h.chance(p, 'lines', .3);
  const up = hs.slice(b).map((H, i) => ({ h: H, n, sills: false, band: i === 0 ? .26 : h.chance(p, 'strings', .4) ? .12 : 0, rust: lines ? .42 : 0, trimW: h.pick(p, 'frame', [0, .14, .18]), head: h.chance(p, 'heads', .5) ? 'stone' : 'none', headH: .22, win: { w: ww, h: Math.min(2.65 - .06 * i, H - .62), sill: .03, cols: 2, rows: 3, fw: .07, depth: .28 } }));
  return { wall: p.mat === 'stone' ? 'stone' : 'stucco', color: coat, trim: h.mix(stone, 0xd6c8ac, .5), frame: h.pick(p, 'timber', TIMBER), dirt: h.range(p, 'dirt', .35, .8), cornice: { top: P.par - .3, h: .42 }, floors: [...street(f, h, P, { stone, arch: P.arch, rust: h.chance(p, 'courses', .5) ? .42 : 0 }), ...up] };
}
export function dress(f, h) {
  const P = own(f, h), { p, n, B, b, hs } = P, F = f.L.floors; crown(f, P, { size: .95, blocks: h.pick(p, 'blocks', ['modillion', 'dentil', 'modillion']) }); if (!P.open || !n) return;
  base(f, h, P, { arch: P.arch, key: h.chance(p, 'key', .5) ? 1 : 0 }); const kind = h.pick(p, 'iron', ['plain', 'plain', 'belly', 'scroll']), slab = h.pick(p, 'slab', ['stone', 'stone', 'iron']), D = h.range(p, 'deep', .5, .66);
  windows(f, h, P, { blind: h.pick(p, 'blind', BLIND), how: h.chance(p, 'llibret', .3) ? 'leaf' : 'roll', long: k => k === 0 ? 1 : 0, balcony: k => ({ d: k ? Math.max(.34, D - .07 * k) : .8, kind, slab, brk: slab, br: k ? 2 : n + 1 }) });
  for (const q of F) if (q.i > b && q.band) f.band('string', q.y - .16, { size: .6 }); if (F[b]) f.band('string', F[b].y - .34, { far: true });
  const shelf = h.pick(p, 'shelf', ['none', 'head', 'lintel']); if (shelf !== 'none') f.each(o => f.put('bcn_carving', o.x, o.y + o.h + .02, { o: { w: o.w + .45, h: .24, kind: o.floor === b || h.chance(p, 'all', .4) ? shelf : 'lintel', s: p.seed % 3 } }), { from: b, to: b + 2 });
  if (P.sg && B - P.ww > 1.2) for (const q of F) if (q.i >= b) for (let i = 1; i < n; i++) f.put('bcn_carving', i * B, q.y + .55, { color: h.tone(f.L.color, .72), o: { w: Math.min(.8, B - P.ww - .75), h: q.h - 1.1, kind: 'panel' } });
}
