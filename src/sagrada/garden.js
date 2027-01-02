import { hash } from '../data.js';
import { toOwn, toWorld } from '../inside/plan.js';

/** Walk the mapped bank in the church frame. The right normal points out of the pond. */
export function* lakeEdge(c) {
  const edges = c.pack.lines('pondedge');
  for (let j = 0; j < edges.n; j++) {
    const path = edges.of(j);
    const at = i => {
      const [x, z] = toOwn(path[i], path[i + 1]);
      return [x, -z];
    };
    const [x, d] = at(0);
    if (Math.abs(x) > 28 || d < 97 || d > 156) continue;
    for (let i = 2; i < path.length; i += 2) yield [at(i - 2), at(i)];
  }
}

export function plantGaudi(c, all, forest, streets) {
  const plant = (key, a, d, size, yaw, tree = false) => {
    const [x, z] = toWorld(a, -d), [name, variant] = key.split('/');
    const kind = forest.by.get(name)[variant], tint = hash(x * 7 | 0, z * 7 | 0);
    all.push({ kind, x, z, y: .135, yaw: yaw ?? tint * 6.28, sx: size, sy: size * (.84 + .24 * tint), tint, phase: hash(z, x) });
    if (tree) streets.post(x, z, .19 * size);
  };
  for (const [[x, d], [u, v]] of lakeEdge(c)) {
    const dx = u - x, dd = v - d, length = Math.hypot(dx, dd), steps = Math.ceil(length / 1.65);
    for (let j = 0; j < steps; j++) {
      const t = (j + .5) / steps, seed = hash(x * 13 + j | 0, d * 9 | 0), away = .45 + seed * .67;
      const a = x + t * dx + away * dd / length, b = d + t * dd - away * dx / length;
      if (b > 149 && Math.abs(a) < 8 || a > 22 && b < 126) continue;
      if (streets.surface(...toWorld(a, -b)) !== 2) continue;
      const shrub = seed < .13 ? 'agave/0' : seed < .48 ? 'shrub/1' : seed < .81 ? 'shrub/2' : 'oleander/0';
      plant(shrub, a, b, .5 + seed * .39, Math.PI / 4 - Math.atan2(dd, dx));
    }
  }
  for (const [a, d, spread, count] of [[-13,99,4,11], [5,99,3,7], [18,100,3,8], [-21,111,3,7], [20,147,2,6], [44,112,4,9], [-45,115,5,11], [-40,95,3,7], [37,98,3,5]]) {
    for (let i = 0; i < count; i++) {
      const angle = i * 2.4, r = spread * Math.sqrt(i / count), x = a + r * Math.cos(angle), z = d + r * Math.sin(angle);
      if (streets.surface(...toWorld(x, -z)) === 2) plant(['shrub/0', 'oleander/0', 'shrub/1', 'agave/0'][i % 4], x, z, .54 + .47 * hash(i, a));
    }
  }
  for (const [x, d, key, size] of [[-35,91,'palm/2',.84], [-42,99,'palm/0',.79], [42,102,'palm/2',.87], [-22,111,'palm/1',.79], [23,145,'palm/0',.81], [-56.7,91,'nettle_tree/0',.88], [-56.7,99,'nettle_tree/0',.8], [62,89,'pagoda_tree/0',.92], [62,96,'pagoda_tree/0',.84]]) {
    plant(key, x, d, size, undefined, true);
  }
}
