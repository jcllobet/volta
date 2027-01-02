import { foot, ground } from './ground.js';

export const meta = { id: 'glories_gallery', whole: true };

/** The two long Diagonal fronts at Westfield Glòries. The eastern block has separate upper and ground-floor shells. */
export function gallery(f) {
  return f.plot.owner === 32359 && f.W > 100 && f.W < 116 && f.pts[0] > 1700 && f.pts[0] < 2000 && f.pts[1] < -1880 && f.pts[1] > -2050;
}

export function layout(f, h) {
  const floors = [];
  if (!f.y0) {
    const shops = ground(f, h, 5.2, { late: true });
    const w = f.W / 14;
    shops.base = { mat: 'metal', color: 0x343d46, plinth: .16, plinthColor: 0x1b242c };
    shops.openings = Array.from({ length: 14 }, (_, i) => ({
      x: (i + .5) * w, w: w - .45, h: 4.52, head: 'flat', use: i === 6 ? 'door' : 'shop', shut: 0, recess: .26,
    }));
    floors.push(shops);
  }
  const high = f.H - 5.2 - .65;
  if (high > 2) {
    const n = Math.round(f.W / 4);
    for (let i = 0; i < 4; i++) floors.push({ h: high / 4, n, kind: 'curtain', post: .044, win: { h: high / 4 - .65, sill: .41, cols: 3, rows: 1 } });
  }
  return { wall: 'metal', color: 0x414951, trim: 0x263645, frame: 0x131b1f, dirt: .09, floors };
}

export function dress(f, h) {
  if (f.y0) return;
  foot(f, h, { slab: false });
  f.band([[0, 0], [.51, 0], [.51, .16], [0, .2]], 4.83, { far: true, slot: 'metal', color: 0x888b90 });
  for (let j = 1; j < 14; j++) f.put('bcnm_fin', j * f.W / 14, .16, { far: true, o: { w: .21, h: 4.66, d: .32 } });
}
