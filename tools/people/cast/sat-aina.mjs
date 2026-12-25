// FINE. Aina Bosch, integration lead at Sateliot: made up, nobody in particular. Brown plait, sun-tanned, lab coat open over a navy polo.
import { labcoat } from '../fine/wardrobe.mjs';
export default { fine: true, as: 'ped_woman', seed: 407, tall: 1.69, body: { male: 0, age: 35, muscle: .62, weight: .34, face: { 'eyes/l-eye-scale-incr': .35, 'eyes/r-eye-scale-incr': .35, 'cheek/cheek-bones-incr': .4 } },
  skin: { tone: 0xc08a66, red: .55, age: .25, tired: .25, freckles: .5, lipK: .4 }, hairC: 0x4a3020, hairTip: 0x6e4c32, eyes: 0x5a4a2c, brows: { h: .038, arch: .05 }, lash: { len: .65, up: 74 }, rest: { smile: .12 },
  hair: { n: 540, kids: 6, lift: .008, sideLift: .006, mess: .25, clump: .35, gather: { at: [0, 7.25, -.38], tail: .26, plait: 1, n: 600, fat: .019, up: -.2 }, steps: 18, w: .0012, hairs: 6 },
  colours: { top: 0x1f2c50, jacket: 0xf0f0ee, bottom: 0x2c3038, shoes: 0x3a3a3e },
  wear: labcoat() };
