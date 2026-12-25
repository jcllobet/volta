// Louis Vuitton, Passeig de Gràcia 80: a stone front with bronze frames, letters of brass, trunks and bags on stands before honey-coloured panels.
import { flagship, bags } from './_flagship.js';
export const meta = { id: 'vuitton', name: 'Louis Vuitton', names: [], at: [[41.393495, 2.162750, 47]], width: [8, 13], floors: 1, source: 'general knowledge of the chain in 2026; the mark from Commons' };
export const build = (k, detail, o) => flagship(k, detail, o, 'vuitton', {
  wall: 0xd2c7b2, slot: 'stone', pier: .6, bay: 3.2, frame: 0x8a6a3e, frameSlot: 'gold', t: .07, foot: .5, signH: .7, cap: 0xdcd2be, room: { wall: 0xc9a878, back: 0xb8905c, floor: 0xcfc0a6, ceil: 0xf0e6d2 }, lamp: 0xecd0a0,
  show: (s, x, w, h, i, foot, z) => { bags({ colors: [0x6a4428, 0x8a5c34, 0x3a261a, 0xc9a878], back: [0xd89a3a, 0xb8622a] })(s, x, w, h, i, foot, z); const { box } = s.k; for (let q = 0; q < 2; q++) { s.room(box(.7 - q * .1, .36, .42, 0x5a3a22, x + w * .3, foot + .18 + q * .37, z - .75)); s.add('gold', box(.72 - q * .1, .025, .43, 0xb8904a, x + w * .3, foot + .34 + q * .37, z - .75)); } },
  inside: (s, g) => { if (!s.far) { s.person(-1.2, -1.6, { coat: 0x17181c, legs: 0x17181c }); s.person(1.4, -1.5); } }, sign: (s, g) => { s.logo('vuitton', { x: 0, y: g.y, z: .05, h: Math.min(.32, s.W * .035), hex: '#7a5a2a', glow: .5 }); },
});
