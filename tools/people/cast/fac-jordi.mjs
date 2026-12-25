// FINE. Jordi Romero, Factorial. A friendly likeness drawn from public press pictures that were only looked at (see docs/FACES.md); long beard, short curls going grey, high forehead.
import { tee } from '../fine/wardrobe.mjs';
export default { fine: true, plain: true, as: 'ped_man', seed: 301, tall: 1.8, body: { male: 1, age: 41, muscle: .5, weight: .45, face: { 'head/head-oval': .5, 'head/head-scale-vert-incr': .25, 'nose/nose-scale-vert-incr': .45, 'nose/nose-hump-incr': .25, 'nose/nose-point-down': .25, 'eyes/l-eye-height2-decr': .25, 'eyes/r-eye-height2-decr': .25, 'eyebrows/eyebrows-trans-down': .5, 'chin/chin-height-incr': .3, 'cheek/cheek-volume-decr': .35 } },
  skin: { tone: 0xc99a7e, red: .5, age: .4, tired: .5 }, hairC: 0x2a201a, grey: .22, eyes: 0x3a281c, brows: { h: .05, arch: .02, drop: .02, y: 7.455, thick: 1.2 }, beard: { style: 'full', len: .017, chin: 1.5, mous: .9, n: 7000, w: .0003, curl: .3, out: .5, bed: .8, grey: .12, neck: 6.1 },
  hair: { n: 520, kids: 6, len: { top: .05, side: .024, back: .03 }, lift: .02, sideLift: .008, curl: 1.1, turns: 34, comb: [0, .1, -.5], mess: 1.2, clump: .75, recede: .6, front: 8.02, w: .0009, hairs: 4, steps: 10 },
  colours: { top: 0x17171a, bottom: 0x8a6a48, shoes: 0xe8e6e0 }, stand: { L: 'table', R: 'table' },
  wear: tee({ shoe: 'trainer' }) };
