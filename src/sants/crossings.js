import { cellOf } from '../pack.js';
import { findKerbs } from '../road/kerb.js';
import { ramp } from '../road/ride.js';
import { world, YAW } from './plan.js';

const crossings = [
  [-47.35, 95.85, .767, 9.8, 4.8],
  [21.4, 87.05, 0, 13.74, 4.8],
  [21.4, 106.5, 0, 3.6, 4.8],
  [21.5, 119.7, 0, 9.8, 4.8],
  [-40, 83.5, 0, 3.6],
  [-48, 83.4, 0, 3.6],
].map(([u, v, angle, width, depth]) => {
  const [x, z] = world(u, v);
  const crossing = { x, z, depth, line: new Float32Array([x, z, YAW + angle, width, 1]) };
  const setback = width / 2 + 1.5;
  const path = [1, -1].map(side => [u - Math.sin(angle) * side * setback, v + Math.cos(angle) * side * setback, 0, crossing]);
  return { ...crossing, path };
});

const [diagonal, forecourt, lane, plaza, service] = crossings;
export const TAXI_WALK = [...diagonal.path, ...service.path];
export const PLAZA_WALK = [...plaza.path, ...lane.path, ...forecourt.path];

/** Add the surveyed crossings to their street cell. The service lane gets dropped kerbs without zebra markings. */
export function peiroRamps(cell, cross) {
  const unmarked = [];
  for (const { x, z, depth, line } of crossings) {
    if (cell.cx !== cellOf(x) || cell.cz !== cellOf(z)) continue;
    if (cross.some(q => Math.hypot(q.x - x, q.z - z) < 3)) continue;
    const [q] = findKerbs(cell.pack, line);
    if (!q.side.every(r => r?.ramp)) continue;
    if (depth) cross.push({ ...q, depth, far: false });
    else unmarked.push(...q.side);
  }
  return unmarked;
}

const [centreX, centreZ] = world(-14, 100);

export const nearPeiro = (x, z) => Math.abs(x - centreX) <= 41 && Math.abs(z - centreZ) <= 46;

export function peiroHeight(ground, x, z) {
  if (!nearPeiro(x, z)) return;
  const t = ground.tile, tile = ground.tiles?.get(Math.floor(x / t) + ',' + Math.floor(z / t));
  if (tile) return ramp(tile, x, z);
}
