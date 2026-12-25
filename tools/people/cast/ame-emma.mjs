// FINE. Emmanuelle Guinefolleau, Amenitiz. A friendly likeness drawn from public press pictures that were only looked at (see docs/FACES.md); very long straight hair, light brown to blond, oval face.
import { shirt } from '../fine/wardrobe.mjs';
export default { fine: true, plain: true, as: 'ped_woman', seed: 308, tall: 1.7, body: { male: 0, age: 32, muscle: .42, weight: .36, face: { 'head/head-oval': .7, 'chin/chin-width-decr': .3, 'nose/nose-scale-vert-incr': .1, 'nose/nose-scale-horiz-decr': .3, 'nose/nose-width2-decr': .2, 'mouth/mouth-scale-horiz-incr': .1, 'mouth/mouth-angles-up': .4, 'cheek/cheek-bones-incr': .35, 'eyes/l-eye-scale-incr': .3, 'eyes/r-eye-scale-incr': .3 } },
  skin: { tone: 0xe2b094, red: .55, age: .1, tired: .2, lips: 0xb86a66, lipK: .6 }, hairC: 0x5e432e, hairTip: 0xb58a58, eyes: 0x5a4632, brows: { h: .032, arch: .05, n: 480 }, browC: 0x5a4230, lash: { len: .8, up: 90 },
  hair: { n: 620, kids: 6, len: { top: .5, side: .42, back: .42 }, to: .34, hang: 1, lift: .012, sideLift: .007, part: .03, front: 7.98, recede: .05, mess: .2, clump: .6, steps: 18, w: .0015, hairs: 7, flare: .1 },
  colours: { top: 0xe9dcc0, bottom: 0xe9dcc0, shoes: 0xb89470 }, stand: { L: 'lap', R: 'lap' },
  wear: shirt({ sleeve: .95, gap: .7, wide: .02, pat: { kind: 'flower', c: [.99, .97, .9], size: .03, fix: 1 } }) };
