// The names over the shops: the real ones from public/data/shopnames.json, made-up Catalan ones where the map knows none.
// The sheet has room for 680 names and the town has thousands of shops. So one place on it serves several shops that lie far apart, and shows the one nearest the rider:
// a name is repainted long before it can be read, a few places a frame (paint), each with its own small copies for the distance, never the whole sheet.
import * as THREE from 'three';
import { hash, clamp } from '../data.js';
import { SIGN } from '../textures.js';
import { CHAIN, chain, chainOf, loadBrands } from './brands.js';
import { tradeOf } from './trades.js';

const N = SIGN.cols * SIGN.rows;
/** What each kind of business shows: what it sells, and pictures from the sheet of shops.js (room, furniture, display) to choose from. A kind that is missing here is left to the style. */
const KIND = {
  bar: ['cafe', 'bar bar none|bar bar table|cafe cafe table|cafe bar none'], restaurant: ['cafe', 'rest rest table|rest rest none|lounge rest table'], bakery: ['cafe', 'bakery cafe bake|bakery shop bake'], pharmacy: ['shelves', 'store goods none|salon goods none|wine goods none'], clothes: ['clothes', 'clothes cloth cloth|clothes cloth dress|clothes shop dress|clothes shop bags|clothes shop shoes'],
  supermarket: ['shelves', 'store goods veg|store goods none|store goods veg'], hairdresser: ['shelves', 'salon empty none|salon shop none'], bank: ['office', 'lobby office none'], hotel: ['office', 'lounge office none|lobby office none'], bookshop: ['shelves', 'books shop books|study shop books'], optician: ['shelves', 'salon shop frames|gallery shop frames'], phone: ['shelves', 'store shop media|gallery shop media'], office: ['office', 'lobby office cards|lobby office none|salon office none'],
  cafe: ['cafe', 'cafe cafe table|cafe cafe none|bakery cafe bake'], gym: ['office', 'lobby empty none'], tobacco: ['shelves', 'store goods none'],
  // finer kinds, for the made-up names only
  greens: ['shelves', 'store goods veg'], fish: ['shelves', 'store goods fish'], meat: ['shelves', 'store goods meat|store goods cheese'], wine: ['shelves', 'wine goods wine'], tools: ['shelves', 'store goods tools|store empty tools'], flowers: ['shelves', 'gallery empty flowers'], shoes: ['clothes', 'clothes shop shoes'], gifts: ['shelves', 'study shop antiques|gallery shop frames|wool shop media'], wool: ['shelves', 'wool shop dress'], laundry: ['shelves', 'store empty none|salon empty none'],
};
const FAMILY = 'Puig Ferrer Vila Soler Roca Serra Riera Bosch Camps Casals Mas Pujol Sala Torrent Valls Font Grau Rovira Miralles Prats Ribas Costa Vidal Esteve Martí Oliver Sabater Fuster Gual Llopis Planas Queralt Rius Segarra Trias Ventura Badia Comas Duran Farré García López Singh Ramírez Núñez Güell Batlle Colomer Domènech Gràcia Mercadé Noguera Parés Tarrés'.split(' '), GIVEN = 'Maria Pepet Núria Montse Jordi Quimet Manel Rosa Lluís Carme Toni Paco Josep Anna Mercè Ramon Pilar Cisco Neus Joan'.split(' ');
// F a family, G a first name; how common; kind
const MADE = 'Forn F|5|bakery,Fleca F|3|bakery,Pastisseria F|4|bakery,Farmàcia|5|pharmacy,Farmàcia F|4|pharmacy,Bar G|7|bar,Bar F|5|bar,Cafeteria F|3|bar,Granja G|2|bar,Bodega F|3|bar,Casa G|2|restaurant,Can F|3|restaurant,Restaurant F|4|restaurant,Queviures F|4|supermarket,Alimentació|3|supermarket,Supermercat|2|supermarket,Fruites i verdures|3|greens,Fruites F|2|greens,Peixateria F|1|fish,Carnisseria F|2|meat,Cansaladeria F|2|meat,Celler F|2|wine,Perruqueria G|5|hairdresser,Barberia F|2|hairdresser,Òptica F|3|optician,Llibreria F|3|bookshop,Papereria F|3|bookshop,Copisteria|1|bookshop,Modes F|3|clothes,Confeccions F|2|clothes,Roba d’infants|1|clothes,Sabateria F|3|shoes,Merceria F|2|wool,Llanes G|1|wool,Ferreteria F|3|tools,Pintures F|1|tools,Electrodomèstics F|1|phone,Telefonia|2|phone,Floristeria G|2|flowers,Joieria F|2|optician,Rellotgeria F|1|optician,Joguines F|1|gifts,Marcs i miralls|1|gifts,Antiguitats F|1|gifts,Basar|2|gifts,Herbolari G|1|gifts,Tintoreria F|2|laundry,Bugaderia|2|laundry,Finques F|3|office,Gestoria F|2|office,Assegurances F|2|office,Instal·lacions F|1|tools,Clínica dental|2|office,Acadèmia F|1|office'.split(',').flatMap(s => { const [n, k, kind] = s.split('|'); return Array(+k).fill([n, kind]); });
const made = (s, t) => { const [n, kind] = MADE[Math.floor(hash(s, 6 + t * 97) * MADE.length)]; return { kind, name: n.replace(/ F$/, () => ' ' + FAMILY[Math.floor(hash(s, 7 + t * 97) * FAMILY.length)]).replace(/ G$/, () => ' ' + GIVEN[Math.floor(hash(s, 8 + t * 97) * GIVEN.length)]) }; };

