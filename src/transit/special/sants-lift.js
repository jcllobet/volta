import { passage } from '../kit/halls.js';
import { Way } from '../kit/shape.js';
import { hang } from '../kit/signs.js';
import { landingSigns, liftLabel, passageSign, underpassSign } from './sants-signs.js';

const along = 41, depth = 4.9, width = 3.4, half = 1.3;

export function sign(S, light, way, label, x, y, z, angle) {
  const face = liftLabel(S, label);
  S.room({ ...light, map: S.sheet.map }, k => k.along(way, () => hang(k, face, x, y, z, 2.35, .33, angle, .6)));
}

function liftLanding(S) {
  const P = S.parts.find(p => p.V.line.id === 'L5');
  const rim = P.strips.find(q => q.wall === -1).x0;
  const point = distance => P.way.out(rim - distance, along);
  const [x, z] = point(depth - width / 2);
  const centre = S.world(x, 0, z, P.way.at(-along).yaw + Math.PI);
  return {
    at: [centre.x, centre.z], dir: centre.yaw * 180 / Math.PI, size: [width, 4], y: ['L5', 6.08],
    openings: [{ across: true, s: 1, pos: 0, half }],
    dress(S, room, upper) {
      const lower = 'lift-cornella', way = new Way([point(depth), point(0)]), hall = S.rooms.get('estacio');
      P.holes.push({ side: -1, z0: along - half, z1: along + half });
      const { light } = passage(S, way, { ...upper.finish, w: half, h: 2.6, zone: lower, y: P.y, segs: [[way.s1, 0]] });
      S.floors.link(lower, P.zone);
      S.lifts.push({
        levels: [2, 1],
        inner: ['Andana L5 · Cornellà Centre', 'Vestíbul · Estació de tren'], up: true, way, light,
        zone: lower, zones: [lower, upper.zone], upperLight: upper.light, y0: P.y, y1: upper.y,
      });
      sign(S, light, way, 'Ascensor · Vestíbul', 0, P.y + 2.07, -.04, Math.PI);
      sign(S, light, way, '↕ Ascensor · Sortida', 0, P.y + 2.04, -way.s1 - .04, Math.PI);
      S.floors.in(upper.zone);
      sign(S, upper.light, upper.way, '↕ L5 · Cornellà Centre', width / 2 - .04, upper.y + 2.07, -2, -Math.PI / 2);
      S.floors.in(hall.zone);
      sign(S, hall.light, hall.way, '↕ Ascensor · L5', hall.x1 - .04, hall.y + 2.42, -2.35, -Math.PI / 2);
      sign(S, hall.light, hall.way, '← Ascensor · Pas ample', hall.g0 + hall.nG * hall.pitch - .85, hall.y + 2.58, hall.gz - .1, Math.PI);
      S.floors.in(null);
    },
  };
}

function passageLift(S, way, upper, lower, destination, exit) {
  S.lifts.push({
    way, inner: [`Pas inferior · ${destination}`, exit], levels: [3, 2], up: true,
    zone: lower.zone, zones: [lower.zone, upper.zone], light: lower.light, upperLight: upper.light,
    y0: lower.y, y1: upper.y,
  });
}

const left = Math.PI, right = 0, ahead = -Math.PI / 2;
const cornella = 'Cornellà Centre · L3', hebron = 'Vall d’Hebron';

function stairHeader(s, x, y, z, angle, fin) {
  const casing = fin({ kind: 'paint', color: '#17171a', gloss: .15 });
  s.at(x, y, z, angle, k => k.box(-.77, 2.11, -.035, .77, 2.4, .035, casing));
}

