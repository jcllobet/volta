// What she can walk on.
import { EDGE, WALL, WALL72, SEA, JOIN, HILL } from './plan.js';

export function walk(k, S) {
  const F = S.floors;
  for (const s of [1, -1]) { const id = s > 0 ? 'via1' : 'via2'; F.in(id); F.flat(s * EDGE, HILL, s * (WALL72 - .1), JOIN, 0); F.flat(s * EDGE, JOIN, s * (WALL - .1), SEA, 0); F.wall([s * EDGE, HILL], [s * EDGE, SEA], -.5, 2.5, { edge: true }); F.wall([s * (WALL - .15), JOIN], [s * (WALL - .15), SEA], -.5, 3); F.wall([s * WALL72, HILL - 9], [s * WALL72, JOIN], -.5, 3); F.wall([s * 4.9, JOIN], [s * WALL72, JOIN], -.5, 3); F.wall([s * EDGE, SEA], [s * 4.15, SEA], -.5, 3); F.wall([s * EDGE, HILL], [s * 3.7, HILL], -.5, 3); }
  F.in(null); S.start = S.world(-4.3, 0, HILL + 4, Math.PI);
}
