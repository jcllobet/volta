// FINE. Rosie, whom one plays, for the interviews: docs/HERO.md. Long honey-blonde hair, mustard jacket with the hood down, black jumper, dark jeans, white trainers.
import { over, hoops, all } from '../fine/wardrobe.mjs';
export default { fine: true, as: 'ped_woman', seed: 417, tall: 1.68, body: { male: 0, age: 25, muscle: .46, weight: .42, face: { 'eyes/l-eye-scale-incr': .4, 'eyes/r-eye-scale-incr': .4, 'cheek/cheek-bones-incr': .2, 'head/head-oval': .3 } },
  skin: { tone: 0xe6b498, red: .62, age: .04, tired: .1, lipK: .5, lips: 0xc27468 }, hairC: 0x8a6335, hairTip: 0xd9b06a, eyes: 0x5b7a8a, brows: { h: .032, arch: .05 }, browC: 0x7a5a36, lash: { len: .85, up: 92 }, rest: { smile: .3 },
  hair: { n: 640, kids: 6, len: { top: .46, side: .42, back: .2 }, to: .3, hang: 1, lift: .016, sideLift: .012, part: .04, recede: 0, mess: .25, clump: .6, steps: 17, w: .0014, hairs: 7, flare: .16 },
  colours: { top: 0x17171a, jacket: 0xd9930f, bottom: 0x2c3a52, shoes: 0xf2f0ea, acc: 0xc79a4b },
  wear: all((p, k) => { const L = over({ knit: 1, open: .1 })(p, k), was = L.find(q => q.slot === 'jacket') || L.at(-1), j = k.top(p, { slot: 'jacket', shirt: 0, neck: 'v', vee: .06, layer: .006, open: .14, buttons: [], fit: 1.05, hemAt: .14 }); return [...L.map(q => q === was ? j : q), ...[k.hood(p, j)].flat().map(m => Object.assign(m, { slot: 'jacket' }))]; }, hoops(.008)) };
