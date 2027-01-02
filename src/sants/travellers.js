import { angleTo, clamp, damp } from '../data.js';
import { KERB_Y } from '../pack.js';
import { BENCHES, DESKS, GATES, SERVICES, YAW, inHall, world } from './plan.js';
import { PLAZA_WALK, TAXI_WALK } from './crossings.js';

const paths = [
  [[-5.2, -82], [-5.2, -67], [-3.1, -50, 5], [-3.1, 21, 3], [-5.2, 67], [-5.2, 77]],
  [...PLAZA_WALK, [11.2, 76], [11.2, 65], [1.3, 57], [1.3, 40, 4], [1.3, -82]],
  [[-11, -78], [-8, -34], [-18, -32.5, 9], [-21, -32.5], [-21, -28], [-28, -24, 4]],
  [[-40, -80], [-40, -35], [-38, -27], [-57, -30, 7]],
  [[-.3, 77], [-.3, 39, 3], [-.3, 5], [3.8, 5, 9]],
  [...TAXI_WALK, [-40, 55], [-41, 43], [-54.4, 43], [-54.4, 24], [-57, 19, 6]],
  [[-11.4, 77], [-11.4, 66], [-5.7, 45], [-5.7, -33], [-6, -80]],
  [[1, -83], [.5, -46, 3], [.5, -18.4], [24.7, -18.4], [24.7, -14.4, 10]],
  [[5.6, 77], [5.6, 63], [2.4, 57], [2.4, 29], [2.4, -15.6], [19, -15.6], [19, -7, 5]],
  [[-1.3, -80], [-1.6, -51, 6], [-1.6, -19.5], [32, -19.5, 8]],
  [[40, 77], [41, 31], [46.2, 28], [46.2, -15], [37, -18, 8]],
];

const ticketDesk = DESKS.find(d => d.service);
const queue = [[1.08, .78], [1.34, 3], [1.46, 4.24]].map(([side, away]) =>
  [ticketDesk.x + side, ticketDesk.z - away, Math.atan2(-side, -away)]
);

const stops = [
  [-5, -47, Math.PI], [1, -49, Math.PI], [6.8, 37, 0], [4, 39, 0], [3.9, 3.6, Math.PI / 2],
  ...queue,
  ...[[-31.9, -23.8], [-31.9, -25.5], [-24.75, -24.3], [-24.75, -25.6], [-9.05, -24.8]].map(([x, z]) => [x, z, Math.PI, 0, true]),
  [31.9, -18, 2.45], [38, -25.2, 1], [41.5, -47, 1.1], [-25, -16.9, 2.9], [36, -34, .4],
  ...SERVICES.map(({ machine: [x, z] }) => [x + 1.2, z + 1.18, 0]),
  ...BENCHES.map(([x, z, w, l, facing], i) => {
    const side = facing ?? (i % 2 ? 1 : -1);
    return w < l ? [x + .28 * side, z, side * Math.PI / 2, .5] : [x, z + .28 * side, side > 0 ? Math.PI : 0, .5];
  }),
];

function cross(people, p, lane, from, dt) {
  if (p.over) return true;
  const { x, z, depth } = lane;
  if (depth && !p.at) {
    p.at = people.cross.near(x, z, 1).find(q => q.zebra && Math.hypot(q.x - x, q.z - z) < .3);
    if (!p.at) return false;
    p.mode = 'cross';
    p.a = from;
  }
  p.hold = (p.hold || 0) + dt;
  if (depth ? !people.mayCross(p) : p.hold < 1 || people.danger(x, z)) return false;
  p.mode = 'cross'; p.over = 1;
  return true;
}

const radius = .27;

/** Steer along the unit heading (fx, fz), then keep room for a walker crossing from the side. */
function pass(people, p, fx, fz, step) {
  let aheadLimit = 1.8, drift = 0, neighbour, reach = (2 * radius + step) ** 2;
  for (const o of people.p) {
    if (o === p || o.gone || o.mode === 'sit') continue;
    const dx = o.x - p.x, dz = o.z - p.z;
    if (Math.abs(dx) > 2 || Math.abs(dz) > 2) continue;
    const squared = dx * dx + dz * dz;
    if (squared < reach) { neighbour = o; reach = squared; }
    const ahead = dx * fx + dz * fz, side = dz * fx - dx * fz;
    if (ahead <= 0 || ahead >= aheadLimit || Math.abs(side) >= .72) continue;
    aheadLimit = ahead;
    drift = (side > .08 ? -1 : 1) * Math.min(.9, (.72 - Math.abs(side)) * 1.6);
  }
  const stride = step / Math.sqrt(1 + drift * drift);
  const q = { x: p.x + (fx - fz * drift) * stride, z: p.z + (fz + fx * drift) * stride };
  if (neighbour) {
    const dx = q.x - neighbour.x, dz = q.z - neighbour.z, distance = Math.hypot(dx, dz);
    if (distance > 0 && distance < 2 * radius) {
      const shift = Math.min(step, 2 * radius - distance) / distance;
      q.x += dx * shift; q.z += dz * shift;
    }
  }
  return q;
}

