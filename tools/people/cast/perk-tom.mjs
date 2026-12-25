// FINE. Tomás Reyes, engineering manager at Perk: made up, nobody in particular. Big, dark hair tied back, full beard, clear glasses, checked overshirt.
import { over } from '../fine/wardrobe.mjs';
export default { fine: true, as: 'ped_man', seed: 410, tall: 1.92, body: { male: 1, age: 41, muscle: .62, weight: .74, face: { 'head/head-round': .3, 'neck/neck-scale-horiz-incr': .3 } },
  skin: { tone: 0xc48e6e, red: .55, age: .3, tired: .4 }, hairC: 0x1c1310, grey: .05, eyes: 0x3a261a, brows: { h: .054, arch: .03, thick: 1.3 }, beard: { style: 'full', len: .014, chin: .8, n: 7600, w: .00034, curl: .3, bed: 1, neck: 6.1 }, rest: { smile: .24 },
  hair: { n: 540, kids: 6, lift: .009, sideLift: .006, mess: .3, clump: .35, recede: .4, gather: { at: [0, 7.7, -.35], tail: .13, n: 380, fat: .02, up: .1 }, steps: 11, w: .0013, hairs: 6 }, glasses: { w: .0245, h: .02, square: .4, top: .3, rim: .0016, depth: .0024, color: 0xb0b4b8, clear: 1 },
  colours: { top: 0x2a2a2c, jacket: 0xa05038, bottom: 0x3a4660, shoes: 0x6a5240 },
  wear: over({ jeans: 1, pat: { kind: 'check', c: .5, size: .07 } }) };
