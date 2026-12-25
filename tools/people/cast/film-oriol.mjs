// FINE. Oriol, who sits beside her in the film: made up, nobody in particular. Thirty-five, tired, kind: a small child at home, a grey-green cardigan, brown hair that has had no comb today.
import { over } from '../fine/wardrobe.mjs';
export default { fine: true, as: 'ped_man', seed: 527, tall: 1.8, body: { male: 1, age: 36, muscle: .4, weight: .52, face: { 'head/head-round': .45, 'cheek/cheek-volume-incr': .25, 'ears/l-ear-scale-incr': .35, 'ears/r-ear-scale-incr': .35, 'nose/nose-scale-horiz-incr': .25, 'eyes/l-eye-scale-incr': .3, 'eyes/r-eye-scale-incr': .3, 'mouth/mouth-angles-up': .25 } },
  skin: { tone: 0xd6a184, red: .6, age: .2, tired: .85, shave: .55, lipK: .35 }, hairC: 0x3a2417, hairTip: 0x5e3d28, eyes: 0x4f3420, brows: { h: .044, arch: .02 }, browC: 0x2e1d13, beard: { style: 'short', len: .003, n: 6000, w: .0002, bed: .4 }, rest: { smile: .1 },
  hair: { n: 800, kids: 7, len: { top: .085, side: .036, back: .042 }, lift: .018, sideLift: .007, quiff: .008, comb: [.35, .1, .7], curl: .22, turns: 14, mess: .7, clump: .45, recede: .15, w: .0012, hairs: 6 },
  colours: { top: 0xe6e2d8, jacket: 0x4c5a50, bottom: 0x2f3a4a, shoes: 0xdedad0 },
  wear: over({ knit: 1, fab: 'knit', open: .16, jeans: 1 }) };