// ---------- the businesses of the map
const BIZ = 32, biz = { ready: true, n: 0, grid: new Map(), used: null, X: null, Z: null, K: null, name: null };
/** Fetches the businesses. The game asks only when the map is Barcelona's, so that nothing is missed when the file is not there. */
export async function loadNames(url = './data/shopnames.json') { biz.ready = false; await loadBrands(); try { const r = await fetch(url); if (!r.ok) throw new Error(r.status); useNames(await r.json()); } catch (e) { console.warn('Shops keep made-up names:', e.message); } biz.ready = true; }
export function useNames(d) { const n = biz.n = d.name.length; biz.X = Float32Array.from(d.x, v => v / 10); biz.Z = Float32Array.from(d.z, v => v / 10); biz.K = d.kind.map(k => d.kinds?.[k] ?? 'other'); biz.name = d.name; biz.used = new Uint8Array(n); biz.grid.clear(); for (let i = 0; i < n; i++) { const k = Math.floor(biz.X[i] / BIZ) * 8192 + Math.floor(biz.Z[i] / BIZ); if (!biz.grid.has(k)) biz.grid.set(k, []); biz.grid.get(k).push(i); } }
export const namesReady = () => biz.ready;
const round = (x, z, r, fn) => { if (!biz.n) return; for (let i = Math.floor((x - r) / BIZ); i <= Math.floor((x + r) / BIZ); i++) for (let j = Math.floor((z - r) / BIZ); j <= Math.floor((z + r) / BIZ); j++) for (const b of biz.grid.get(i * 8192 + j) || []) fn(b); };
/** Does a business stand inside this footprint (n corners), or on its doorstep? */
export function hasBusiness(P, n) {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < n; i++) { x0 = Math.min(x0, P[i * 2]); x1 = Math.max(x1, P[i * 2]); z0 = Math.min(z0, P[i * 2 + 1]); z1 = Math.max(z1, P[i * 2 + 1]); } let hit = false;
  round((x0 + x1) / 2, (z0 + z1) / 2, Math.max(x1 - x0, z1 - z0) / 2 + 1, b => { if (hit) return; const x = biz.X[b], z = biz.Z[b]; let c = false; for (let i = 0, j = n - 1; i < n; j = i++) { const ax = P[i * 2], az = P[i * 2 + 1], bx = P[j * 2], bz = P[j * 2 + 1]; if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) c = !c; } if (c) hit = true; }); return hit;
}
/** The business behind unit i of a front: one that stands between its two ends, in this plot, as near the unit as may be, and that no other door has taken. */
const O = {}, OFF = { office: 3, other: .6, hotel: 1.5 }, away = (g, x, z) => { let d = 1e9; for (let i = 2; i < g.pts.length; i += 2) { const ax = g.pts[i - 2], az = g.pts[i - 1], dx = g.pts[i] - ax, dz = g.pts[i + 1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); d = Math.min(d, Math.hypot(ax + dx * t - x, az + dz * t - z)); } return d; }; // offices are often upstairs: a shop goes before them, and a chain before all
const real = (f, X) => {
  let best = -1, bs = 1e9; const deep = Math.min(30, (f.plot.D ?? 12) + 1); f.at(X, O); const { x, z, tx, tz, nx, nz } = O;
  round(x, z, Math.max(f.W, deep), b => { if (biz.used[b]) return; const bx = biz.X[b], bz = biz.Z[b], dx = bx - x, dz = bz - z, t = dx * tx + dz * tz, out = dx * nx + dz * nz; if (X + t < -1 || X + t > f.W + 1 || out > 4 || out < (f.plot.corner && !f.sides ? -Math.min(deep, 10) : -deep)) return; const s = Math.abs(t) + .4 * Math.abs(out) + (OFF[biz.K[b]] || 0) - (known(biz.name[b]) ? 3 : 0); if (s >= bs) return; if (f.sides?.length) { const d = away(f, bx, bz); if (f.sides.some(g => g !== f && g.e >= 0 && away(g, bx, bz) < d - .8)) return; } bs = s; best = b; });
  if (best >= 0) { biz.used[best] = 1; O.t = X + (biz.X[best] - x) * tx + (biz.Z[best] - z) * tz; } return best; }, fame = new Map(), known = n => { let v = fame.get(n); if (v === undefined) { if (fame.size > 20000) fame.clear(); fame.set(n, v = chainOf(n) >= 0); } return v; };

