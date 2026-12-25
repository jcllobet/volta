// Aleppo pine: a crooked grey trunk and a loose, lumpy crown of thin light needles. Never an umbrella. 0: grown up; 1: younger, leaves lower down.
import { tree, stand } from '../green/grow.js';
export const meta = { id: 'aleppo_pine', name: 'Aleppo pine', about: 'Pi blanc, the white pine, for its silvery bark. It came back over Collserola where the vineyards died of phylloxera.', kind: 'tree' };
const B = { tiles: ['pine'], bark: 'scaly', barkTile: 1.1, tint: [1.22, 1.04, 1.28], pale: 1.15, droop: .1, gap: .2, moss: 0, lush: .2, thick: .14, twigs: 0, cards: 10, size: .92 };
const KINDS = [{ ...B, seed: 211, h: 12, girth: .17, stem: [4.6, 7], crown: { y: 8.4, r: 3.1, up: 3.5, down: 3.2 }, boughs: 15, clumps: 5, spread: 1.35, clear: 4.2, low: 1.65, lean: .13, limbs: 5, crook: 1.7, up: .9 }, { ...B, seed: 223, h: 9, girth: .13, stem: [2.2, 5], crown: { y: 5.6, r: 2.7, up: 3.3, down: 3 }, boughs: 14, clumps: 5, spread: 1.2, clear: 2, low: 1.75, lean: .1, limbs: 4, crook: 1.5, up: .8 }];
export const green = { variants: 2, make: v => tree(KINDS[v]), pic: true };
export const build = (k, detail) => stand(green, detail);
