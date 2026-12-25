// FINE. Bernat Farrero, Factorial. A friendly likeness drawn from public press pictures that were only looked at (see docs/FACES.md); short trimmed beard, neat short hair, a broad smile.
import { jumper } from '../fine/wardrobe.mjs';
export default { fine: true, plain: true, as: 'ped_man', seed: 302, tall: 1.84, body: { male: 1, age: 42, muscle: .52, weight: .52, face: { 'head/head-oval': .3, 'head/head-square': .2, 'nose/nose-scale-horiz-incr': .3, 'nose/nose-point-width-incr': .3, 'mouth/mouth-scale-horiz-incr': .4, 'mouth/mouth-angles-up': .35, 'cheek/cheek-volume-incr': .2, 'chin/chin-width-incr': .2 } },
  skin: { tone: 0xcfa084, red: .55, age: .35, tired: .35 }, hairC: 0x2b221c, grey: .05, eyes: 0x3e2c1e, brows: { h: .046, arch: .035, thick: 1.1 }, beard: { style: 'short', len: .0055, chin: .7, n: 6200, w: .00024, bed: .45, grey: .12, neck: 6.14 },
  hair: { n: 520, kids: 6, len: { top: .026, side: .01, back: .012 }, lift: .012, sideLift: .003, quiff: .006, comb: [.3, .3, -.4], mess: .7, clump: .4, recede: .5, front: 8.0, w: .0013, hairs: 5, steps: 6 },
  colours: { top: 0x151517, bottom: 0x96683a, shoes: 0xd8d2c8 },
  wear: jumper() };
