// A clipped orange tree in a terracotta tub, beside a cafe door.
import { Green, stand } from '../green/grow.js';
export const meta = { id: 'orange_tub', name: 'Orange tree in a tub', about: 'A tub can be wheeled indoors, which is how orange trees first travelled north.', kind: 'street' };
const make = () => { const b = new Green(231), clay = [.42, .17, .085]; b.turn([[.2, 0], [.25, .04], [.31, .4], [.35, .42], [.35, .5], [.3, .5], [.29, .45]], 0, 0, 0, clay, { seg: 16 }).turn([[.3, .455], [0, .47]], 0, 0, 0, [.05, .034, .02], { seg: 12 });
  b.tube([[0, .4, 0], [.02, .85, .01], [0, 1.35, 0]], [.026, .022, .018], { seg: 6, bark: 'smooth', tile: .4, tint: () => [.9, .85, .75, .7] }).mass({ at: [0, 1.62, 0], r: [.44, .44, .44], n: 120, size: .27, tiles: ['laurel'], out: .5, lump: .1, tint: [1.02, 1.06, .88], sway: .15 });
  for (let i = 0; i < 7; i++) { const a = i * 2.4, y = b.r(-.5, .6), q = Math.sqrt(1 - y * y) * .45; b.turn([[0, -.036], [.036, 0], [0, .036]], Math.cos(a) * q, 1.62 + y * .45, Math.sin(a) * q, [.85, .26, .012], { seg: 6, far: 0 }); } return b.done({ h: 2.1, girth: .32 }); };
export const green = { make, see: 60, max: 16, maxMid: 40 };
export const build = (k, detail) => stand(green, detail);