function follow(people, way, next, speed) {
  let direction = 1, pause = 0;
  return (p, dt) => {
    p.deck = inHall(p) ? KERB_Y + .025 : undefined;
    if (pause > 0) {
      pause -= dt;
      p.v = damp(p.v, 0, 9, dt);
      return;
    }
    const [x, z, seconds, lane] = way[next], dx = x - p.x, dz = z - p.z, distance = Math.hypot(dx, dz);
    if (distance < .22) {
      if (p.over) {
        p.mode = 'stand'; p.over = p.hold = 0; p.at = p.a = null;
      }
      if (next === 0 || next === way.length - 1) direction *= -1;
      next += direction;
      pause = seconds || 0;
      return;
    }
    const turn = angleTo(p.yaw, Math.atan2(dx, -dz));
    p.yaw += clamp(turn, -4 * dt, 4 * dt);
    const from = way[next - direction];
    if (lane && from[3] === lane && !cross(people, p, lane, from, dt)) {
      p.v = damp(p.v, 0, 9, dt);
      return;
    }
    p.v = damp(p.v, Math.abs(turn) > .85 ? 0 : p.over ? Math.max(1.4, speed) : speed, 6, dt);
    const q = pass(people, p, dx / distance, dz / distance, p.v * dt);
    if (people.s.resolve(q, radius) && Math.hypot(q.x - p.x, q.z - p.z) < .003) {
      direction *= -1;
      next += direction;
    }
    p.x = q.x; p.z = q.z;
  };
}

function walking(path, fraction) {
  const way = path.map(([x, z, pause, lane]) => [...world(x, z), pause, lane]);
  const lengths = way.slice(1).map(([x, z], i) => Math.hypot(x - way[i][0], z - way[i][1]));
  let offset = lengths.reduce((a, b) => a + b) * fraction, i = 0;
  while (offset > lengths[i]) offset -= lengths[i++];
  const [x, z, , lane] = way[i], dx = way[i + 1][0] - x, dz = way[i + 1][1] - z;
  if (lane && way[i + 1][3] === lane) offset = 0;
  return { x: x + dx * offset / lengths[i], z: z + dz * offset / lengths[i], yaw: Math.atan2(dx, -dz), way, next: i + 1 };
}

export function travellers(below) {
  const people = below.G.traffic.people;
  const moving = paths.flatMap(path => path[0][3]
    ? [walking(path, 0), walking([...path].reverse(), .47), walking(path, .84)]
    : [.21, .53, .84].map(t => walking(path, t)));
  const waiting = stops.map(([a, b, yaw, sit, luggage]) => {
    const [x, z] = world(a, b);
    return { x, z, yaw: yaw + YAW, sit, luggage };
  });
  const staff = DESKS.map(({ x, z, yaw }) => {
    const [a, b] = world(x - Math.sin(yaw) * .96, z + Math.cos(yaw) * .96);
    return { x: a, z: b, yaw: yaw + YAW, sit: .65, staff: true };
  });
  for (const { scanner, secondary } of GATES) if (scanner && !secondary) {
    const [x, z] = world(scanner[0], scanner[1] + scanner[3] / 2 + .53);
    staff.push({ x, z, yaw: YAW, staff: true });
  }
  const places = staff.concat(waiting.flatMap((q, i) => moving[i] ? [moving[i], q] : [q]));
  let countdown = 0;
  return dt => {
    countdown -= dt;
    if (countdown > 0 || people.lent || !people.crowd) return;
    countdown = .45;
    const me = below.foot.pos;
    const target = staff.length + Math.round((places.length - staff.length) * below.riders.full * Math.min(1, people.density));
    let added = 0;
    for (const [i, place] of places.entries()) {
      const { x, z, yaw, way, next, sit, person } = place;
      if (person && !person.gone) {
        if (i >= target && Math.hypot(person.x - me.x, person.z - me.z) > 47) person.gone = 1;
        continue;
      }
      if (i >= target || people.free.length < 59 || added >= 5) break;
      const distance = Math.hypot(x - me.x, z - me.z);
      if (distance > 102 || (!place.staff && distance < 16) || people.p.some(p => Math.hypot(p.x - x, p.z - z) < .87)) continue;
      const id = people.who(x, z, place.staff ? 'work' : 'still');
      if (['guardia', 'sweeper', 'builder'].includes(id)) continue;
      const ctl = way && follow(people, way, next, 1.08 + people.rnd() * .45);
      const p = people.make({ id, x, z, yaw, how: 'sants', deck: KERB_Y + .025, mode: sit ? 'sit' : 'stand', sit: sit || 0, home: [x, z, yaw], ctl });
      if (!p) break;
      if (place.staff) {
        p.staff = true;
        p.nodog = true;
        p.L = p.s0.L = sit ? 'lap' : null; p.R = p.s0.R = sit ? 'table' : null; p.has = [];
      } else if (!sit) {
        const luggage = place.luggage || way && i % 3 === 0;
        p.L = p.s0.L = null;
        p.R = p.s0.R = luggage ? 'pull' : i % 3 === 1 ? 'phone' : null;
        p.has = luggage ? ['suitcase'] : p.R ? ['phone'] : [];
      }
      place.person = p;
      added++;
    }
  };
}
