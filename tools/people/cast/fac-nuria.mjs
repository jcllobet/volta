// FINE. Núria Casals, head of sales at Factorial: made up, nobody in particular. Dark bob to the jaw, red lipstick, coral blazer.
import { suit, hoops, neckphones, all } from '../fine/wardrobe.mjs';
export default { fine: true, as: 'ped_woman', seed: 401, tall: 1.62, body: { male: 0, age: 39, muscle: .48, weight: .48, face: { 'eyes/l-eye-scale-incr': .35, 'eyes/r-eye-scale-incr': .35, 'mouth/mouth-scale-horiz-incr': .3 } },
  skin: { tone: 0xd6a284, red: .5, age: .2, tired: .25, lips: 0xb01c2a, gloss: .28, shadow: 0x7a4a3c }, hairC: 0x1c120e, eyes: 0x3c281c, brows: { h: .034, arch: .07, n: 520 }, lash: { len: .85, up: 100 }, rest: { smile: .25 },
  hair: { n: 580, kids: 6, len: { top: .3, side: .2, back: .2 }, to: .085, tuck: 1.0, hang: 1, lift: .016, sideLift: .01, part: .12, recede: .02, mess: .15, clump: .5, steps: 13, w: .0014, hairs: 7, flare: .1 },
  colours: { top: 0xf2f0ec, jacket: 0xe8694e, bottom: 0x18181b, shoes: 0x18181b, acc: 0x2a2a2e },
  wear: all(suit({ under: 'tee' }), hoops(.016), neckphones()) };
