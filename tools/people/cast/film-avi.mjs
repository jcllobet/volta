// FINE. The old man on La Rambla who shouts at the rider: made up, nobody in particular. Seventy-five, thin, white hair combed back, big brows, a brown cardigan over a shirt.
import { over } from '../fine/wardrobe.mjs';
export default { fine: true, as: 'ped_man', seed: 553, tall: 1.66, body: { male: 1, age: 76, muscle: .35, weight: .4, face: { 'head/head-rectangular': .4, 'nose/nose-scale-vert-incr': .5, 'nose/nose-scale-horiz-incr': .3, 'ears/l-ear-scale-incr': .7, 'ears/r-ear-scale-incr': .7, 'cheek/cheek-volume-decr': .4, 'chin/chin-prominent-incr': .3 } },
  skin: { tone: 0xcf9a7c, red: .7, age: .9, tired: .6, shave: .3 }, hairC: 0xcfccc6, hairTip: 0xe4e2dd, eyes: 0x3f4a52, brows: { h: .06, arch: .03, n: 760 }, browC: 0xb4b0a8, rest: { smile: -.05, frown: .15 },
  hair: { n: 560, kids: 6, len: { top: .06, side: .03, back: .035 }, lift: .012, sideLift: .006, comb: [0, .1, 1], mess: .4, clump: .5, recede: .7, grey: 0, w: .001, hairs: 5 },
  colours: { top: 0xe9e4d8, jacket: 0x5f4632, bottom: 0x3c3f45, shoes: 0x2a211b }, wear: over({ knit: 1, fab: 'knit', open: .12, crease: 1, shoe: 'shoe' }) };
