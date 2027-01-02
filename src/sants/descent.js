import { Way } from '../transit/kit/shape.js';
import { escalator, passage } from '../transit/kit/halls.js';
import { DROP, PIT, RIM, RUN, WIDTH } from './plan.js';

const INNER = 1.05;

function flight(r, stair, index) {
  const { S, finish, stone, ink, trim, lamp, sign } = r, { z, dir, up } = stair;
  const F = S.floors, zone = `e${index}`, way = new Way([[0, z], [0, z + dir * RUN]]);
  const wall = finish('#cacac3', 'panel', { size: [110, 53], joint: '#828485', gloss: .42 });
  const run = (RUN - 1.5) / 2;
  F.link('platform', zone);
  const { light } = passage(S, way, {
    zone, w: INNER, open: DROP, long: PIT, pit: { half: INNER }, y: DROP, h: 3,
    segs: [[run, -DROP / 2], [1.5, 0], [run, -DROP / 2]],
    floor: stone, roof: ink, wall: [], bare: true,
  });
  light.box[0] = -WIDTH; light.box[3] = WIDTH;
  for (const side of [-1, 1]) {
    F.lay(way, side * INNER, 1.2, side * WIDTH, 0, DROP, DROP, { top: 4 });
    F.fence(way, [side * WIDTH, 1.2], [side * WIDTH, 0], DROP - .3, DROP + 1.1);
    const offset = side * 1.84;
    escalator(S, way, offset, 0, RUN, DROP, 0, up ? -1 : 1, light);
    const steps = S.zones.get(zone).find(o => o.isInstancedMesh && o.parent !== S.group);
    steps.matrix.copy(steps.parent.matrix); steps.matrixAutoUpdate = false;
    const parent = steps.parent;
    S.group.add(steps); parent.removeFromParent();
  }
  S.room(light, k => k.along(way, () => {
    for (const d of [-1, 1]) {
      const x = WIDTH * d;
      k.box(x - .07, 0, -RUN, x + .07, DROP - .04, 0, wall);
      k.box(x - .08, .1, -RUN, x + .08, .24, 0, ink);
      k.box(x - .09, 1.48, -RUN, x + .09, 1.65, 0, trim);
      k.box(d * 1.45 - .07, DROP - .45, -RUN, d * 1.45 + .07, DROP - .39, -PIT, lamp);
    }
    k.box(-WIDTH, 0, -.16, WIDTH, DROP - .05, -.04, wall);
    k.box(-WIDTH, DROP - .38, -RUN, WIDTH, DROP, -PIT, ink);
    k.box(-WIDTH, 3.78, -RUN, WIDTH, DROP, -RUN + .18, wall);
    k.box(-WIDTH, 2.92, -RUN, WIDTH, 3.78, -RUN + .24, ink);
    k.box(-WIDTH, 2.91, -RUN + .21, WIDTH, 2.95, -RUN + .26, lamp);
  }));
  const base = z + dir * RUN;
  sign('↑  Sortida  ·  Vestíbul', 0, 2.95, base + dir * .025, 4.9, .8, dir > 0 ? 0 : Math.PI, '#136453', 'Metro  L3  L5');
  sign(`Vies ${S.service.pair}`, 0, 2.95, base - dir * .26, 4.9, .8, dir > 0 ? Math.PI : 0, S.service.colour, S.service.description);
  F.in('platform');
  for (const side of [-1, 1]) F.fence(way, [side * WIDTH, 0], [side * WIDTH, -RUN], 0, DROP);
  F.fence(way, [-WIDTH, 0], [WIDTH, 0], 0, DROP - .3);
  const door = S.world(0, DROP, z + dir * PIT / 2, dir > 0 ? Math.PI : 0);
  S.mouths.push({ id: `${S.id}-${index}`, station: S.id, S, door, ...door, top: door.y + RIM, zone, stair, half: WIDTH, open: PIT });
}

export function descent(r, light) {
  const { S, trim, ink, lamp, sign, finish } = r, { service } = S;
  service.stairs.forEach((stair, index) => flight(r, stair, index));
  const x = service.lift[0] - service.axis, z = service.lift[1], front = x - .91;
  const way = new Way([[front, z], [front - 2, z]]);
  S.enclosedLifts = true;
  S.lifts.push({ way, zone: 'platform', y0: 0, y1: DROP, light, up: true });
  S.room(light, s => {
    const panel = finish('#88939b', 'panel', { size: [58, 112], joint: '#405157', gap: .26 });
    for (const d of [-1, 1]) {
      const face = z + d * 1.14, angle = d < 0 ? Math.PI : 0;
      s.box(front, 0, face - d * .17, x + 1, DROP, face - d * .01, panel);
      s.box(front, 0, face - .02, x + 1, .2, face + .02, ink);
      s.box(front, 1.23, face - .02, x + 1, 2.82, face + .02, ink);
      s.box(front, 2.82, face - .04, x + 1, 2.86, face + .04, lamp);
      const left = service.first + (d < 0), right = service.first + (d > 0);
      sign(`← ${left}     ${right} →`, x + .045, 1.99, face + d * .03, 1.88, .8, angle, service.colour);
      sign(d < 0 ? 'Ascensor  →' : '←  Ascensor', x + .045, 1.27, face + d * .03, 1.88, .68, angle, '#136453', 'Sortida · Metro');
    }
    s.box(x + .9, 0, z - 1.1, x + 1, DROP, z + 1.1, trim);
    s.box(front, 2.05, z - 1.08, x + 1, DROP, z + 1.08, ink);
  });
  sign('Ascensor', front - .03, 2.13, z, 2, .51, -Math.PI / 2, '#136453', 'Vestíbul');
  for (const d of [-1, 1]) S.floors.wall([front, z + d * 1.06], [x + 1, z + d * 1.06]);
  S.floors.wall([x + 1, z - 1.06], [x + 1, z + 1.06]);
}