/** The two stairways and both lifts meet in the same passage below the tracks. */
export function underpass(S, hub, platformDoor) {
  const P = S.parts.find(p => p.V.line.id === 'L5');
  const bottom = ['L5', -4.7], z = -7.5, length = 3.4;
  const side = P.strips.find(q => q.wall === 1).x1;
  const at = x => {
    const [a, b] = P.way.out(x, z);
    const p = S.world(a, P.y, b, P.way.at(-z).yaw);
    return { at: [p.x, p.z], dir: p.yaw * 180 / Math.PI };
  };
  const a = hub.dir * Math.PI / 180;
  const belowHub = [hub.at[0] + 3 * Math.sin(a), hub.at[1] - 3 * Math.cos(a)];
  const door = { across: true, s: 1, pos: 0, half };
  const east = { ...at(side + 2.5), size: [5, length] };
  const end = { ...door, across: false };
  let interchange, vall;
  return {
    rooms: {
      enllac: {
        ...hub, passageSign, openings: [{ ...door, pos: 3 }],
        dress(S, room, landing) {
          interchange = landing;
          const z = -landing.Lh / 2 - 3;
          landingSigns(S, landing, (turn, lift) => {
            lift(`↕ ${hebron}`, landing.x1 - .04, z, -Math.PI / 2);
            turn('Cornellà Centre', 'Andana · Enllaç L3', left, landing.x0 + .03, z - .25, Math.PI / 2, 2.15);
            turn('Sortida · Estació de tren', 'Escales · Ascensor', right, landing.x0 + .03, z - .25, Math.PI / 2, 1.81);
          });
        },
      },
      ascensor: liftLanding(S),
      pasCornella: {
        ...at(-10.16), size: [3.6, length], y: bottom, passageSign: underpassSign,
        more(s, { w, y }, fin) { stairHeader(s, -w / 2, y, -length / 2, Math.PI / 2, fin); },
        dress(S, room, landing) {
          landingSigns(S, landing, turn => {
            turn(hebron, 'Ascensor · Escales', right, .48, .03 - length, 0, 2.06, 1.92);
            turn(cornella, 'Escales', left, .48, .03 - length, 0, 1.77, 1.92);
            turn('Ascensor', cornella, left, landing.x0 + .04, -length / 2, Math.PI / 2, 2.12, 1.5);
            turn(hebron, 'Ascensor · Escales', ahead, landing.x0 - .04, -length / 2, -Math.PI / 2, 2.12, 1.5);
          });
        },
      },
      sotaEnllac: {
        at: belowHub, dir: hub.dir, size: [5, length], y: bottom, openings: [door],
        dress(S, room, lower) {
          const way = new Way([lower.way.out(2.5, -length / 2), lower.way.out(0, -length / 2)]);
          passageLift(S, way, interchange, lower, hebron, cornella);
          landingSigns(S, lower, (turn, lift) => {
            lift(`↕ ${cornella}`, lower.x1 - .04, -length / 2, -Math.PI / 2);
            turn(hebron, 'Pas inferior · Ascensor', left, lower.x0 + .03, -length / 2, Math.PI / 2);
            turn(cornella, 'Ascensor', right, 0, .03 - length, 0, 1.83);
          });
        },
      },
      andanaVall: {
        ...east, y: ['L5', 0], openings: [end, { ...door, s: -1 }],
        dress(S, room, upper) {
          vall = upper;
          P.holes.push({ side: 1, z0: z - half, z1: z + half });
          S.floors.link(upper.zone, P.zone);
          landingSigns(S, upper, (turn, lift) => {
            lift('↕ L3 · Sortida', upper.x0 - .04, -length / 2, -Math.PI / 2);
            lift(`↕ ${cornella}`, 0, .04 - length, 0);
            turn(hebron, 'Andana', right, 0, -.03, Math.PI, 1.83);
            turn('Ascensor', cornella, left, upper.x1 - .03, -length / 2, -Math.PI / 2);
          });
        },
      },
      pasVall: {
        ...east, y: bottom, openings: [end], passageSign: underpassSign,
        more(s, { y }, fin) { stairHeader(s, 0, y, 0, 0, fin); },
        dress(S, room, lower) {
          const way = new Way([lower.way.out(0, -length), lower.way.out(0, 0)]);
          passageLift(S, way, vall, lower, cornella, hebron);
          landingSigns(S, lower, (turn, lift) => {
            lift(`↕ ${hebron}`, 0, .04 - length, 0);
            turn('Ascensor', hebron, left, lower.x1 - .03, -length / 2, -Math.PI / 2, 2.15);
            turn('Escales', hebron, right, lower.x1 - .03, -length / 2, -Math.PI / 2, 1.81);
            turn(cornella, 'Pas inferior', right, 0, -.04, Math.PI, 2.12, 1.5);
            turn(cornella, 'Pas inferior', left, 0, .04, 0, 2.12, 1.5);
          });
        },
      },
    },
    down: { from: 'enllac:right:0', to: 'pasCornella:left:0', w: 1.5, lead: 2, leadTo: 2.7 },
    ways: [
      { from: 'sotaEnllac:back:0', to: 'pasCornella:back:0', w: 1.5 },
      { from: 'pasCornella:right:0', to: 'pasVall:left:0', w: 1.5 },
      { from: 'pasVall:back:0', to: { part: 'L5', at: platformDoor, side: 1 }, w: 1.5 },
    ],
  };
}
