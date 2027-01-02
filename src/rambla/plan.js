import { CELL, KERB_Y } from '../pack.js';

const cos = Math.sqrt(.75);
export const station = (x, z) => .5 * x + cos * (z - 150);
export const offset = (x, z) => cos * x - .5 * (z - 150);
export const world = (s, t) => [.5 * s + cos * t, 150 + cos * s - .5 * t];
export const LANE = 3.5;
export const SQUARES = [[294, 365], [515, 590], [850, 914]];
const crossings = [13, 123, 137, 227, 242, 375, 444, 500, 699, 779, 791, 937, 990, 1079, 1197, 1227];
const raised = [...SQUARES, ...crossings.map(s => [s - 2.5, s + 2.5])];
const survey = [
  [9, -1.4, 13.6, -23, 19], [60, -5.2, 13, -27, 16], [113, -9.4, 12.2, -30, 13],
  [150, -11.9, 11, -31, 10], [200, -14.6, 9.6, -32, 5], [240, -16.8, 8.9, -33, 4],
  [280, -19, 7.7, -34, -3], [300, -20.4, 6.6, -34, -6.5], [321, -21.9, 5, -34, -9.5],
  [330, -22.9, 5.2, -40, -10], [350, -23.2, 6.4, -42, -9], [382, -22.1, 7.1, -42, -7],
  [444, -18.6, 7.8, -38, -4], [500, -15.6, 8.1, -35, 0],
  [538, -13.6, 8.5, -32, 3], [552, -12.9, 8.5, -32, 12], [584, -11.3, 8.5, -29, 10],
  [630, -9, 8.9, -27, 9], [705, -5.2, 8.7, -23, 13], [780, -1.6, 8.8, -19, 16],
  [840, 1.4, 8.4, -15, 17], [858, 3.8, 8.1, -13, 21], [882, 8.7, 7.6, -7, 32],
  [896, 10.1, 7.6, -6, 33], [927, 8.3, 8.4, -10, 28], [960, 5.8, 10, -14, 26],
  [1000, 2.3, 11.9, -23, 26], [1040, -.5, 14.1, -25, 23], [1080, -1.3, 15.3, -27, 23],
  [1110, -.7, 15, -28, 23], [1150, 1.2, 13.7, -26, 23], [1180, 3.6, 14, -25, 27],
  [1200, 6.5, 16.3, -23, 32], [1233, 12.6, 21.3, -22, 41],
];
export const START = survey[0][0], END = survey.at(-1)[0];
export const sections = survey.map(([s, centre, half, west, east]) => ({ s, centre, half, west, east }));
const rows = new Array(Math.ceil(END) + 1);
for (let i = 1; i < sections.length; i++) {
  const a = sections[i - 1], b = sections[i], length = b.s - a.s;
  const row = { ...a, dc: (b.centre - a.centre) / length, dh: (b.half - a.half) / length, dw: (b.west - a.west) / length, de: (b.east - a.east) / length };
  rows.fill(row, a.s, b.s + 1);
}

export function section(s) {
  const a = rows[Math.min(END, Math.max(START, Math.floor(s)))], d = s - a.s;
  return { s, centre: a.centre + a.dc * d, half: a.half + a.dh * d, west: a.west + a.dw * d, east: a.east + a.de * d };
}

export const breaks = [...new Set([...sections.map(q => q.s), ...raised.flatMap(([a, b]) => [a - 2, a, b, b + 2])])].filter(s => s >= START && s <= END).sort((a, b) => a - b);
const lift = new Float32Array(END * 2 + 2);
for (const [a, b] of raised) for (let s = a - 2; s <= b + 2; s += .5) {
  const i = Math.floor(s * 2);
  lift[i] = Math.max(lift[i], Math.min(1, (s - a + 2) / 2, (b + 2 - s) / 2));
}
export function level(s) {
  const i = Math.floor(s * 2);
  const rise = lift[i] + (lift[i + 1] - lift[i]) * (s * 2 - i);
  return rise > .99999 ? 1 : rise;
}

export function onRambla(x, z) {
  if (z < 135 || z > 1240 || x < -19 || x > 660) return false;
  const s = station(x, z), t = offset(x, z);
  if (s < START || s > END || t < -42 || t > 41) return false;
  const a = rows[s | 0], d = s - a.s;
  return t >= a.west + a.dw * d && t <= a.east + a.de * d;
}

export function deck(x, z) {
  if (!onRambla(x, z)) return;
  const s = station(x, z), a = rows[s | 0], d = s - a.s;
  const u = Math.abs(offset(x, z) - a.centre - d * a.dc) - a.half - d * a.dh;
  if (u <= 0 || u >= LANE) return KERB_Y;
  const h = level(s);
  return KERB_Y * h + .04 * (1 - h) * u / LANE;
}

export function crossingsOf(c, list) {
  if (c.cx < -1 || c.cx > 1 || c.cz < 0 || c.cz > 2) return list;
  const out = list.filter(q => !onRambla(q.x, q.z));
  for (const s of [...crossings, ...SQUARES.map(([a, b]) => (a + b) / 2)]) {
    const { centre, half } = section(s);
    for (const side of [-1, 1]) {
      const [x, z] = world(s, centre + side * (half + LANE / 2));
      const d = Math.max(Math.abs(x - c.x), Math.abs(z - c.z));
      if (d > CELL / 2 + 24) continue;
      const far = Math.floor(x / CELL) !== c.cx || Math.floor(z / CELL) !== c.cz;
      out.push({ x, z, a: Math.PI / 3, c: .5, s: cos, w: LANE, kind: 1, side: [null, null], far });
    }
  }
  return out;
}
