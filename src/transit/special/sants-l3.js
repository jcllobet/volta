import { Way } from '../kit/shape.js';
import { sign } from './sants-lift.js';

const half = 1.3, length = 3.4, dir = 133.5;
const door = { across: false, s: 1, pos: 0, half };
const stair = 3.5, shaft = 6.65;

function inclined(S, P, side, bottom, landing) {
  const name = side > 0 ? 'Trinitat Nova' : 'Zona Universitària';
  const way = new Way([bottom.way.out(0, -length), bottom.way.out(0, 0)]);
  const upperWay = new Way([landing.way.out(side * shaft, 0), landing.way.out(side * shaft, -2)]);
  S.lifts.push({
    way, upperWay, through: true, up: true, inner: [`Andana · ${name}`, 'L5 · Sortida'],
    levels: [2, 1], zone: bottom.zone, zones: [bottom.zone, landing.zone],
    y0: bottom.y, y1: landing.y, light: bottom.light, upperLight: landing.light,
  });
  S.floors.link(bottom.zone, P.zone);
  sign(S, bottom.light, way, '↗ L5 · Sortida', 0, bottom.y + 2.08, -.04, Math.PI);
  sign(S, landing.light, upperWay, `↘ ${name}`, 0, landing.y + 2.08, -.04, Math.PI);
  sign(S, bottom.light, bottom.way, '↗ Ascensor · L5', -side * 1.89, bottom.y + 2.06, -length / 2, -side * Math.PI / 2);
}

export function interchange(S, plaza, centre) {
  const P = S.parts.find(p => p.V.line.id === 'L3');
  const a = dir * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  const lower = [plaza[0] + 4 * c + 2.35 * s, plaza[1] + 4 * s - 2.35 * c];
  let landing;
  function lobby(side) {
    const z = -P.half + 4.1;
    const strip = P.strips.find(q => q.wall === side);
    const rim = side < 0 ? strip.x0 : strip.x1;
    const [x, v] = P.way.out(rim + side * 1.85, z);
    const p = S.world(x, P.y, v, P.way.at(-z).yaw);
    P.holes.push({ side, z0: z - half, z1: z + half });
    return {
      at: [p.x, p.z], dir: p.yaw * 180 / Math.PI, y: ['L3', 0], size: [3.7, length],
      openings: [door, { across: true, s: -side, pos: 0, half }],
      dress(S, room, bottom) { inclined(S, P, side, bottom, landing); },
    };
  }
  return {
    hall: { hall: true, at: plaza, dir, y: ['L3', 7.4], openings: [{ wall: 'right', at: -2.35, half }] },
    distributor: {
      at: centre, dir, size: [16, 6], y: ['L3', 4.78],
      openings: [-shaft, shaft].map(pos => ({ ...door, s: -1, pos })),
      dress(S, room, upper) { landing = upper; },
    },
    rooms: {
      sotaPaisos: {
        at: lower, dir, y: ['L3', 4.78], size: [3.5, length],
        openings: [{ across: true, s: 1, pos: 0, half }],
        dress(S, room, bottom) {
          const hall = S.rooms.get('paisos-catalans');
          const way = new Way([hall.way.out(hall.x1, -2.35), hall.way.out(hall.x1 - 2, -2.35)]);
          S.lifts.push({
            way, up: true, inner: ['Distribuïdor · L3 i L5', 'Sortida · Països Catalans'],
            zone: bottom.zone, zones: [bottom.zone, hall.zone], light: bottom.light, upperLight: hall.light,
            y0: bottom.y, y1: hall.y,
          });
          sign(S, hall.light, way, '↕ L3 · L5', 0, hall.y + 2.07, -.04, Math.PI);
          sign(S, bottom.light, way, '↕ Països Catalans', 0, bottom.y + 2.07, -.04, Math.PI);
          sign(S, landing.light, landing.way, '↕ Sortida · Països', 4, landing.y + 2.45, -5.97, 0);
        },
      },
      zonaUniversitaria: lobby(-1),
      trinitatNova: lobby(1),
    },
    stairs: [[-2374, 647.6], [-2381.6, 654.8]].map((at, i) => ({
      from: { part: 'L3', at, end: true }, to: `distribuidor:back:${i ? stair : -stair}`, w: 1.7, esc: true, lead: .3,
    })),
    connection: { from: 'distribuidor:far:4', to: 'sotaPaisos:back:0', w: 1.4 },
  };
}
