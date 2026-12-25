// MediaMarkt on Plaça de Catalunya: red band with white letters, glass below, walls of television sets.
import { flagship } from './_flagship.js';
export const meta = { id: 'mediamarkt', name: 'MediaMarkt', names: [], at: [[41.387273, 2.171874, 303]], width: [12, 20], floors: 1, source: 'general knowledge of the chain in 2026; the mark from Commons' };
export const build = (k, detail, o) => flagship(k, detail, o, 'mediamarkt', {
  wall: 0xbfbab0, pier: .3, bay: 3.6, frame: 0x2a2a2c, signH: .95, board: 0xd3171e, boardD: .16, room: { wall: 0xe8e8e6, back: 0x2a2a2c, floor: 0xa8a49c, ceil: 0xf4f4f2 }, lamp: 0xf2f2f0,
  show: (s, x, w, h, i, foot, z) => { const { box } = s.k; for (let r = 0; r < 2; r++) for (let j = 0; j < 2; j++) { const X = x + (j - .5) * w * .48, Y = foot + .75 + r * .95; s.room(box(w * .45, .8, .05, 0x141416, X, Y, z - .5)); s.add('signal', box(w * .43, .74, .012, [0x2a5a8a, 0x8a4a2a, 0x2f7a5a, 0x6a3a7a, 0x9a7a2a][(i * 4 + r * 2 + j) % 5], X, Y, z - .47)); } s.room(box(w * .9, .3, .5, 0xd3171e, x, foot + .15, z - .5)); },
  inside: (s, g) => { s.shelves(0, -2.25, s.W * .92, 2.3, { rows: 5, d: .3, wood: 0xd8d8d6, size: .3, colors: [0x2a2a2c, 0xe8e8e6, 0x2a4a8a, 0xc9282d, 0x8a8a8a] }); if (!s.far) for (let i = 0; i < 5; i++) s.person((i - 2) * s.W / 5.5, -1.5, i % 3 ? {} : { coat: 0xd3171e }); },
  sign: (s, g) => { s.logo('mediamarkt', { y: g.y, z: .18, h: Math.min(.72, s.W * .058), hex: '#ffffff', glow: 1 }); },
});
