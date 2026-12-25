// Holm oak as it grows in the closed wood: several thin stems, dark small leaves nearly to the ground.
import { tree, stand } from '../green/grow.js';
export const meta = { id: 'wood_oak', name: 'Holm oak of the woods', about: 'Cut for charcoal for centuries, the alzines of Collserola sprouted again from the stump, several stems to a tree.', kind: 'tree' };
const R = { seed: 231, tiles: ['box', 'laurel', 'box'], bark: 'ridged', barkTile: .9, tint: [.94, .84, .98], h: 9, girth: .13, stem: [1, 2.4], crown: { y: 5, r: 3.1, up: 3.9, down: 3.5 }, boughs: 17, clumps: 5, spread: 1.4, cards: 7, size: 1.15, droop: .1, gap: .1, clear: 1.1, low: 1.8, lean: .1, moss: .2, lush: .14, thick: .18, limbs: 5, twigs: 0 };
export const green = { make: () => tree(R), pic: true };
export const build = (k, detail) => stand(green, detail);
