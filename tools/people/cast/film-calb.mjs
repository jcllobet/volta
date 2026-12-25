// FINE. The bald man on whom the drop falls in the film: made up, nobody in particular. Sixty, round and pleased with the day, a grey moustache, a bald crown that shines, linen jacket.
import { suit } from '../fine/wardrobe.mjs';
export default { fine: true, as: 'ped_man', seed: 541, tall: 1.7, body: { male: 1, age: 60, muscle: .4, weight: .78, face: { 'head/head-round': .7, 'head/head-fat-incr': .3, 'cheek/cheek-volume-incr': .5, 'nose/nose-scale-horiz-incr': .4, 'nose/nose-scale-vert-incr': .2, 'ears/l-ear-scale-incr': .4, 'ears/r-ear-scale-incr': .4, 'eyes/l-eye-scale-incr': .25, 'eyes/r-eye-scale-incr': .25 } },
  skin: { tone: 0xdba58a, red: .75, age: .5, tired: .3, shave: .2 }, hairC: 0x55504a, eyes: 0x4a3a28, brows: { h: .046, arch: .05, n: 620 }, browC: 0x4a443e, beard: { style: 'moustache', len: .015, n: 2600, w: .0003, bed: .6, grey: .5 }, rest: { smile: .2 },
  hair: { n: 420, kids: 6, len: { top: .002, side: .022, back: .024 }, lift: .006, sideLift: .005, comb: [0, 0, 1], mess: .35, clump: .4, recede: 1, thinTop: 1, grey: .55, w: .0009, hairs: 5 },
  colours: { top: 0x9fb4c8, jacket: 0xcdb994, bottom: 0x5a5e66, shoes: 0x5a3a24 }, wear: suit() };
