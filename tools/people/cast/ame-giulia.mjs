// FINE. Giulia Ferri, sales lead for Italy at Amenitiz: made up, nobody in particular. Long dark ponytail, strong brows, gold hoops, navy jacket over a striped shirt.
import { suit, hoops, all } from '../fine/wardrobe.mjs';
export default { fine: true, as: 'ped_woman', seed: 404, tall: 1.67, body: { male: 0, age: 33, muscle: .48, weight: .46, face: { 'eyes/l-eye-scale-incr': .35, 'eyes/r-eye-scale-incr': .35, 'nose/nose-scale-vert-incr': .2, 'mouth/mouth-lowerlip-volume-incr': .4 } },
  skin: { tone: 0xcd9674, red: .5, age: .1, tired: .2, lips: 0xa84848, lipK: .8 }, hairC: 0x1e130e, eyes: 0x3a2618, brows: { h: .044, arch: .07, n: 700 }, lash: { len: .9, up: 100 }, rest: { smile: .26 },
  hair: { n: 560, kids: 6, lift: .007, sideLift: .005, mess: .1, clump: .3, gather: { at: [0, 7.95, -.3], tail: .32, n: 620, fat: .024, up: .3 }, steps: 14, w: .0014, hairs: 7 },
  colours: { top: 0xdfe6f2, jacket: 0x202a48, bottom: 0x202a48, shoes: 0x201a18, acc: 0xd0a040 },
  wear: all(suit({ pat: { kind: 'stripe', c: .6, size: .012 } }), hoops(.017)) };
