import { cellOf, KERB_Y } from '../pack.js';

const X = 1989.1, Z = -2001.25, YAW = 251.6 * Math.PI / 180;
const dx = Math.sin(YAW), dz = -Math.cos(YAW), CENTRE = 4.18, HALF = .86;
const point = (s, d) => [X + dx * s - dz * d, Z + dz * s + dx * d];
const nearby = c => c.cx >= 3 && c.cx <= 4 && c.cz === -4;

/** Llacuna meets the path at an angle. Each ramp follows its own surveyed kerb. */
export const LLACUNA_RAMPS = [[-.44, .508, -1], [5.24, .601, 1]].map(([s, slope, side]) => {
  const [x, z] = point(s, CENTRE), length = Math.hypot(slope, 1);
  const tx = (slope * dx - dz) / length, tz = (slope * dz + dx) / length;
  return { x, z, tx, tz, nx: side * tz, nz: -side * tx, ramp: true };
});

/** Shift items across the promenade without changing their distance along it from Llacuna. */
function row(items, lo, hi, offset) {
  for (const o of items || []) {
    const s = (o.x - X) * dx + (o.z - Z) * dz;
    if (s < -82 || s > 219) continue;
    const d = (o.z - Z) * dx - (o.x - X) * dz;
    if (d < lo || d > hi) continue;
    const shift = offset(s) - d;
    o.x -= dz * shift;
    o.z += dx * shift;
  }
}

/** Place furniture and tree pits before the game indexes seats, obstacles and shade. */
export function clearDiagonal(c) {
  if (!nearby(c)) return;
  row(c.K.tree, 3, 6.18, () => 6.18);
  row(c.L.park_bench, 2.4, 5.5, s => s < -50 || s > 196 && s < 202 ? 0 : 2);
}

/** Restrict the large crowns to the two planting strips and keep the view to the tower open. */
export function diagonalTrees(c, trees) {
  if (!nearby(c)) return;
  c.K.tree.forEach(({ x, z }, i) => {
    const s = (x - X) * dx + (z - Z) * dz, d = (z - Z) * dx - (x - X) * dz;
    if (s < -90 || s > 290 || Math.abs(d) > 10 || !trees[i]) return;
    const tree = trees[i];
    tree[1] *= .55;
    tree[2] *= .75;
  });
}

export function paintDiagonal(c, paint, decals) {
  if (!nearby(c)) return;
  const owns = (x, z) => cellOf(x) === c.cx && cellOf(z) === c.cz;
  const stripe = (s, d, length, width, height = KERB_Y) => {
    const [x, z] = point(s, d);
    if (owns(x, z)) paint.mark(x, z, dx, dz, length, width, undefined, .24, height);
  };
  for (const side of [-1, 1]) {
    const d = CENTRE + side * HALF;
    for (const [from, to] of [[-66, -13], [14, 151], [165, 211]]) stripe((from + to) / 2, d, to - from, .105);
    const crossing = 2.4 + side * .47;
    for (let i = -15; i <= 11; i++) {
      if (Math.abs(i) === 3 || Math.abs(i) === 4) continue;
      stripe(crossing + i, d, .48, .29, Math.abs(i) < 3 ? 0 : KERB_Y);
    }
    for (let s = 151.5; s < 165; s++) stripe(s, d, .46, .26);
  }
  for (const s of [-57, -22, 21, 69, 108, 142, 172, 202]) {
    const [x, z] = point(s, CENTRE);
    if (owns(x, z)) decals.add('cycle', x, z, YAW, { y: KERB_Y, width: .87, length: 1.46, wear: .27 });
  }
}
