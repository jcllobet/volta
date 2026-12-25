// Fits out the shops on a ground floor: chains by their entry in public/data/brands.json, all others by their trade (trades.js).
// fitOut() settles paint, room and board while a house is laid out; CHAINS are the tools that put the mouldings on (they become methods of Front).
import { chain, wording, BOOK } from './brands.js';
import { unit, goods } from './names.js';
import { hash } from '../data.js';
import { letters, look } from './shops.js';
export { LOGOS } from './brands.js';

const pick = (L, r) => L[Math.floor(r * L.length) % L.length];
/** s: one shop of the ground floor q of front f, as its style left it. */
export function fitOut(s, f, q) {
  const i = q.shops.indexOf(s), r = k => hash(f.seed + i * 71, 660 + k); if (s.porch) return; if (s.cont) { const b = q.shops[i - 1]; if (b?.brand || b?.trade) { const door = s.door; Object.assign(s, b, { cont: true, door, sign: -1, no: b.no + 1 }); for (let j = i; q.shops[j]?.no; j--) q.shops[j].of = s.no; } return; }
  if (s.sign < 0) return; const u = unit(f.plot, s.sign), b = chain(s.sign); s.no = 1; s.of = 1;
  if (b) { const g = goods(b.kind) || goods('office'); Object.assign(s, { brand: b, sign: -1, paint: b.frame, ink: b.ink, sells: g.sells, rooms: b.rooms || g.rooms, stall: (b.x.s ?? 8) / 100, recess: .12, sty: 0 }); if (s.door === 'none') s.door = 'middle'; if (!q.shops.some(v => v.porch)) { s.fascia = Math.min(b.sign === 'b' ? .8 : .7, q.h * .19); s.top = Math.min(q.h - .14, 3.75 + .25 * r(1)); } return; }
  const t = u?.trade; if (!t || s.sells === 'shut') return; s.trade = t; const g = goods(t.sells) || goods(u.kind); if (g) { s.sells = g.sells; s.rooms = g.rooms; } if (t.wood || r(2) < .8) { s.paint = pick(t.paint, r(3)); s.ink = undefined; } s.stall = t.stall ?? s.stall; s.sty = pick(t.sty, r(4)); { const l = c => ((c & 255) / 255) ** 2.2, c = s.paint, L = l(c >> 16) * .3 + l(c >> 8) * .6 + l(c) * .1; s.ink ??= L > .22 ? 0x2a2a2a : s.sign & 1 ? 0xedc46b : 0xe8e6da; }
}

