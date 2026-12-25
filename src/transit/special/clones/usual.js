// The skeleton that most stations of the network share: platforms beside or between two tracks under a flat roof, lamps over the rim, the name band, cabinet, benches. What makes a station itself comes in as options, or is added to the room before it is closed.
import { Stage, dice, LETTERS } from './stage.js';

/**
 * o: { h: height of the roof, deck, under (for Stage), rows [[u or -(metres from the wall), y, power], ...], amb, mirror, wall(s, a, pieces): draws the wall for [[z0, z1], ...] from 0 to at; at, band {} or null, above: finish over the band, roof(s, st) or finish, beams, wire: height, bed, bedColor,
 *      across: finish of a wall beyond a track without platform, ends: finish, info(a) -> { z, ... } or null, benches(a) -> [[z0, z1, {}], ...], posters(a) -> [[z, i, {}], ...], hoses(a), bins(a), signs(a) -> [[z, r, r2], ...], screens(a) -> [z, ...], tray: colour }
 * Gives { st, R }; then add, and `await close(st)`.
 */
export function usual(K, S, P, cut, o = {}) {
  const st = new Stage(K, S, P, cut), { half } = st, H = o.h || 4.4, at = o.at ?? 2.3, sheet = S.sheet, black = o.black ?? st.mat('concrete', '#121213', { size: [0, 0] }), dark = st.mat('paint', '#1b1c1d', { gloss: .25 }), X = st.sides.flatMap(a => a.wall ? [st.X(a, a.W)] : []), lo = Math.min(...P.tracks) - st.rim - .75, hi = Math.max(...P.tracks) + st.rim + .75, X0 = Math.min(lo, ...X), X1 = Math.max(hi, ...X);
  const xl = st.sides.some(a => a.wall && a.d < 0) ? X0 : lo, xr = st.sides.some(a => a.wall && a.d > 0) ? X1 : hi, rowsOf = a => (o.rows || (a.wall ? [[.62, 2.95, -2.4], [-.24, 2.86, -1.05]] : [[.75, 2.9, -2.1]])).filter(r => a.wall || r[0] > 0).map(([u, y, p, w]) => [st.X(a, u < 0 ? a.W + u : u), y, -half + .3, half - .3, p, w ?? .05]);
  const R = st.room({ x0: xl, x1: xr, h: H, tubes: st.sides.flatMap(rowsOf), amb: o.amb || [.03, .03, .03], room: o.mirror || [[.015, .015, .015], [.16, .155, .145], [.02, .02, .02]] }), top = () => H; Object.assign(st, { R, H, xl, xr, black, dark, top });
  for (const a of st.sides) {
    const info = a.wall && o.info?.(a), mod = info ? [[info.z - info.l / 2, info.z + info.l / 2]] : []; a.mod = mod;
    if (a.wall) { R.solid(s => { o.wall?.(s, a, st.left(a, -half, half, mod), st); st.skin(s, a, [[a.W + .01, at - .02], [a.W + .01, H]], -half, half, o.above ?? black); }); if (o.band !== null) st.band(R, a, { at: [a.W - (o.band?.out ?? .12), at], thick: o.band?.out ?? .12, ...o.band }); if (info) st.info(R, a, info.z, info); }
    R.solid(s => { st.deck(s, a, o.deck || {}); st.under(s, a, o.under || {}); rowsOf(a).forEach(([x, y], i) => st.tray(s, x, y, -half + .3, half - .3, { w: i ? .07 : o.trayWide || .12, color: i ? '#161718' : o.tray || '#4b4d4d', hang: i ? null : top })); });
    for (const [z0, z1, b] of o.benches?.(a) || []) if (!mod.some(m => m[0] < z1 && m[1] > z0)) st.bench(R, a, z0, z1, { ...o.bench, ...b }); for (const [z, i, b] of o.posters?.(a) || []) if (!mod.some(m => m[0] < z + 1.1 && m[1] > z - 1.1)) st.poster(R, a, z, i, b);
    for (const z of o.hoses?.(a) || []) st.hose(R, a, z); for (const z of o.bins?.(a) || []) st.bin(R, a, z); for (const [z, r, r2, w] of o.signs?.(a) || []) st.sign(R, st.X(a, o.signAt ?? Math.min(1.9, a.W * .55)), 2.5, z, r, r2 ?? null, w || 1.9, .27, top); const sc = o.screens?.(a); if (sc?.length) st.screens(R, a, sc.map(z => [st.X(a, 1.5), 2.52, z]), top);
  }
  R.solid(s => { if (typeof o.roof === 'function') o.roof(s, st); else s.ceil(xl, -half, xr, half, H, o.roof ?? black); if (o.beams !== 0) for (let z = -half + 1; z < half; z += o.beams || 4.1) s.box(xl, H - .3, z - .17, xr, H, z + .17, dark, 'Y'); for (const x of P.tracks) st.wire(s, x, top, { y: Math.min(o.wire || 3.25, H - .2), every: 7.5 }); });
  R.solid(s => { const f = o.across ?? black; if (xl === lo) { st.skin(s, null, [[lo, H], [lo, -1.34]], -half, half, f); } if (xr === hi) st.skin(s, null, [[hi, -1.34], [hi, H]], -half, half, f); st.rails(s, { x0: Math.min(...P.tracks) - st.rim - .75, x1: Math.max(...P.tracks) + st.rim + .75, bed: o.bed || 'ballast', color: o.bedColor }); });
  // both ends: walls over the platforms with the ways of the halls, dark arches for the trains
  R.solid(s => { const f = o.ends ?? black, wide = P.tracks.length > 1 ? Math.abs(P.tracks[1] - P.tracks[0]) : 0, near = wide && wide < 5, ry = Math.min(2.1, H - 1.75); for (const e of [-1, 1]) { for (const a of st.sides) { st.end(s, a, e, f, { y1: Math.min(H, 3), u1: a.wall ? a.W + .02 : a.W }); st.end(s, a, e, black, { y1: H, y0: Math.min(H, 3), u1: a.wall ? a.W + .02 : a.W }); }
    if (near) st.mouth(s, e, P.tracks[0] - st.rim, P.tracks[1] + st.rim, H, black, [{ x: (P.tracks[0] + P.tracks[1]) / 2, r: wide / 2 + 1.44, ys: 1.5, ry }]); else for (const t of P.tracks) { const left = st.sides.some(a => Math.abs(a.rim + st.rim - t) < .1), right = st.sides.some(a => Math.abs(a.rim - st.rim - t) < .1); st.mouth(s, e, left ? t - st.rim : t - st.rim - .75, right ? t + st.rim : t + st.rim + .75, H, black, [{ x: t, r: 1.42, ys: 1.7, ry: Math.min(1.7, H - 1.95) }]); } } });
  return { st, R };
}
export async function close(st, o) { st.walk(o); await st.done(); }
export { dice, LETTERS };
