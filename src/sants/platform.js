import { H } from '../land.js';
import { KERB_Y } from '../pack.js';
import { descent } from './descent.js';
import { room } from './room.js';
import { train } from './train.js';
import { DROP, ISLANDS, RUN, WIDTH, world } from './plan.js';

function tracks(s, r, service, d) {
  const { finish, ink, stone, trim, lamp, sign } = r;
  const { axis, start, end, trainX, gauge, first } = service;
  const rail = finish('#494644', 'metal'), slab = finish('#858787', 'concrete');
  const next = ISLANDS[ISLANDS.indexOf(service) + d];
  const x = trainX * d, outside = next ? next.axis - axis : d * (trainX + 3.5);
  const post = next ? outside / 2 : outside, number = first + (d > 0);
  function pair(a, width) {
    for (const side of [-1, 1]) {
      const at = a + side * (width + .104) / 2;
      s.box(at - .07, -.9, start, at + .07, -.73, end, rail, 'yY');
      s.box(at - .052, -.73, start, at + .052, -.69, end, trim, 'y');
    }
    for (const y of [3.8, 4.22]) s.box(a - .018, y, start, a + .018, y + .036, end, rail);
  }
  pair(x, gauge);
  for (let z = start; z < end; z += .8) s.box(x - 1.3, -1.04, z, x + 1.3, -.9, z + .22, slab, 'y');
  if (next) {
    const near = outside - d * next.edge, far = outside + d * next.edge;
    pair(outside - d * next.trainX, next.gauge);
    s.box(Math.min(near, far), -1.05, start, Math.max(near, far), 0, end, stone);
    s.floor(near + d * .48 - .21, start, near + d * .48 + .21, end, .009, finish('#edb33a'));
    for (const side of [-1, 1]) s.box(outside + side * 3 - .1, 4, start, outside + side * 3 + .1, 4.13, end, lamp);
    for (let z = start + 5; z < end; z += 10) {
      s.box(outside - .34, 0, z - .34, outside + .34, 4.7, z + .34, slab);
      s.box(post - .3, -1, z - .43, post + .3, 5, z + .43, slab);
    }
  }
  const wall = next ? outside + d * next.edge : outside;
  s.box(wall - .18, -1.05, start, wall + .18, 5, end, slab);
  s.box(wall - .21, 1.25, start, wall + .21, 2.05, end, ink);
  s.box(wall - .22, 1.21, start, wall + .22, 1.26, end, finish(service.colour));
  for (let z = start + 10; z < end; z += 20) {
    sign('Barcelona Sants', wall - d * .23, 1.3, z, 4.8, .7, -d * Math.PI / 2);
    s.box(d * 3.6 - .47, 2.96, z - .08, d * 3.6 + .47, 3.94, z + .08, ink);
    s.box(d * 3.6 - .04, 3.94, z - .035, d * 3.6 + .04, 5, z + .035, trim);
    for (const side of [-1, 1]) sign(String(number), d * 3.6, 3, z + side * .09, .88, .9, side < 0 ? Math.PI : 0, '#152436');
  }
}

function island(s, r, service) {
  const { S, finish, trim, ink, stone, lamp, sign } = r;
  const { start, end, pair, stairs, edge, trainX } = service, floor = S.floors;
  const slab = finish('#858787', 'concrete'), dark = finish('#0c0e11');
  const ballast = finish('#534e4b', 'ballast'), paint = finish('#edb33a');
  const tactile = finish('#e6c26c', 'tactile', { size: [4, 4] }), band = finish(service.colour);
  floor.in('platform');
  floor.flat(-edge, start, edge, end, 0, { top: 4.65 });
  floor.wall([-edge, start], [-edge, end]);
  if (!service.via) floor.wall([edge, start], [edge, end], -1, 1);
  s.floor(-25, start, 25, end, -1.05, ballast);
  const wells = stairs.map(({ z, dir }) => [Math.min(z, z + dir * RUN), Math.max(z, z + dir * RUN)]).sort((a, b) => a[0] - b[0]);
  let roof = start;
  for (const [a, b] of wells) {
    s.ceil(-25, roof, 25, a, 5, slab);
    s.ceil(-25, a, -WIDTH, b, 5, slab); s.ceil(WIDTH, a, 25, b, 5, slab);
    roof = b;
  }
  s.ceil(-25, roof, 25, end, 5, slab);
  s.box(-edge, -1.05, start, edge, 0, end, stone, 'y');
  for (const z of [start, end]) {
    s.box(-25, -1.04, z - .08, 25, 5, z + .08, dark);
    s.box(-edge, 0, z - .15, edge, 1.12, z + .15, ink);
    floor.wall([-edge, z], [edge, z]);
    sign('Fi d’andana', 0, .35, z + (z === start ? .16 : -.16), 2.4, .55, z === start ? 0 : Math.PI, '#a02a32');
  }
  for (const d of [-1, 1]) {
    const strip = (offset, half, height, material) => {
      const x = d * (edge - offset);
      s.floor(x - half, start, x + half, end, height, material);
    };
    strip(.71, .21, .009, tactile); strip(1.05, .065, .01, paint); strip(.17, .13, .012, trim);
  }
  for (let z = start; z < end; z += 5) {
    for (const d of [-1, 1]) {
      const x = d * 3.32;
      s.box(x - .17, 4.02, z, x + .17, 4.2, z + 4.94, trim);
      s.box(x - .12, 3.98, z, x + .12, 4.02, z + 4.7, lamp);
      s.box(d * trainX - .1, 4.22, z, d * trainX + .1, 5, z + .18, ink);
    }
    if (wells.some(([a, b]) => z >= a - .7 && z <= b + .7)) continue;
    s.box(-23, 4.58, z, 23, 5, z + .45, ink);
    if (z % 10 || wells.some(([a, b]) => z >= a - 4 && z <= b + 4) || Math.abs(z - service.lift[1]) < 3 || Math.abs(z - end) < 3 || z === start) continue;
    s.box(-.34, 0, z - .34, .34, 4.6, z + .34, slab);
    s.box(-.36, 1.1, z - .36, .36, 2.55, z + .36, band);
    floor.block(-.34, z - .34, .34, z + .34);
    if (z % 20) continue;
    const nearest = stairs.reduce((a, b) => Math.abs(z - a.z) < Math.abs(z - b.z) ? a : b);
    s.box(-3, 2.63, z - .49, 3, 3.79, z + .49, ink);
    for (const d of [-1, 1]) {
      const angle = d < 0 ? Math.PI : 0, out = d * (z - nearest.z) > 0;
      sign(out ? '↑  Sortida  ·  Metro' : `Vies ${pair}`, 0, 2.67, z + d * .5, 5.86, 1.04, angle, out ? '#155546' : '#152436', service.description);
    }
  }
}

