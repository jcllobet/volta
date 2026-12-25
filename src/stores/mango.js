// Mango, Passeig de Gràcia: the warm "New Med" look: lime-washed cream walls with rounded openings, pale oak frames, terracotta inside, thin black letters.
import { flagship, dummies, people } from './_flagship.js';
export const meta = { id: 'mango', name: 'Mango', names: [], at: [[41.390096, 2.167961, 227], [41.384911, 2.173250]], width: [7, 14], floors: 1, source: 'general knowledge of the chain in 2026; the mark from Commons' };
export const build = (k, detail, o) => flagship(k, detail, o, 'mango', {
  wall: 0xe3d8c4, pier: .45, bay: 3, rise: 'segment', frame: 0xb08a5c, frameSlot: 'timber', t: .06, signH: .62, room: { wall: 0xe0cfb4, back: 0xc98d68, floor: 0xb9805c, ceil: 0xf0e8d8 }, lamp: 0xe8cfa4,
  show: dummies({ colors: [0xd8c3a0, 0x8a4b2e, 0xe9e0cf, 0x5a3a2a, 0x2a2826], plinth: 0xc98d68 }), inside: (s, g) => people(s, g, { colors: [0xd8c3a0, 0x8a4b2e, 0xe9e0cf, 0x3a4650] }),
  sign: (s, g) => { s.logo('mango', { x: g.xs[g.di], y: g.y + .02, z: .04, h: .36, hex: '#17120e' }); },
});
