// FINE. Kirill Bigai, Preply. A friendly likeness drawn from public press pictures that were only looked at (see docs/FACES.md); brown hair combed over from the side, short stubble, a very wide smile.
import { shirt } from '../fine/wardrobe.mjs';
export default { fine: true, plain: true, as: 'ped_man', seed: 314, tall: 1.81, body: { male: 1, age: 38, muscle: .55, weight: .5, face: { 'head/head-square': .35, 'head/head-oval': .25, 'chin/chin-width-incr': .5, 'chin/chin-bones-incr': .3, 'nose/nose-scale-horiz-incr': .3, 'nose/nose-point-width-incr': .4, 'nose/nose-scale-vert-incr': .15, 'mouth/mouth-scale-horiz-incr': .55, 'mouth/mouth-upperlip-volume-decr': .3, 'cheek/cheek-bones-incr': .3, 'eyebrows/eyebrows-trans-down': .5, 'eyes/l-eye-height2-decr': .5, 'eyes/r-eye-height2-decr': .5 } },
  skin: { tone: 0xd8a084, red: .8, age: .4, tired: .35, shave: .6, beardC: 0x4a3424 }, hairC: 0x452f20, hairTip: 0x6a4a32, eyes: 0x64767c, brows: { h: .042, arch: .015, y: 7.44 }, beard: { style: 'short', len: .0032, n: 6500, w: .00018, bed: .3, neck: 6.02 },
  hair: { n: 540, kids: 6, len: { top: .06, side: .016, back: .018 }, lift: .022, sideLift: .004, quiff: .008, comb: [-1, .15, .15], mess: .3, clump: .65, recede: .4, front: 7.98, w: .0012, hairs: 7, steps: 9 },
  colours: { top: 0xb9b5b4, bottom: 0x2a3040, shoes: 0x5a4636 },
  wear: shirt({ jeans: 1, gap: .26 }) };
