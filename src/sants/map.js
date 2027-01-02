import { doorsOf } from '../transit/doors.js';
import { ENTRANCES, FIXTURES, GATES, ISLANDS, PIT, RUN, SERVICES, WIDTH, X, Z, YAW, local, world } from './plan.js';

function name(x, z, text, turn = YAW) {
  const [a, b] = world(x, z);
  return { x: a, z: b, text, turn };
}

export function stationMap(platform) {
  const metro = doorsOf('sants-estacio').map(d => [...local(d), d.kind]).filter(([x, z]) => Math.abs(x) < 63 && Math.abs(z) < 70);
  const islands = platform ? [platform.service] : ISLANDS;
  const names = platform ? [
    ...platform.service.stairs.map(({ z, dir }) => name(platform.service.axis, z + dir * RUN, '↑ Sortida')),
    ...[-1, 1].map(d => name(platform.service.axis + d * platform.service.trainX, 0, `Via ${platform.service.first + (d > 0)}`, YAW + Math.PI / 2)),
  ] : [
    name(0, -68, 'Països Catalans'), name(0, 68, 'Joan Peiró · Taxi'),
    ...metro.map(([a, b, kind]) => name(a, b, kind === 2 ? 'Ascensor L5' : 'Metro L5 · L3', YAW + Math.PI / 2)),
    ...SERVICES.flatMap(q => [name(q.x, q.front, q.screening ? 'AVE A' : q.name), name(...q.machine, 'Bitllets')]),
    ...GATES.filter(q => q.letter && q.letter !== 'A' && !q.secondary).map(q => name(q.x, q.z, q.letter)),
    ...islands.map(q => name(q.axis, q.stairs[0].z, q.pair)),
  ];
  for (const q of islands) names.push(name(...q.lift, platform ? 'Ascensor' : '↕'));
  return {
    names, zoom: platform ? 4.5 : 1.65,
    draw(g, x, z, k, cx, cy, w, h, night, angle = YAW) {
      g.save();
      const ground = night ? '#354450' : '#fffaf1', wall = night ? '#8a9ca7' : '#84939d';
      g.fillStyle = night ? '#15212a' : '#c7d4da'; g.fillRect(0, 0, w, h);
      g.setTransform(k, 0, 0, k, cx + (X - x) * k, cy + (Z - z) * k); g.rotate(angle);
      const rect = (colour, a, b, width, length) => { g.fillStyle = colour; g.fillRect(a - width / 2, b - length / 2, width, length); };
      if (platform) {
        const { axis, start, end, colour, edge, trainX } = platform.service;
        rect(ground, axis, (start + end) / 2, edge * 2, end - start);
        const train = platform.consist;
        for (const d of [-1, 1]) for (const rail of [-1, 1]) rect(wall, axis + d * trainX + rail * platform.service.gauge / 2, (start + end) / 2, .24, end - start);
        for (const section of train?.sections || []) rect(colour, axis + trainX, section.centre, 3, section.length - .4);
        for (const door of train?.doors || []) rect('#38cb87', axis + edge, door.z, 1.6, door.w);
      } else {
        rect(ground, 0, 0, 126, 140);
        rect(ground, 65.25, -45, 4.5, 48);
        for (const [a, b, width, length] of FIXTURES) rect(wall, a, b, Math.max(width, 1), Math.max(length, 1));
        for (const q of GATES) rect(q.entry ? q.service.colour : '#309276', q.x, q.z, 2 * q.half, 2.4);
        for (const [a, b, kind] of metro) {
          if (kind === 2) rect('#309276', a, b, 3, 3);
          else rect('#ce1b32', a, b, 4, 6);
        }
        for (const { x, z, half } of ENTRANCES) rect('#37ae89', x, z, 2 * half, 2);
      }
      for (const q of islands) {
        rect('#309276', ...q.lift, 2.5, 2.5);
        const length = platform ? RUN : PIT;
        for (const { z, dir, arrivals } of q.stairs) rect(arrivals ? '#309276' : q.colour, q.axis, z + dir * length / 2, WIDTH * 2, length);
      }
      g.restore();
    },
  };
}
