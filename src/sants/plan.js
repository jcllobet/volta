import { project } from '../city.js';
import { PLAZA_BLOCKS } from './plaza.js';
import { TAXI_POSTS } from './peiro.js';
import { BENCHES, COLUMNS as HALL_COLUMNS, KIOSKS } from './fixtures.js';

export { BENCHES, KIOSKS };

export const AT = [41.379, 2.14];
export const YAW = Math.atan2(.7725, .635);
const [x0, z0] = project(...AT), c = Math.cos(YAW), s = Math.sin(YAW);
export const CENTRE = [12.7, -17.5];
export const X = x0 + CENTRE[0], Z = z0 + CENTRE[1];
/** Metres from the concourse centre. Positive x faces the park, positive z faces Joan Peiró. */
export const local = p => [c * (p.x - X) + s * (p.z - Z), c * (p.z - Z) - s * (p.x - X)];
export const world = (x, z) => [X + c * x - s * z, Z + s * x + c * z];

export function inHall(p) {
  if (Math.abs(p.x - X) > 100 || Math.abs(p.z - Z) > 100) return false;
  const [x, z] = local(p);
  return Math.abs(x) < 63 && Math.abs(z) < 71 || x >= 63 && x < 67.5 && z > -69 && z < -21;
}

export const SQUARES = [
  { id: 'paisos-catalans', name: 'Plaça dels Països Catalans', side: -1 },
  { id: 'joan-peiro', name: 'Plaça de Joan Peiró', side: 1 },
];
export const GAP = .93, WIDTH = 2.55, PIT = 8.1, RIM = .05, RUN = 14.4, DROP = 6.95;

function area(info, layout, axes) {
  const platforms = axes.map(([first, axis, liftX, direction]) => {
    const pair = `${first}–${first + 1}`, stopped = info.via === first + 1;
    const via = stopped ? info.via : null, destination = stopped ? info.destination : null;
    return {
      ...layout, first, pair, axis, via, destination, name: info.name, colour: info.colour,
      trainX: layout.edge + 1.5, lift: [liftX, layout.liftZ],
      description: stopped ? `Via ${via}  ·  ${destination}` : direction,
    };
  });
  return { ...info, platforms, boarding: platforms.find(q => q.via) };
}

export const SERVICES = [
  area({
    name: 'AVE', tracks: '1–6', via: 4, colour: '#92265f', destination: 'Madrid Puerta de Atocha',
    left: -53, right: -6.9, front: -21, back: 20, x: -29, exits: [-40], machine: [-18, -31],
    screening: [{ x: -29, letter: 'A', count: 6, wide: 2 }, { x: -47, letter: 'B', count: 2, wide: 1 }, { x: -12, letter: 'C', count: 2, wide: 0 }],
    tickets: -13.6, arrivals: { front: 28, back: 41.5, exits: [-39, -18] },
  }, {
    stairs: [{ z: -9, dir: 1 }, { z: 32.5, dir: 1, up: true, arrivals: true }],
    liftZ: 12, start: -235, end: 230, edge: 5.25, gauge: 1.435,
  }, [[1, -46, -46, 'Alta velocitat'], [3, -28, -28], [5, -10.5, -10.5, 'Alta velocitat']]),
  area({
    name: 'Rodalies', tracks: '7–14', via: 12, colour: '#de5613', destination: 'R2 Nord · Aeroport',
    left: 4, right: 67, front: -22, back: -67.7, x: 34, exits: [15, 41], machine: [26, -13],
  }, {
    stairs: [{ z: -59.5, dir: -1 }, { z: -36, dir: 1, up: true }], liftZ: -51, start: -250, end: 150, edge: 4.65, gauge: 1.668,
  }, [
    [7, 9, 11.5, 'Pl. Catalunya  ·  Sentit l’Hospitalet'], [9, 27.25, 29.75, 'Pl. Catalunya  ·  Sentit nord'],
    [11, 45.5, 48], [13, 63.75, 63.75, 'Pg. de Gràcia  ·  Sentit nord'],
  ]),
];
export const ISLANDS = SERVICES.flatMap(q => q.platforms);
export const DESKS = KIOSKS.flatMap(kiosk => {
  const [x, z, width, length, label] = kiosk;
  if (label === 'Taquilles') return [-3, -1, 1, 3].map(i => ({
    kiosk, x: x + i * width / 8, z: z - length / 2, yaw: 0, service: SERVICES[i < 0 ? 0 : 1],
  }));
  if (label === 'Informació' || label === 'Atenció al viatger') return [{ kiosk, x: x - width / 2, z, yaw: -Math.PI / 2 }];
  return [];
});
export const WALLS = [], COLUMNS = [...HALL_COLUMNS], POSTS = [];
export const ENTRANCES = [];
const sidelights = [];
function entrance(x, z, width) {
  const half = 2, pocket = width / 2 - half;
  ENTRANCES.push({ x, z, width, half });
  for (const d of [-1, 1]) sidelights.push([x + d * (half + pocket / 2), z, pocket, .18]);
}
for (const d of [-1, 1]) {
  for (const i of [-2, -1, 0, 1, 2]) entrance(i * 5.6, d * 70, 5.6);
  for (const x of [-40, 40]) entrance(x, d * 70, 12);
}