export const CHAINS = {
  /** A chain or a known trade in place of the style's own shopfront. True if it was one. */
  fitted(s, i, q, o) {
    if (!s.brand && !s.trade || s.sells === 'shut') return false; const x = q.x0 + (i + .5) * q.bw, w = q.bw, t = s.trade, kind = t ? t.kind : 'plain'; (this.done ??= new Set()).add(i); this.put('shopfront', x, 0, { color: s.paint, far: true, o: { w, top: s.top, fascia: s.fascia, stall: s.stall, door: s.door, kind } });
    if (t) { const sty = letters(look(s, this, i)), bw = Math.min(w * (w < 5.5 ? .64 : .76), s.fascia * 9.2); if (sty === 2 || sty === 3) this.put('fascialamp', x, s.top + (kind === 'old' ? .11 : .05), { color: 0xffffff, o: { w: bw, n: 4, old: kind === 'old' ? 1 : 0 } }); this.sign(x, s.top - s.fascia * .9, bw, s.fascia * .8, s.sign + sty * 1024, s.paint, { z: kind === 'old' ? .125 : .095 }); if (t.wood) this.put('woodfront', x, 0, { color: s.paint, far: true, o: { w, top: s.top - s.fascia, stall: s.stall } }); }
    return true;
  },
  /** After the style has dressed the front: boards, logos, blade signs, awnings, posters, and what stands outside. */
  outfit() {
    const q = this.L.floors[0], S = q?.shops, done = this.done; this.done = undefined; if (!S || this.y0 > .5) return;
    S.forEach((s, i) => {
      if (s.porch || !s.brand && !s.trade || s.sells === 'shut') return; const x = q.x0 + (i + .5) * q.bw, own = done?.has(i), stone = S.some(v => v.porch) || !own, w = stone ? Math.min(q.bw - .5, 2.6) : q.bw, z = stone ? .15 : .09, r = k => hash(this.seed + i * 37, 690 + k), glass = s.top - s.fascia, mid = s.no === Math.ceil(s.of / 2), tight = this.pave < 1.6;
      if (s.brand) { const b = s.brand; this.board(b, x, w, glass, s.fascia, z, mid || b.sign === 'b' && s.of < 3);
        if (mid) { if (b.x.k !== undefined && (r(1) < .8 || b.kind === 'bank') || b.x.x) this.blade(b, x + (r(2) < .5 ? -1 : 1) * (q.bw / 2 - .05), Math.max(2.75, s.top + .1)); }
        if (b.x.v !== undefined) this.put('film', x, 0, { color: b.x.v, far: true, z: stone ? .02 : .012, o: { w: w - (stone ? .1 : .52), y: .95, h: .3, door: s.door } }); if (b.x.a !== undefined && !tight) this.put('awning', x, glass - .02, { z: z + .02, far: true, color: b.x.a, o: { w: w - .2, d: 1.1, drop: Math.min(.45, Math.max(.05, glass - 2.62)), stripes: 0 } });
        if (b.x.c !== undefined && r(3) < .75) { const side = s.door === 'left' ? 1 : s.door === 'right' ? -1 : r(4) < .5 ? -1 : 1, W = Math.min(.8, w * .2); if (w > 2.8) this.logo(x + side * (w / 2 - W / 2 - .42), 1.75, W, W * 1.42, wording(b)[0].cell, 3, b.x.c, { z: z - .06, fix: true }); }
      } else { const t = s.trade; if (t.aw && r(5) < t.aw[1] && !tight && glass > 2.7) this.put('awning', x, glass - .02, { z: stone ? .17 : .12, far: true, color: pick(t.aw[0], r(6)), o: { w: w - .3, d: 1.05 + .35 * r(7), drop: Math.min(.5, glass - 2.62), stripes: r(8) < .4 ? 1 : 0 } });
        if (t.out && !tight && r(9) < (t.often ?? .85)) { const side = s.door === 'left' ? 1 : -1, W = s.door === 'middle' ? w / 2 - .85 : w - 1.9; if (W > .5) this.put('out_' + t.out, x + (s.door === 'none' ? 0 : side * (w / 2 - .25 - W / 2)), 0, { z: stone ? .1 : .06, color: s.paint, o: { w: Math.min(W, 3.2), k: Math.floor(r(10) * 6) } }); } }
    });
  },
  /** The board over a shop of chain b, x its middle, y and h its foot and height; with its logo unless blank. */
  board(b, x, w, y, h, z, logo = true) {
    const lit = b.sign === 'b', d = lit ? .13 : .035; this.put(lit ? 'signbox' : 'signboard', x, y + .02, { z, far: true, color: b.board, o: { w: w - .02, h: h - .04, d } }); if (!logo) return; const L = wording(b), gap = .3, a = L.reduce((s, p) => s + p.a, 0) + gap * (L.length - 1), H = Math.min(h * (lit ? .68 : .56), w * .84 / a, 4.4 / a); let X = x - a * H / 2; for (const p of L) { const k = p.a < 1.6 && L.length > 1 ? 1.18 : 1; this.logo(X + p.a * H / 2, y + h / 2, p.a * H * k, H * k, p.cell, lit ? 0 : b.sign === 'l' ? 1 : 2, b.board, { z: z + d + .012 }); X += (p.a + gap) * H; }
  },
  /** A logo on a flat card. style: see LOGOS in brands.js. y: its middle. */
  logo(x, y, w, h, cell, style, color, q = {}) { if (this.gaps?.some(g => y < (g[2] ?? 5.9) && x > g[0] - .05 && x < g[1] + .05)) return; this.list.push({ z: .1, far: true, ...q, id: 1, slot: 'logo', x, y: y - h / 2, w, h, index: cell + 512 * style, color }); },
  /** The lit sign that stands out from the wall, seen by those who come along the pavement; a chemist's is a cross. */
  blade(b, x, y) {
    if (x < .3) x = .3; if (x > this.W - .3) x = this.W - .3; if (b.x.x) { this.put('greencross', x, y + .12, { far: true, stay: true, o: {} }); if (!this.simple) this.list.push({ id: 1, slot: 'cross', x, y: y + .12, w: .86, h: .86, z: .14 + .47, turn: Math.PI / 2, off: .062, both: true, far: true, stay: true, color: 0xffffff }); return; }
    const c = wording(b)[0], tall = c.a < 1.6, w = tall ? .66 : .9, h = tall ? .66 : .42; this.put('bladebox', x, y, { color: b.x.k, far: true, stay: true, o: { w, h } }); const lw = Math.min(w * .82, h * .74 * c.a), lh = lw / c.a; this.logo(x, y + h / 2, lw, lh, c.cell, 0, b.x.k, { z: .16 + w / 2, turn: Math.PI / 2, off: .066, both: true, stay: true });
  },
};