// ---------- which place on the sheet a shop gets
const CELL = 256, users = Array.from({ length: N }, () => []), cells = new Map(), called = new Map(), near = new Float32Array(N), UNITS = new WeakMap(); let turn = 0; export const stats = { shops: 0, real: 0, closest: 1e9, painted: 0, worstMs: 0 };
const around = (x, z, fn) => { const a = Math.floor(x / CELL), b = Math.floor(z / CELL); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const u of cells.get((a + i) * 8192 + b + j) || []) fn(u); };
function place(u) { // a shop of the same name shares its place; else the place whose nearest other shop is farthest away
  const far = (s, skip) => { let d = 1e9; for (const v of users[s]) if (v.name !== skip) d = Math.min(d, Math.hypot(v.x - u.x, v.z - u.z)); return d; }; let best = -1, bd = 0; for (const v of called.get(u.name) || []) { const d = far(v.slot, u.name); if (d > 260 && d > bd) { bd = d; best = v.slot; } }
  if (best < 0) { near.fill(1e9); around(u.x, u.z, v => { const d = Math.hypot(v.x - u.x, v.z - u.z); if (d < near[v.slot]) near[v.slot] = d; }); for (let i = 0; i < N; i++) { const s = (turn + i) % N; if (near[s] > bd) { bd = near[s]; best = s; } } turn = (best + 1) % N; stats.closest = Math.min(stats.closest, bd); }
  u.slot = best; users[best].push(u); const k = Math.floor(u.x / CELL) * 8192 + Math.floor(u.z / CELL); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(u); if (!called.has(u.name)) called.set(u.name, []); called.get(u.name).push(u); stats.shops++; last = null; return u;
}
/** The name over shop i of a front, as its number on the sheet. Asked once per front while loading, then remembered, so near and far agree. p.named: what the map calls the house itself. */
export function sign(f, i = 0) {
  let m = UNITS.get(f.plot); if (!m) UNITS.set(f.plot, m = new Map()); const key = `${i} ${f.pts[0].toFixed(1)} ${f.pts[1].toFixed(1)}`; if (m.has(key)) return m.get(key).slot; const X = clamp((i + .5) * 6, Math.min(1, f.W / 2), Math.max(f.W - 1, f.W / 2)); let u;
  if (f.plot.named && !i && !m.size) u = { name: f.plot.named, kind: f.plot.use === 'pub' ? 'bar' : 'other' }; else { const b = real(f, X); if (b >= 0) { u = { name: biz.name[b], kind: biz.K[b], real: true, t: O.t }; stats.real++; } }
  f.at(X, O); const { x, z } = O; if (!u) for (let t = 0; t < 12; t++) { u = made(f.seed + i * 131, t); const r = / /.test(u.name) ? 300 : 90; if (!(called.get(u.name) || []).some(v => Math.hypot(v.x - x, v.z - z) < r)) break; } // no made-up name comes twice within sight
  u.x = x; u.z = z; const t = u.kind === 'other' && f.plot.named ? null : tradeOf(u.name, u.kind), c = t?.id === 'emblem' ? -1 : chainOf(u.name, hash(f.seed, 641 + i)); if (c >= 0) { u.slot = c; u.kind = chain(c).kind; } else { u.trade = t; place(u); } /* a chain has its own letters and needs no place on the sheet */ m.set(key, u); return u.slot;
}
/** The shop with this number on this plot: { name, kind, trade, x, z }. */
export const unit = (p, slot) => { for (const u of UNITS.get(p)?.values() || []) if (u.slot === slot) return u; };
/** What a kind of business sells and shows: { sells, rooms } or undefined. */
export const goods = kind => { const k = KIND[kind]; return k && { sells: k[0], rooms: k[1] }; };
/** What the shop with this number on this plot sells and shows: { sells, rooms } or undefined if the style may choose. */
export function trade(p, slot) { for (const u of UNITS.get(p)?.values() || []) if (u.slot === slot) { const k = KIND[u.kind]; return k && { sells: k[0], rooms: k[1] }; } }
/** The businesses that open onto front f: [{ b, t (metres from its left), rank }], the most likely shops first. Asked once and remembered. */
export function callers(f) {
  let m = UNITS.get(f.plot); if (!m) UNITS.set(f.plot, m = new Map()); const key = `c ${f.pts[0].toFixed(1)} ${f.pts[1].toFixed(1)} ${f.W.toFixed(1)}`; if (m.has(key)) return m.get(key); const C = [], n = f.S.length; f.at(f.W / 2, O); const { x, z } = O, deep = Math.min(30, (f.plot.D ?? 12) + 1);
  round(x, z, f.W / 2 + deep, b => { if (biz.used[b]) return; const bx = biz.X[b], bz = biz.Z[b]; let best = null; for (let i = 1; i < n; i++) { const ax = f.pts[i * 2 - 2], az = f.pts[i * 2 - 1], l = f.S[i] - f.S[i - 1] || 1, tx = (f.pts[i * 2] - ax) / l, tz = (f.pts[i * 2 + 1] - az) / l, t = (bx - ax) * tx + (bz - az) * tz, out = -(bx - ax) * tz + (bz - az) * tx; if (t < -1 || t > l + 1 || out > 5 || out < -deep) continue; if (!best || Math.abs(out) < best.d) best = { d: Math.abs(out), t: f.S[i - 1] + clamp(t, 0, l) }; }
    if (!best) return; if (f.sides?.length) { const d = away(f, bx, bz); if (f.sides.some(g => g !== f && g.e >= 0 && away(g, bx, bz) < d - .8)) return; } C.push({ b, t: best.t, rank: (known(biz.name[b]) ? 0 : 4) + (OFF[biz.K[b]] || 0) * 3 + best.d * .12 }); });
  C.sort((a, b) => a.rank - b.rank); C.key = key; C.taken = null; m.set(key, C); return C;
}
/** Lets n of them have a door on this front: units { name, kind, slot, trade, t, x, z } from left to right. The others stay free for another front. */
export function admit(f, n) {
  const C = callers(f); if (C.taken) return C.taken; const m = UNITS.get(f.plot), L = []; for (const c of C) { if (L.length >= n) break; if (biz.used[c.b]) continue; biz.used[c.b] = 1; f.at(clamp(c.t, .01, f.W - .01), O); const u = { name: biz.name[c.b], kind: biz.K[c.b], real: true, t: c.t, x: O.x, z: O.z, no: c.b }; u.trade = tradeOf(u.name, u.kind); const k = u.trade?.id === 'emblem' ? -1 : chainOf(u.name, hash(f.seed, 641 + c.b % 97)); if (k >= 0) { u.slot = k; u.kind = chain(k).kind; u.trade = null; } else place(u); L.push(u); stats.real++; m.set(`${C.key} ${c.b}`, u); }
  return C.taken = L.sort((a, b) => a.t - b.t);
}
/** The name over opening i of a front whose layout is L. */
export const shopName = (f, L, i) => L.floors[0].openings?.[i]?.unit?.name;
/** For tests: the shops of a plot; how many businesses the map has inside the ride area, how many of them hang over a door. */
export const unitsOf = p => [...new Set(UNITS.get(p)?.values() || [])].filter(u => u.name), bizCount = () => { let n = 0, used = 0; for (let i = 0; i < biz.n; i++) if (biz.X[i] > -2927 && biz.X[i] < 2927 && biz.Z[i] > -3109 && biz.Z[i] < 2276) { n++; if (biz.used[i]) used++; } return { n, used }; };
/** The names a plot carries, for tests. */
export const namesOf = p => [...UNITS.get(p)?.values() || []].map(u => u.name);

