// FINE. Marta, who asks the questions in the film: made up, nobody in particular. Forty-five, quick, dry. A sharp dark bob with some grey, narrow dark glasses, the blue jacket of the drivers.
import { courier, hoops, all } from '../fine/wardrobe.mjs';
export default { fine: true, as: 'ped_woman', seed: 511, tall: 1.68, body: { male: 0, age: 47, muscle: .45, weight: .4, face: { 'head/head-oval': .5, 'cheek/cheek-bones-incr': .6, 'chin/chin-width-decr': .35, 'nose/nose-scale-vert-incr': .25, 'mouth/mouth-scale-horiz-incr': .2, 'eyes/l-eye-scale-incr': .3, 'eyes/r-eye-scale-incr': .3, 'neck/neck-scale-vert-incr': .3 } },
  skin: { tone: 0xd8a488, red: .45, age: .45, tired: .2, lips: 0x9a3f3c, lipK: .75, shadow: 0x6a4a44 }, hairC: 0x1a1210, hairTip: 0x2c201b, eyes: 0x4a5a48, brows: { h: .03, arch: .055, n: 760 }, browC: 0x241813, lash: { len: .75, up: 90 }, rest: { smile: .04 },
  hair: { n: 760, kids: 6, len: { top: .3, side: .19, back: .17 }, to: .078, tuck: .35, hang: 1, lift: .017, sideLift: .012, part: .2, front: 7.9, recede: 0, curl: .02, turns: 2, mess: .08, clump: .5, steps: 13, w: .0014, hairs: 7, flare: .05, grey: .14 }, glasses: { w: .0235, h: .0175, square: .7, rim: .0012, color: 0x16181c },
  colours: { top: 0x1b1f27, jacket: 0xffffff, acc2: 0x20262f, bottom: 0x22252b, shoes: 0x18181b, acc: 0xc9a860 },
  wear: all(courier({ crease: 1, shoe: 'shoe' }), hoops(.010)) };