function passengerRoutes(S) {
  const { stairs, lift, trainX } = S.service;
  const stair = stairs.find(q => q.up) || stairs[0];
  const { dir, z } = stair, zone = `e${stairs.indexOf(stair)}`;
  const landing = z + dir * (RUN + 1.8);
  for (const seat of S.consist?.seats || []) {
    if (Math.abs(seat.x) < 1) continue;
    const position = S.world(trainX + seat.x, 0, seat.z, seat.yaw);
    S.seats.push({ ...position, high: seat.y, zone: 'platform', aboard: seat });
  }
  const stops = S.consist?.doors.map(d => d.z) || Array.from({ length: 9 }, (_, i) => landing + (i - 4) * 12);
  for (const at of stops) {
    const side = S.consist ? 1 : -1;
    for (const gap of [-3.6, -1.7, 1.8, 3.6]) {
      const offset = at + gap;
      if (Math.abs(offset - landing) < 1.7 || Math.abs(offset - lift[1]) < 2) continue;
      const spot = S.world(side * 3.43, 0, offset, side * Math.PI / 2);
      S.spots.push({ ...spot, look: spot.yaw, side, zone: 'platform' });
    }
    const x = side * 3.55;
    const pts = [S.world(x, 0, at), S.world(x, 0, landing), S.world(0, 0, landing), S.world(0, 0, z + dir * RUN), S.world(0, DROP, z)];
    S.routes.push({ pts, zones: ['platform', zone], side });
  }
}

export function platform(service) {
  const { start, end, axis, trainX } = service;
  const light = {
    box: [-25, -1.05, start, 25, 5, end], amb: [.16, .17, .18],
    tubes: [-18, -3.32, -.9, 3.32, trainX, 18].map(x => [x, x === trainX ? 2.27 : 3.9, start, x, x === trainX ? 2.27 : 3.9, end, x === trainX ? 1.1 : 2.4, .12]),
  };
  const r = room(`sants-${service.name}-${service.pair}`, axis, H(...world(axis, 0)) + KERB_Y - DROP, light), { S } = r;
  S.service = service;
  const deck = S.room(light, s => island(s, r, service));
  S.room(light, s => {
    for (const side of [-1, 1]) tracks(s, r, service, side);
    if (service.via) {
      S.consist = train(s, r, service, light);
      const { sections, doors } = S.consist, { edge } = service;
      const a = sections[0].centre - sections[0].length / 2, b = sections.at(-1).centre + sections.at(-1).length / 2;
      S.floors.wall([edge, start], [edge, a], -1, 1);
      let panel = a;
      for (const { x, lining, z, w } of doors) {
        const left = z - w / 2, right = z + w / 2;
        S.floors.wall([edge, panel], [edge, left], -1, 3.2);
        S.floors.wall([edge, left], [edge, right], -1, 3.2, { edge: true, screen: true });
        for (const jamb of [left, right]) {
          S.floors.wall([edge, jamb], [trainX + lining, jamb], -1, 3.2);
          S.consist.floor.wall([x, jamb], [lining, jamb]);
        }
        panel = right;
      }
      S.floors.wall([edge, panel], [edge, b], -1, 3.2);
      S.floors.wall([edge, b], [edge, end], -1, 1);
    }
  });
  descent(r, light);
  passengerRoutes(S);
  return r.finishRoom(deck);
}
