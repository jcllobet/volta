// What fills a Mediterranean wood below the crowns. 0: mastic and kermes oak, dark and dense; 1: tall heather and broom, thin and yellowish; 2: brambles and sarsaparilla, low and tangled.
import { Green, stand } from '../green/grow.js';
export const meta = { id: 'scrub', name: 'Scrub', about: 'Mastic, heather, broom and bramble. Wild boar sleep in it by day and visit the bins of Sarrià by night.', kind: 'street' };
const KINDS = [{ h: 2, r: 1.35, n: 62, size: .72, tiles: ['box', 'laurel'], tint: [.9, .94, .82] }, { h: 2.3, r: 1.15, n: 56, size: .8, tiles: ['cypress', 'box', 'willow'], tint: [1.25, 1.18, .8] }, { h: 1.1, r: 1.5, n: 52, size: .66, tiles: ['ivy', 'cherry', 'box'], tint: [1, 1.02, .8] }];
const make = v => { const K = KINDS[v], b = new Green(331 + v); for (let i = 0; i < 4; i++) { const a = i * 1.7 + v, r = K.r * .5; b.tube([[Math.cos(a) * .1, -.08, Math.sin(a) * .1], [Math.cos(a) * r, K.h * .6, Math.sin(a) * r]], [.03, .01], { seg: 3, bark: 'ridged', tile: .5, tint: () => [.55, .5, .45, .4] }); }
  for (const [x, z, k] of [[0, 0, 1], [.5, .25, .7], [-.45, .4, .8], [.05, -.55, .62]]) b.mass({ at: [x * K.r, K.h * k * .48, z * K.r], r: [K.r * .62, K.h * k * .52, K.r * .62], n: Math.round(K.n * k / 3.1 * 1.0), size: K.size, tiles: K.tiles, tint: K.tint, lump: .22, inside: .1, vary: .16, sway: .25 }); return b.done({ h: K.h, girth: .05, crown: { r: K.r } }); };
export const green = { variants: 3, make, see: 40, max: 150, maxMid: 420, shadow: false, pic: true };
export const build = (k, detail) => stand(green, detail);
