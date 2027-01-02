import { lerp, sstep, gau, smin, smax, cut, ell, cap, curve, near, noise, fbm, hash } from './sdf.mjs';
import { V3 } from '../../src/hero/rig.js';
import { PALM, WRIST, WRIST_RADII, FOREARM, PIVOT, BLADE, INDEX, rubber } from '../../src/hire/grip.js';

const { add, sub, dot, norm, cross } = V3;
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const on = (degrees, r, z) => [Math.sin(degrees * Math.PI / 180) * r, Math.cos(degrees * Math.PI / 180) * r, z];
const [width, depth] = WRIST_RADII.map(r => 100 * r);
const root = WRIST.map(x => x * 100), axis = norm(FOREARM), across = norm(cross([0, 1, 0], axis)), up = cross(axis, across);
const along = (x, y, z) => (x - root[0]) * axis[0] + (y - root[1]) * axis[1] + (z - root[2]) * axis[2];
const at = (u, v, t) => add(add(add(root, across, u), up, v), axis, t);
const bar = (x, y, z) => Math.hypot(x, y) - 100 * rubber(PALM + z * .01) - .047;
const pad = BLADE[2];
const lever = (x, y, z) => {
  const u = z + 100 * (PALM - PIVOT[0] - pad[1]);
  const dx = (x - 100 * (PIVOT[1] + pad[0]) - .082 * u) / (100 * pad[4]);
  const dy = (y - 100 * (PIVOT[2] + pad[2]) + .04 * u) / (100 * pad[3]);
  return Math.max(.54 * ((Math.abs(dx) ** 3.2 + Math.abs(dy) ** 3.2) ** (1 / 3.2) - 1) - .025, -1.7 - u, u - 5);
};
export const CH = [
  { den: 1.28, test: (p, n) => n[1] > .5 && p[1] > .2, map: (x, y, z) => [x, z] },
  { den: .9, test: (p, n) => n[0] > .35 && p[0] > 1.2, map: (x, y, z) => [y, z] },
  { den: 1.1, test: (p, n) => n[0] < -.35 && p[0] < -1.5, map: (x, y, z) => [y, z] },
  { den: .86, test: (p, n) => n[1] < -.45 && p[1] < 0, map: (x, y, z) => [x, z] },
  { den: .58, test: (p, n) => n[1] < -.45, map: (x, y, z) => [x, z] },
  { den: .76, test: (p, n) => n[2] < -.5, map: (x, y) => [x, y] },
  { den: .72, test: (p, n) => n[2] > .5, map: (x, y) => [x, y] },
  { den: .58, test: (p, n) => n[1] > .5, map: (x, y, z) => [x, z] },
  { den: .64, test: (p, n) => n[0] > 0, map: (x, y, z) => [y, z] },
  { den: .64, test: () => true, map: (x, y, z) => [y, z] },
];
export const COUNT = 9800, BOX = [-11, -4.8, -6, 8.3, 9.5, 10.1];
export const keep = (x, y, z) => along(x, y, z) < 1.76;
export const fine = (x, y) => y > -.8 && x > -3 ? 1.45 : .85;
const index = INDEX.map(p => p.map(v => v * 100));
const knuckles = [index[0], [1.94, 3.29, -.79], [1.55, 3.06, 1.29], [.79, 2.79, 3.13]];
const fingers = [
  index,
  [knuckles[1], on(101, 3.03, -.99), on(157, 2.68, -1.04), on(210, 2.43, -1.09)],
  [knuckles[2], on(100, 2.98, 1.07), on(154, 2.63, 1.01), on(205, 2.4, .87)],
  [knuckles[3], on(97, 2.85, 3.03), on(147, 2.54, 2.88), on(194, 2.27, 2.69)],
  [[-5.22, 3.76, 1.58], [-3.96, 1.52, -.95], [-2.49, -.94, -2.86], [-.43, -2.53, -2.87]],
];
const widths = [[.99, .865, .766, .658], [1.05, .93, .813, .71], [.99, .873, .77, .674], [.884, .771, .67, .589], [1.6, 1.32, 1.085, .88]];
const carp = [-1.57, -.52, .55, 1.56].map((u, i) => at(u, [.06, .25, .19, -.04][i], -1.35));
const heads = knuckles.map(k => add(k, norm([k[0], k[1] + 1.2, 0]), .46));
const nails = fingers.map((j, i) => {
  const r = widths[i][3], d = norm(sub(j[3], j[2])), out = i === 4 ? [-.72, -.89, -.34] : [j[3][0], j[3][1], 0];
  const n = norm(add(out, d, -dot(out, d)));
  return { p: add(add(j[3], d, -.11), n, r * .8), d, n, s: cross(d, n), w: r * .83, l: r * .77 };
});
function finger(x, y, z, i) {
  const j = fingers[i], r = widths[i];
  let d = cap(x, y, z, ...j[0], ...j[1], r[0], r[1] * .97);
  d = smin(d, cap(x, y, z, ...j[1], ...j[2], r[1] * .94, r[2] * .97), .21);
  d = smin(d, cap(x, y, z, ...j[2], ...j[3], r[2] * .94, r[3]), .19);
  for (let k = 1; k < 3; k++) d = smin(d, Math.hypot(x - j[k][0], y - j[k][1], z - j[k][2]) - r[k], .14);
  return d;
}
function base(x, y, z) {
  const dx = x - root[0], dy = y - root[1], dz = z - root[2], t = along(x, y, z);
  const a = across[0] * dx + across[2] * dz, b = up[0] * dx + up[1] * dy + up[2] * dz;
  const wrist = (Math.hypot(a / width, b / depth) - 1) * depth;
  if (t > .45) return wrist;
  let palm = smax(wrist, -t - 2.62, 1.58);
  for (let i = 0; i < 4; i++) palm = smin(palm, cap(x, y, z, ...carp[i], ...knuckles[i], 1.425, [1.11, 1.17, 1.11, .975][i]), 1.24);
  palm = smin(palm, ell(x, y, z, -1.36, 2.68, .69, 3.17, 1.56, 3.45), 1.01);
  palm = smin(palm, cap(x, y, z, -3.72, 3.02, 4.12, .12, 2.59, 3.06, 1.245, .97), 1.12);
  palm = smin(palm, finger(x, y, z, 4), .98);
  palm = smin(palm, cap(x, y, z, -4.65, 3.38, 1.33, -2.96, 2.2, -1.17, 1.78, 1.25), 1.14);
  palm = smin(palm, cap(x, y, z, -2.92, 1.1, -2.14, -.04, 2.9, -2.38, .82, .94), .91);
  let curl = finger(x, y, z, 0);
  for (let i = 1; i < 4; i++) curl = smin(curl, finger(x, y, z, i), .097);
  palm = smin(palm, curl, .48);
  for (let i = 0; i < 4; i++) {
    const h = heads[i];
    palm = smin(palm, Math.hypot(x - h[0], y - h[1], z - h[2]) - [.83, .86, .786, .72][i], .54);
  }
  return lerp(cut(cut(palm, bar(x, y, z), .24), lever(x, y, z), .18), wrist, sstep(-1.3, .45, t));
}
function nail(x, y, z) {
  for (const e of nails) {
    const dx = x - e.p[0], dy = y - e.p[1], dz = z - e.p[2];
    if (dx * dx + dy * dy + dz * dz > 1.95) continue;
    const project = n => dx * n[0] + dy * n[1] + dz * n[2];
    const h = project(e.n);
    if (h < -.48 || h > .54) continue;
    const l = project(e.d) / e.l, w = project(e.s) / e.w;
    const edge = Math.max(Math.abs(l), Math.abs(w)) + .31 * Math.max(0, Math.abs(l) + Math.abs(w) - 1.33) - 1;
    if (edge < .36) return [sstep(.11, -.09, edge), l, h + e.w * .36 * w * w + .03 * l * l - .09, edge];
  }
}
/** Signed distance in centimetres from the riding hand. X points towards the lever, Y up, Z along the grip towards the little finger. */
export function sdf(x, y, z) {
  const d = base(x, y, z);
  if (Math.abs(d) > .72) return d;
  const n = nail(x, y, z);
  return n ? d + .057 * Math.tanh((n[2] - d) * 5) * n[0] - .014 * gau(n[3] - .11, .14) : d;
}
const gradient = ([x, y, z], e = .03) => norm([base(x + e, y, z) - base(x - e, y, z), base(x, y + e, z) - base(x, y - e, z), base(x, y, z + e) - base(x, y, z - e)]);
const lay = points => curve(points, points.length * 7).map(p => {
  for (let i = 0; i < 9; i++) p = add(p, gradient(p), -base(...p) * .85);
  return p;
});
const tendons = heads.map((h, i) => lay([at((i - 1.5) * .51, 2.1, -.4), add(mix(carp[i], h, .51), [0, 1.6, 0]), add(h, [0, 1, 0])]));
tendons.push(lay([[-6.3, 5.22, 1.97], [-5.4, 3.25, .1], [-4.1, 1.8, -1.9]]));
const veins = [
  [[1.18, 4.68, -1.92], [.43, 4.77, -.87], [-.89, 5.47, -.16], [-1.37, 5.72, 1.14], [-3.39, 6.72, 2.93], [-5.62, 7.31, 4.41]],
  [[.97, 4.57, .41], [.12, 5.12, .08], [-.89, 5.47, -.16]],
  [[.97, 4.42, 2.49], [-.36, 4.96, 2.86], [-1.37, 5.41, 2.59], [-1.96, 5.75, 3.12], [-3.39, 6.72, 2.93]],
  [[-.94, 4.9, -1.79], [-2.14, 5.42, -.14], [-2.39, 5.61, .11], [-2.69, 6., 1.35], [-3.39, 6.72, 2.93]],
].map(lay);
const folds = fingers.flatMap((j, i) => [1, 2].map(k => ({ p: j[k], t: norm(sub(j[k + 1], j[k - 1])), r: widths[i][k], strength: k === 1 ? .033 : .022 })));
function creases(x, y, z) {
  let h = 0;
  for (const { p, t, r, strength } of folds) {
    const a = x - p[0], b = y - p[1], c = z - p[2], d = a * a + b * b + c * c;
    if (d > r * r * 2.26) continue;
    const l = a * t[0] + b * t[1] + c * t[2] + .1 * noise(2.2 * a, b * 3, c * 2.5) + .1 * c * c;
    h += (gau(l, .032) + gau(l - .18, .046) * .65 + gau(l + .21, .033) * .52) * strength * sstep(2.26, 1, d / (r * r));
  }
  const a = along(x, y, z) + .15 * Math.sin(z * 2.1) + .07 * noise(x, y, z);
  return h + sstep(5.2, 3.75, y) * (.009 * gau(a + .8, .075) + .006 * gau(a + .24, .061));
}
export function cells(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  let a = 9, b = 9;
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
    const h = (X + i) * 7919 + (Y + j) * 104729, m = Z + k;
    const d = Math.hypot(X + i + hash(h, m) - x, Y + j + hash(h + 1, m + 311) - y, m + hash(h + 2, m + 719) - z);
    if (d < a) { b = a; a = d; } else if (d < b) b = d;
  }
  return b - a;
}
export function micro(x, y, z) {
  let h = 0;
  for (const line of tendons) {
    const [d, u] = near(line, x, y, z);
    h += .038 * gau(d, .39) * sstep(0, .29, u) * sstep(1, .7, u);
  }
  for (const line of veins) h += .016 * gau(near(line, x, y, z)[0], .164);
  const f = cells(x * 8 + noise(y, z, x), y * 7, z * 10);
  return (h - creases(x, y, z) - .004 * sstep(.24, 0, f)) * sstep(1.43, -.6, along(x, y, z)) + .009 * fbm(x * 2.8, y * 2.6, z * 2.45, 3);
}
export const SKIN = [214 / 255, 167 / 255, 142 / 255];
export function color(x, y, z, n) {
  const mottling = fbm(x * .74, y * .74, z * .74, 3), fine = noise(x * 7, y * 7, z * 7);
  const back = sstep(-.4, .45, dot(n, up)), tint = 1 + .044 * mottling + .023 * fine;
  let c = mix([.861, .581, .495], SKIN, .35 + .65 * back).map(v => v * tint);
  let pink = 0, bone = 0;
  for (const p of heads) {
    const d = Math.hypot(x - p[0], y - p[1] - .75, z - p[2]);
    pink = Math.max(pink, gau(d - .91, .54)); bone = Math.max(bone, gau(d, .59));
  }
  for (const j of folds) pink = Math.max(pink, gau(Math.hypot(x - j.p[0], y - j.p[1], z - j.p[2]), j.r * 1.18));
  c = mix(c, [.85, .482, .391], .355 * pink); c = mix(c, [.93, .774, .68], .4 * bone);
  for (const v of veins) c = mix(c, [.57, .58, .55], .17 * gau(near(v, x, y, z)[0], .217));
  for (const v of tendons) c = mix(c, [.894, .732, .633], .18 * gau(near(v, x, y, z)[0], .32));
  c = mix(c, [.61, .325, .267], Math.min(.38, 10 * creases(x, y, z)));
  const contact = 1 - sstep(.04, .45, Math.min(bar(x, y, z), lever(x, y, z)));
  c = mix(c, [.94, .74, .66], .56 * contact);
  const plate = nail(x, y, z);
  if (plate) c = mix(c, mix([.903, .666, .603], [.95, .855, .77], sstep(.67, .89, plate[1])), plate[0]);
  c = mix(c, [215 / 255, 162 / 255, 138 / 255], sstep(-1.75, 1.5, along(x, y, z)) * .9);
  const shade = sstep(-.8, -2.75, y) * sstep(3.35, 1.1, Math.abs(x));
  return [c, .526 + .05 * fine - .05 * bone - .18 * (plate?.[0] ?? 0), 1 - .39 * shade];
}
export const occ = (x, y, z) => Math.min(sdf(x, y, z), bar(x, y, z), lever(x, y, z));
export const clay = (x, y, z) => Math.min(sdf(x, y, z) - micro(x, y, z), bar(x, y, z), lever(x, y, z));
export const tint = (x, y, z, n) => sdf(x, y, z) > .1 ? [.05, .05, .05] : color(x, y, z, n)[0].map(v => v ** 2.2);
export const views = [[-36, 39, -15, 0, 1, 0], [-32, 63, 9, 0, 1, 0], [55, 33, -17, 0, 1, 0], [-50, 16, -90, 0, 1, 0]];
