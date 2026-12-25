// Zara on Plaça de Catalunya and Passeig de Gràcia: smooth pale stone, very tall panes without posters, the joined black letters on the wall, few dummies far apart in calm colours.
import { flagship, dummies, people } from './_flagship.js';
export const meta = { id: 'zara', name: 'Zara', names: [], at: [[41.386581, 2.168830, 105], [41.389230, 2.169029, 227]], width: [9, 20], floors: 2, source: 'general knowledge of the chain in 2026; the mark from Commons' };
export const build = (k, detail, o) => flagship(k, detail, o, 'zara', {
  wall: 0xc8c2b5, pier: .55, bay: 4.2, frame: 0x1c1c1d, t: .035, signH: 1.05, head: .2, cap: 0xd4cfc3, room: { wall: 0xd9d5cc, back: 0xe2ded5, floor: 0xb0a998, ceil: 0xf0ede6 },
  show: dummies({ n: 2, colors: [0x2a2623, 0xd8cdb8, 0x8a7a66, 0x5c5148, 0xefe9dd, 0x1a1a1c], skin: 0xd9d4c9, plinth: 0xcfc8ba }), inside: (s, g) => people(s, g, { colors: [0x2a2623, 0xcfc3ac, 0x8a7a66, 0xe6dfd0, 0x4a4f55] }),
  sign: (s, g) => { s.logo('zara', { x: g.xs[g.di], y: g.y, z: .05, h: .82, hex: '#141414' }); },
});
