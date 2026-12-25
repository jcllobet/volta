// FINE. Avi Meir, Perk. A friendly likeness drawn from public press pictures that were only looked at (see docs/FACES.md); very short dark hair drawing back, full short black beard, thick brows, an easy smile.
import { tee } from '../fine/wardrobe.mjs';
export default { fine: true, plain: true, as: 'ped_man', seed: 316, tall: 1.79, body: { male: 1, age: 44, muscle: .56, weight: .58, face: { 'head/head-round': .25, 'head/head-square': .25, 'head/head-oval': .2, 'chin/chin-width-incr': .25, 'nose/nose-scale-vert-incr': .3, 'nose/nose-scale-horiz-incr': .3, 'nose/nose-point-width-incr': .35, 'mouth/mouth-scale-horiz-incr': .4, 'mouth/mouth-lowerlip-volume-incr': .15, 'cheek/cheek-volume-incr': .15 } },
  skin: { tone: 0xc08c6e, red: .5, age: .35, tired: .45 }, hairC: 0x17120f, grey: .04, eyes: 0x33231a, brows: { h: .06, arch: .035, thick: 1.5, n: 820 }, beard: { style: 'full', len: .005, chin: .4, n: 7500, w: .00026, bed: .8, grey: .06, neck: 6.1 },
  hair: { n: 900, kids: 6, len: { top: .008, side: .005, back: .005 }, comb: [0, .5, -.6], mess: .4, clump: .1, recede: .55, front: 8.06, w: .0006, hairs: 3, steps: 4, roots: .85 },
  rest: { smile: .3 }, colours: { top: 0x8f9296, bottom: 0x2c3444, shoes: 0xe4e2dc }, stand: { L: 'table' },
  wear: tee({ jeans: 1 }) };
