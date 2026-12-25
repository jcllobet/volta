// FINE. Lena Vogt, linguist at Happy Scribe: made up, nobody in particular. Short silver-blond hair, freckles, headphones round the neck, green overshirt.
import { over, neckphones, all } from '../fine/wardrobe.mjs';
export default { fine: true, as: 'ped_woman', seed: 403, tall: 1.79, body: { male: 0, age: 36, muscle: .5, weight: .42, face: { 'eyes/l-eye-scale-incr': .35, 'eyes/r-eye-scale-incr': .35, 'chin/chin-width-incr': .2, 'nose/nose-scale-vert-incr': .15 } },
  skin: { tone: 0xe6b69c, red: .6, age: .15, tired: .2, freckles: .5, lipK: .6 }, hairC: 0x9c8a72, hairTip: 0xd8ccb8, eyes: 0x6a8a9a, brows: { h: .032, arch: .04 }, browC: 0x8a7458, lash: { len: .65, up: 76 }, rest: { smile: .16 },
  hair: { n: 560, kids: 6, len: { top: .07, side: .03, back: .03 }, lift: .022, sideLift: .006, quiff: .008, comb: [.9, .2, -.1], mess: .6, clump: .65, recede: .05, w: .0012, hairs: 7, steps: 9 },
  colours: { top: 0xf0efec, jacket: 0x2f4a38, bottom: 0x2a2e36, shoes: 0x2a2623, acc: 0x18181a },
  wear: all(over(), neckphones()) };
