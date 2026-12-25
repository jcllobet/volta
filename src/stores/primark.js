// Primark on Plaça de Catalunya: a pale office front with wide glass on two floors, screens between the dummies, and the sky blue letters.
import { flagship, dummies, people } from './_flagship.js';
export const meta = { id: 'primark', name: 'Primark', names: [], at: [[41.385655, 2.170480, 303]], width: [14, 22], floors: 2, source: 'general knowledge of the chain in 2026; the mark from Commons' };
export const build = (k, detail, o) => flagship(k, detail, o, 'primark', {
  wall: 0xd6d2c8, pier: .5, bay: 4.4, frame: 0x3a3d40, t: .05, rows: [.62], signH: 1.0, room: { wall: 0xf0f0ee, back: 0xe8eef0, floor: 0xb8b4aa, ceil: 0xffffff }, lamp: 0xf0f0ea,
  show: (s, x, w, h, i, foot, z) => { dummies({ n: 3, colors: [0x2a8ab8, 0xe87a9a, 0x2a2a30, 0xe6d8b8, 0x8a9a5a, 0xc9402a], plinth: 0xe8e8e6 })(s, x, w, h, i, foot, z); if (h > 4) s.add('signal', s.k.box(w * .7, .85, .04, [0x1f6a86, 0x8a3a56, 0x7a6a2a][i % 3], x, h * .8, z - .5)); }, inside: (s, g) => people(s, g),
  sign: (s, g) => { s.logo('primark', { x: g.xs[g.di], y: g.y, z: .1, h: .85, hex: '#0095c8', glow: 1 }); },
});
