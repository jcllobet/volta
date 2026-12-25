// FINE. Pol Serrat, tech lead at Enginy: made up, nobody in particular. Buzz cut, moustache, one small earring, washed black hoodie.
import { hoodie, hoops, all } from '../fine/wardrobe.mjs';
export default { fine: true, as: 'ped_man', seed: 406, tall: 1.88, body: { male: 1, age: 29, muscle: .42, weight: .3, face: { 'cheek/cheek-volume-decr': .3, 'nose/nose-scale-vert-incr': .2 } },
  skin: { tone: 0xd4a084, red: .5, age: .1, tired: .45, shave: .3 }, hairC: 0x2a1d15, eyes: 0x4e5a3c, brows: { h: .044, arch: .03 }, beard: { style: 'moustache', len: .009, n: 1500, w: .0003, bed: .6 }, rest: { smile: .08 },
  hair: { n: 900, kids: 7, len: { top: .005, side: .003, back: .003 }, comb: [0, .5, -.5], mess: .3, clump: .1, recede: .25, w: .0005, hairs: 3, steps: 4, roots: .8 },
  colours: { top: 0x36373a, bottom: 0x4a4c50, shoes: 0xdedad0, acc: 0xc8c8cc }, stand: { L: 'coffee', R: 'coffee' },
  wear: all(hoodie({ wide: .03 }), hoops(.006, true)) };