// ---------- painting
const W = 512, H = 48, FONT = [['700', '"Helvetica Neue", Arial, sans-serif', 35], ['800', '"Avenir Next Condensed", "Arial Narrow", sans-serif', 39], ['400', '"Arial Rounded MT Bold", Arial, sans-serif', 34], ['600', '"Gill Sans", "Gill Sans MT", sans-serif', 38], ['700', 'Futura, "Century Gothic", sans-serif', 33], ['700', 'Verdana, sans-serif', 31], ['900', '"Arial Black", Arial, sans-serif', 30]], OLD = ['600', 'Georgia, serif', 38]; let g, tex, shown = [], queue = [], last = null, frame = -1, hurry = false;
const levels = [0, 1, 2, 3, 4].map(l => { const t = new THREE.DataTexture(new Uint8Array((W >> l) * (H >> l)), W >> l, H >> l, THREE.RedFormat); return t; }), spot = new THREE.Vector2();
/** Writes one name into the small canvas. A long one gets smaller letters, then loses its last words; it is never squeezed. */
function write(name) {
  g ??= Object.assign(document.createElement('canvas'), { width: W, height: H }).getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); if (!name) return; let k = 7; for (let i = 0; i < name.length; i++) k = (k * 31 + name.charCodeAt(i)) & 0xffff; const [w, fam, px] = tradeOf(name, '')?.id === 'emblem' ? OLD : FONT[k % FONT.length]; let s = (k >> 3) % 2 ? name.toUpperCase() : name; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const fit = min => { g.font = `${w} ${px}px ${fam}`; const q = Math.min(px, Math.floor(px * 484 / g.measureText(s).width)); g.font = `${w} ${Math.max(q, min)}px ${fam}`; return q >= min; }; while (!fit(21) && /\s/.test(s)) s = s.replace(/[\s,.&–-]+\S*$/, '').replace(/\s+(de|del|dels|la|el|les|els|i|y|a|en|amb|the|and|d[’'])$/i, ''); fit(12); g.fillText(s, W / 2, H / 2 + 1);
}
function put(renderer, slot, name) {
  write(name); const d = g.getImageData(0, 0, W, H).data, a = levels[0].image.data; for (let i = 0; i < a.length; i++) a[i] = d[i * 4]; for (let l = 1; l < 5; l++) { const s = levels[l - 1].image.data, t = levels[l].image.data, w = W >> l, h = H >> l; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w * 2 + x) * 2; t[y * w + x] = (s[i] + s[i + 1] + s[i + w * 2] + s[i + w * 2 + 1] + 2) >> 2; } }
  for (let l = 0; l < 5; l++) renderer.copyTextureToTexture(levels[l], tex, null, spot.set((slot % SIGN.cols) * (W >> l), Math.floor(slot / SIGN.cols) * (H >> l)), 0, l); shown[slot].name = name; stats.painted++;
}
/** The sheet to write on. */
export function startNames(t) { tex = t; shown = Array.from({ length: N }, () => ({ name: null, d: 1e9 })); last = null; queue = []; for (const L of users) L.length = 0; cells.clear(); called.clear(); }
/** Where the rider is: finds the places whose nearest shop has another name than the one they show. */
export function followNames(x, z) {
  if (!tex || last && Math.hypot(last[0] - x, last[1] - z) < 5) return; hurry = !last || hurry && queue.length > 0 || Math.hypot(last[0] - x, last[1] - z) > 60; last = [x, z]; queue = [];
  for (let s = 0; s < N; s++) { let b = null, d = 1e9, e = 1e9; const now = shown[s].name; for (const u of users[s]) { const q = Math.hypot(u.x - x, u.z - z); if (q < d) { d = q; b = u; } if (u.name === now && q < e) e = q; } if (b && b.name !== now && d < e - 12) queue.push([d, s, b.name]); } queue.sort((a, b) => b[0] - a[0]);
}
/** Called while a frame is drawn. Riding along, two names and half a millisecond at most; after a jump to another place it may take three milliseconds, nearest first. all: everything at once, for pictures. */
export function paintNames(renderer, all = false) {
  if (stats.off || !queue.length || !all && renderer.info.render.frame === frame) return; frame = renderer.info.render.frame; const t = performance.now(); let n = 0; while (queue.length && (all || n < (hurry ? 24 : 2) && performance.now() - t < (hurry ? 3 : .5))) { const [d, s, name] = queue.pop(); if (shown[s].name !== null && !hurry) stats.nearest = Math.min(stats.nearest ?? 1e9, d); put(renderer, s, name); n++; } if (!all) { const ms = performance.now() - t; stats.worstMs = Math.max(stats.worstMs, ms); stats.log?.push(ms); }
}
