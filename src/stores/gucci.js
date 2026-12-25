// Gucci, Passeig de Gràcia 76: dark bronze and glass, gold letters, green velvet behind the bags, a green, red and green band.
import { flagship, dummies, bags } from './_flagship.js';
export const meta = { id: 'gucci', name: 'Gucci', names: [], at: [[41.393757, 2.163424, 227]], width: [8, 14], floors: 1, source: 'general knowledge; letters set in a Roman face' };
export const build = (k, detail, o) => flagship(k, detail, o, 'gucci', {
  wall: 0x3a342c, slot: 'metal', pier: .35, bay: 3.2, frame: 0x9a7a44, frameSlot: 'gold', t: .06, foot: .35, signH: .72, board: 0x1c1a17, room: { wall: 0x24483a, back: 0x2f5a48, floor: 0x7a5f44, ceil: 0xd8c8a4 }, lamp: 0xe8c88c,
  show: (s, x, w, h, i, foot, z) => { (i % 2 ? bags({ colors: [0x6a3a22, 0xb89a6a, 0x1f4a34, 0x8a1f24], back: 0x2f5a48 }) : dummies({ n: 2, colors: [0x8a1f24, 0x1f4a34, 0xb89a6a, 0xd8b0b0, 0x2a2420], back: 0x7a2a34, plinth: 0x9a7a44 }))(s, x, w, h, i, foot, z); [0x1f5a3a, 0xa81f26, 0x1f5a3a].forEach((c, j) => s.room(s.k.box(w, .07, .02, c, x, foot + .035 + j * .07, z - .06))); },
  inside: (s, g) => { if (!s.far) { s.person(-1.3, -1.6, { coat: 0x17181c }); s.person(1.5, -1.5); } }, sign: (s, g) => { s.text('GUCCI', { x: g.xs[g.di], y: g.y, z: .12, h: .34, hex: '#d8b56a', font: "Granjon, Garamond, 'Times New Roman', serif", weight: 500, gap: .22, glow: 1, deep: .04 }); },
});
