// How much sun a window gets on the 21st of each month: past the walls within a block or two, and the hills behind them.
import { sunReaches } from 'sunreel/times.js';
import { unproject } from '../city.js';

const RAD = Math.PI / 180, FINE = 4;

/** Every wall of a cell's buildings as [x, z, x, z, metres above the sea, building], courtyards included. A passage counts as closed. */
export function wallsOf(cell, H) {
  const walls = [], lines = cell.lines('ring'), rings = cell.get('rings'), h = cell.get('h'), gid = cell.get('gid');
  for (let i = 0; i < cell.head.own; i++) {
    const outer = lines.of(rings[i]), n = outer.length / 2;
    let x = 0, z = 0;
    for (let k = 0; k < outer.length; k += 2) { x += outer[k]; z += outer[k + 1]; }
    const top = H(x / n, z / n) + h[i];
    for (let j = rings[i]; j < rings[i + 1]; j++) {
      const p = lines.of(j);
      for (let k = 0; k < p.length; k += 2) walls.push([p[k], p[k + 1], p[(k + 2) % p.length], p[(k + 3) % p.length], top, gid[i]]);
    }
  }
  return walls;
}

/** The ground under a point, or the roof of the building that stands there: a wall against a lower neighbour has no window below it. */
export function floorOf({ x, z }, walls, H) {
  const over = new Map();
  for (const [ax, az, bx, bz, top, id] of walls) {
    if ((az > z) === (bz > z) || x >= (bx - ax) * (z - az) / (bz - az) + ax) continue;
    if (!over.delete(id)) over.set(id, top);
  }
  return Math.max(H(x, z), ...over.values());
}

/** What stands around a point, every quarter of a degree: how high the walls reach, and the hills out to 9 km. */
export function skylineOf({ x, y, z }, walls, H) {
  const n = 360 * FINE, high = new Float64Array(n), sin = [], cos = [];
  for (let i = 0; i < n; i++) {
    const s = sin[i] = Math.sin(i / FINE * RAD), c = cos[i] = Math.cos(i / FINE * RAD);
    for (let d = 10; d < 9000; d *= 1.06) high[i] = Math.max(high[i], (H(x + s * d, z - c * d) - y) / d);
  }
  for (const [ax, az, bx, bz, top] of walls) {
    if (top <= y) continue;
    const east = ax - x, north = z - az, u = bx - ax, v = az - bz, turn = Math.abs(east * v - north * u);
    if (turn < 1e-6) continue;
    const from = Math.atan2(east, north) / RAD * FINE;
    let wide = Math.atan2(bx - x, z - bz) / RAD * FINE - from;
    if (wide > n / 2) wide -= n; else if (wide < -n / 2) wide += n;
    for (let i = Math.ceil(Math.min(from, from + wide)); i <= Math.max(from, from + wide); i++) {
      const k = (i + n) % n;
      high[k] = Math.max(high[k], (top - y) * Math.abs(sin[k] * v - cos[k] * u) / turn);
    }
  }
  return Array.from(high, (h, i) => ({ azimuth: i / FINE, height: Math.atan(h) / RAD }));
}

/** When the sun reaches a point on one day, by UTC, which in Barcelona runs from night to night. `facing` is in degrees from north over east; left out, it is an open spot. */
export function sunOfDay(day, { x, z, facing }, skyline) {
  const [latitude, longitude] = unproject(x, z);
  return sunReaches({ from: new Date(`${day}T00:00:00Z`), facing, skyline }, { latitude, longitude });
}

/** Twelve days, one for each month. */
export function sunOfYear(year, spot, walls, H) {
  const skyline = skylineOf(spot, walls, H);
  return Array.from({ length: 12 }, (_, m) => sunOfDay(`${year}-${String(m + 1).padStart(2, '0')}-21`, spot, skyline));
}
