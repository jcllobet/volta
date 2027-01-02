import { cellOf, KERB_Y } from '../pack.js';
import { LANE, SQUARES, level, offset, onRambla, section, station, world } from './plan.js';

function place(o, s, t) {
  [o.x, o.z] = world(s, t);
}

export function furnishRambla({ cx, cz, K, L }) {
  if (cx < -1 || cx > 1 || cz < 0 || cz > 2) return;
  for (const tree of K.tree) {
    if (!onRambla(tree.x, tree.z)) continue;
    const s = station(tree.x, tree.z), { centre, half } = section(s), t = offset(tree.x, tree.z) - centre;
    if (Math.abs(t) > half + LANE) continue;
    place(tree, s, centre + Math.sign(t) * Math.min(half - 1.4, Math.abs(t)));
    tree.pitScale = 1.46;
  }
  for (const pole of [...K.lamp, ...K.signal, ...(L.bus_stop || [])]) {
    if (!onRambla(pole.x, pole.z)) continue;
    const s = station(pole.x, pole.z), { centre, half } = section(s), t = offset(pole.x, pole.z) - centre;
    const side = Math.sign(t) || 1, outside = Math.abs(t) > half + LANE / 2;
    place(pole, s, centre + side * (outside ? half + LANE + .6 : half - .55));
  }
  for (const [id, items] of Object.entries(L.things)) {
    L.things[id] = items.filter(o => {
      if (!onRambla(o.x, o.z)) return true;
      const s = station(o.x, o.z), { centre, half } = section(s), t = offset(o.x, o.z) - centre;
      if (/^(contenidor_|terrassa|fallen_leaves|gutter_litter|trade_bin)/.test(id)) return false;
      if (id === 'aparcabicis' && Math.abs(t) > half - 2) return false;
      if (id === 'quiosc' && Math.abs(t) < 4.5) {
        place(o, s, centre - half + 2.8);
        o.yaw = Math.PI / 3;
      } else if (Math.abs(t) < 3 || Math.abs(t) > half - 1.1 && Math.abs(t) < half + LANE + 1.2) return false;
      return true;
    });
  }
  const add = (kind, s, t, yaw) => {
    const [x, z] = world(s, t);
    if (cellOf(x) !== cx || cellOf(z) !== cz) return;
    const list = L[kind] ??= [];
    if ([...K.tree, ...K.lamp, ...list].some(o => Math.hypot(o.x - x, o.z - z) < 1.3)) return;
    list.push({ x, z, y: KERB_Y, yaw, state: {}, id: list.length });
  };
  for (const [a, b] of SQUARES) for (let s = a + 2; s < b; s += 4) {
    const { centre, half } = section(s);
    for (const side of [-1, 1]) add('bollard', s, centre + side * (half - .45), 0);
  }
  for (let s = 170; s < 1200; s += 26) {
    if (level(s) || level(s - 3) || level(s + 3)) continue;
    const { centre, half } = section(s), side = s % 52 < 26 ? 1 : -1;
    add('park_bench', s, centre + side * (half - 2.1), Math.PI / 3 + (side > 0 ? Math.PI : 0));
  }
}
