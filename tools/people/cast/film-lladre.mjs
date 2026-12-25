// FINE. The bag thief on La Rambla in the film: made up, nobody in particular. Twenty-four, thin, short dark hair, light stubble, a grey hooded jumper.
import { hoodie } from '../fine/wardrobe.mjs';
export default { fine: true, as: 'ped_man', seed: 571, tall: 1.77, body: { male: 1, age: 24, muscle: .42, weight: .28, face: { 'head/head-invertedtriangular': .4, 'nose/nose-scale-vert-incr': .3, 'cheek/cheek-volume-decr': .4 } },
  skin: { tone: 0xd2a288, red: .3, age: .05, tired: .4, shave: .4 }, hairC: 0x1c1512, eyes: 0x3a2a1c, brows: { h: .046, arch: .02, n: 700 },
  hair: { n: 700, kids: 6, len: { top: .03, side: .008, back: .01 }, lift: .012, sideLift: .004, comb: [0, .2, -.6], mess: .5, clump: .5, recede: .05, w: .0009, hairs: 5 },
  colours: { top: 0x5d6470, bottom: 0x2a2c33, shoes: 0xe6e2da }, wear: hoodie({ jeans: 1 }) };