export const BARRIERS = [], GATES = [], RAILINGS = [];
const POST = .38;

function readers(x, entry, pairs) {
  const half = .45, lanes = [{ x, entry }];
  for (let i = 0; i < pairs; i++) {
    const offset = GAP + POST + half + i * (2 * half + POST);
    for (const side of [-1, 1]) lanes.push({ x: x + side * offset, entry, half, secondary: true });
  }
  return lanes;
}

function filters({ x, letter, count, wide }) {
  const lanes = Array.from({ length: count }, (_, i) => ({
    x: x + 3.6 * (i - wide), entry: true, letter, half: i === wide ? GAP : .64, secondary: i !== wide,
  }));
  for (let i = 0; i < count; i += 2) {
    const a = lanes[i], b = lanes[i + 1];
    a.board = { centre: (a.x + b.x) / 2, supports: [a.x + a.half + POST / 2, b.x - b.half - POST / 2] };
  }
  return lanes;
}

function controlRow(service, z, lanes) {
  const { left, right, front, back } = service;
  const dir = Math.sign(back - front);
  const wide = lanes.filter(q => !q.secondary && (!q.island || q.island === service.boarding));
  let edge = left;
  const divide = end => {
    if (end - edge > .001) BARRIERS.push([(edge + end) / 2, z, end - edge, .23]);
  };
  for (const lane of lanes.sort((a, b) => a.x - b.x)) {
    const { x, half = GAP } = lane, side = x - half - POST;
    const scanner = lane.letter && [side - .6, z, 1.2, 3.44];
    const posts = [x + half + POST / 2];
    if (side > edge + .001) posts.unshift(side + POST / 2);
    divide(scanner ? side - scanner[2] : side);
    const board = lane.letter || lane.secondary ? lane.board : { centre: x, supports: [side + POST / 2, posts.at(-1)] };
    const other = wide.filter(q => q.entry !== lane.entry).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
    GATES.push({ ...lane, half, posts, scanner, board, z, service, dir, redirect: other?.x });
    edge = x + half + POST;
  }
  divide(right);
}

for (const service of SERVICES) {
  const { x, left, right, front, exits, screening, tickets, arrivals, platforms } = service;
  for (const room of arrivals ? [service, arrivals] : [service]) {
    const { front, back } = room;
    for (const a of [left, right]) BARRIERS.push([a, (back + front) / 2, .2, Math.abs(back - front)]);
    BARRIERS.push([(left + right) / 2, back, right - left, .23]);
  }
  const entries = screening ? screening.flatMap(filters) : readers(x, true, 2);
  const returns = exits.flatMap(x => readers(x, false, screening ? 0 : x < service.x ? 2 : 1));
  controlRow(service, front, [...entries, ...returns]);
  if (screening) {
    const readers = platforms.map(island => ({ x: island.axis, island, entry: true }));
    controlRow(service, tickets, [...readers, ...exits.map(x => ({ x, entry: false, lounge: true }))]);
    controlRow(service, arrivals.front, arrivals.exits.map(x => ({ x, entry: false })));
  }
}
for (const { axis, stairs } of ISLANDS) {
  for (const { z, dir } of stairs) {
    for (const d of [-1, 1]) RAILINGS.push([axis + d * WIDTH, z + dir * PIT / 2, .16, PIT]);
    RAILINGS.push([axis, z + dir * PIT, WIDTH * 2, .15]);
  }
}
for (const d of [-1, 1]) {
  for (const [a, b] of [[-63, -46], [-34, -14], [14, 34], [46, 63]]) WALLS.push([(a + b) / 2, d * 70, b - a, .32]);
  for (const x of [15, 33, 47, 61]) for (const e of [-1, 1]) COLUMNS.push([x * e, d * 70.7, .9, .9]);
  for (let z = -222; z <= -138; z += 12) POSTS.push([1.8 + d * 4.65, z, .26, .26]);
  for (const e of [-1, 1]) POSTS.push([28.5 + d * 13.8, -202 + e * 13.8, .45, .45]);
}
WALLS.push([-63, 0, .32, 140], [63, -69.5, .32, 1], [65.25, -69, 4.5, .32], [67.5, -45, .32, 48], [65.25, -21, 4.5, .32], [63, 24.5, .32, 91]);
const gates = GATES.flatMap(({ posts, z }) => posts.map(x => [x, z, POST, 1.72]));
const checks = GATES.filter(q => q.scanner).map(q => q.scanner);
export const FIXTURES = [...WALLS, ...sidelights, ...COLUMNS, ...KIOSKS, ...BENCHES, ...BARRIERS, ...gates, ...checks, ...RAILINGS, ...SERVICES.map(({ machine }) => [...machine, 3.8, 1.05])];
const lips = ISLANDS.flatMap(q => q.stairs.map(({ z }) => [q.axis, z, WIDTH * 2, .03]));
const shafts = ISLANDS.map(({ lift: [x, z] }) => [x + .25, z, 1.4, 2.1]);
export const SOLID = [...FIXTURES, ...shafts, ...lips, ...POSTS, ...TAXI_POSTS, ...PLAZA_BLOCKS].map(([x, z, w, l]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => {
  const [px, pz] = world(x + a * w / 2, z + b * l / 2);
  return [px - x0, pz - z0];
}));
