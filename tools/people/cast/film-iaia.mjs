// FINE. The grandmother asleep beside her in the metro: made up, nobody in particular. Seventy-four, white hair in a bun, small gold earrings, a plum cardigan over a cream blouse.
import { over, hoops, all } from '../fine/wardrobe.mjs';
export default { fine: true, plain: true, as: 'ped_woman', seed: 583, tall: 1.57, body: { male: 0, age: 68, muscle: .3, weight: .5, face: { 'cheek/cheek-volume-incr': .4, 'head/head-oval': .5, 'chin/chin-width-decr': .5, 'nose/nose-scale-horiz-decr': .35, 'mouth/mouth-scale-vert-incr': .2 } },
  skin: { tone: 0xecc4ac, red: .3, age: .8, tired: .1, rim: .06, shadow: 0xb8a48e, lips: 0xa65f58, lipK: .5 }, hairC: 0xb9b4ac, hairTip: 0xdedad3, grey: .2, eyes: 0x4a4a3c, brows: { h: .03, arch: .045, n: 380 }, browC: 0x9a9188, lash: { len: .45, up: 56 }, rest: { smile: .16 },
  hair: { n: 600, kids: 6, lift: .016, sideLift: .012, mess: .22, clump: .4, curl: .08, turns: 6, gather: { at: [0, 8.25, -.55], knot: .036 }, steps: 12, w: .0012, hairs: 6 },
  colours: { top: 0xefe7d8, jacket: 0x5c3a56, bottom: 0x34343c, shoes: 0x3a2c24, acc: 0xd0a850 }, wear: all(over({ knit: 1, fab: 'knit' }), hoops(.007)) };
