// Desigual, Rambla de Catalunya on the square: a white shop full of patchwork colours, and the name written backwards, as the house has done since 2019.
import { flagship, dummies, people } from './_flagship.js';
export const meta = { id: 'desigual', name: 'Desigual', names: [], at: [[41.387595, 2.168559, 189]], width: [9, 17], floors: 1, source: 'general knowledge (the turned logo of 2019); the mark: Commons, Desigual logo 2022.svg' };
export const build = (k, detail, o) => flagship(k, detail, o, 'desigual', {
  wall: 0xe9e7e2, pier: .4, bay: 3.4, frame: 0xf2f2f0, signH: .85, room: { wall: 0xf2f0ec, back: 0xf6f4f0, floor: 0xc9c4ba, ceil: 0xffffff }, lamp: 0xf0ead8,
  show: dummies({ n: 3, skin: 0x2a2a2c, colors: [0xd8322a, 0x2a6ab0, 0xe8b82a, 0x8a3a8a, 0x2a8a6a, 0xe87a9a, 0x1a1a1c], plinth: 0xffffff, back: [0xe8c23a, 0xd84a6a, 0x2a8ab0] }), inside: (s, g) => people(s, g, { colors: [0xd8322a, 0x2a6ab0, 0xe8b82a, 0x8a3a8a, 0x2a8a6a, 0xe87a9a] }),
  sign: (s, g) => { s.logo('desigual', { y: g.y, z: .05, h: .62, hex: '#121212' }); },
});
