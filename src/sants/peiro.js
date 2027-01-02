function shelter(x, z, angle, length, width, top, supports) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const point = (u, v) => [x + c * u - s * v, z + s * u + c * v];
  return { x, z, angle, length, width, top, supports, point };
}

const short = shelter(-50.61, 82.95, .763, 17.1, 3.83, 3.4, [-7.2, -2.5, 6.6]);
const long = shelter(-31.4, 101.52, .769, 25.55, 3.98, 3.45, [-11, -5.5, 0, 5.5, 11]);
export const TAXI_SHELTERS = [short, long];
export const TAXI_POSTS = TAXI_SHELTERS.flatMap(q => q.supports.map(u => [...q.point(u, -1), .26, .26]));

/** Resolve the loading bay on the existing one-way road. Leave the zebra crossing and the bend clear. */
export function taxiRank(streets, world, rows) {
  const centre = u => streets.nearest(...world(...long.point(u, long.width / 2 + 4.9)), 2);
  const a = centre(10.8), b = centre(-10.8);
  if (!a || !b || a.e !== b.e || b.s - a.s < 18 || !streets.one[a.e] || streets.w[a.e] < 8) return;
  if (rows.some(([e, side, from, to]) => e === a.e && side === 1 && from < b.s && to > a.s)) return;
  return { x: a.x, z: a.z, row: [a.e, 1, a.s, b.s, 't'] };
}

export function taxiShelters(k, far, layers, label) {
  const { box, cyl, put } = k;
  const dark = 0x243546, metal = 0x9ca9aa, yellow = 0xf3b823;
  for (const { x, z, angle, length, width, top, supports, point } of TAXI_SHELTERS) {
    const place = (slot, ...parts) => layers[slot].push(...put(parts, { at: [x, 0, z], rot: [0, -angle, 0] }));
    place('paint', box(length, .16, width, dark, 0, top - .15, 0));
    place('metal', box(length, .07, width - .06, metal, 0, top - .035, 0));
    for (const u of supports) {
      place('metal', cyl(.12, .12, top + .3, dark, 8, u, top / 2 - .3, -1));
      if (far) continue;
      place('metal', box(.16, .15, width - .12, metal, u, top - .3, 0), box(.23, .42, .23, metal, u, .23, -1));
      place('paint', cyl(.126, .126, .12, yellow, 8, u, 1.18, -1));
    }
    for (const d of [-1, 1]) {
      const edge = d * width / 2;
      place('paint', box(length, .09, .04, yellow, 0, top - .1, edge));
      if (far) continue;
      place('glow', box(length - .4, .04, .08, 0xfff1d8, 0, top - .25, edge - d * .24));
      place('paint', box(3.24, .81, .12, dark, 0, top - .6, edge));
      const [a, b] = point(0, edge + d * .07);
      label(a, top - .6, b, (d < 0 ? Math.PI : 0) - angle, 3.2, .78, 6);
    }
    if (!far) for (let u = -length / 2 + 1; u < length / 2; u += 1.1) {
      place('metal', box(.046, .025, width - .12, metal, u, top + .01, 0));
    }
  }
}
