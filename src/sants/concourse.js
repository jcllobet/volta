import { InstancedMesh, Matrix4 } from 'three';
import { Shape } from '../transit/kit/shape.js';
import { surface } from '../transit/kit/surface.js';
import { slidingDoors } from './doors.js';
import { BARRIERS, GATES, ISLANDS, PIT, RAILINGS, RIM, SERVICES, WIDTH } from './plan.js';

const green = '#10604e', red = '#aa2a32';

function ticketBank(s, r, service) {
  const { machine: [x, z], colour, name } = service;
  const { ink, finish, trim, sign } = r;
  const reader = finish('#344757'), receipt = finish('#e7e5d6');
  const band = finish(colour), display = finish('#98ccd9', 'glow', { glow: .8 });
  s.box(x - 1.9, 0, z - .48, x + 1.9, 2.45, z + .48, ink);
  for (const d of [-1, 1]) {
    const angle = d < 0 ? Math.PI : 0;
    sign(`Bitllets  ·  ${name}`, x, 1.93, z + d * .49, 3.78, .51, angle, colour);
    for (const offset of [-1.23, 0, 1.23]) {
      s.at(x + offset, 0, z, angle, () => {
        s.box(-.57, .1, .47, .57, 1.89, .52, trim);
        s.box(-.55, .82, .51, .55, 1.79, .53, band);
        s.box(-.49, .92, .53, .24, 1.58, .55, ink);
        s.box(-.43, .99, .55, .18, 1.51, .56, display);
        s.box(.31, 1.02, .53, .49, 1.23, .6, ink);
        s.box(.32, 1.11, .595, .48, 1.15, .608, receipt);
        for (const row of [1.32, 1.37, 1.42, 1.47]) for (const column of [.33, .39, .45]) s.wall([column, .55], [column + .035, .55], row, row + .03, reader);
        s.box(-.36, .51, .52, .35, .68, .59, ink);
        s.box(-.36, .5, .52, .35, .53, .7, trim);
      });
    }
    for (const offset of [-1.23, 0, 1.23]) {
      const centre = x + offset - d * .125;
      sign(name, centre, 1.34, z + d * .562, .6, .16, angle, colour);
      sign('Bitllet senzill', centre, 1.18, z + d * .562, .56, .12, angle, '#1a465c');
      sign(`Via ${service.via}`, centre, 1.03, z + d * .562, .56, .12, angle, green);
    }
  }
}

function baggage(s, r, [x, z, width, length]) {
  const { finish, ink, trim, lamp } = r;
  const w = width / 2, l = length / 2, casing = finish('#e4e6df', 'metal'), rubber = finish('#242629'), yellow = finish('#edb22c');
  s.at(x, 0, z, 0, () => {
    s.box(-w + .12, 0, -l + .19, w - .12, .12, l - .19, ink, 'yY');
    s.box(-w + .09, .11, -l + .15, w - .09, .71, l - .15, trim, 'yY');
    s.box(-w, .65, -l, w, .75, l, ink, 'Y');
    s.box(-w + .055, .75, -l, w - .055, .79, l, rubber, 'y');
    s.box(-w, .79, -.7, w, 1.94, .7, casing, 'y');
    s.box(-w + .04, 1.91, -.71, w - .04, 1.95, .71, yellow, 'y');
    for (const d of [-1, 1]) {
      const a = d * (w - .03);
      s.box(a - .03, .74, -l, a + .03, .845, l, yellow, 'y');
      for (let i = 0; i < 9; i++) {
        const u = d * (.81 + .105 * i);
        s.box(-w + .06, .79, u - .042, w - .06, .8, u + .042, trim, 'xXyzZ');
      }
      const b = d * .71;
      s.wall([-.47 * d, b], [.47 * d, b], .79, 1.69, rubber);
      for (let i = -4; i <= 4; i++) {
        const u = i * .1, front = d * .734;
        s.wall([u - d * .045, front], [u + d * .045, front], .802, 1.66, ink);
      }
      s.box(-.48, 1.68, b - .02, .48, 1.71, b + .02, lamp);
      s.box(-.47, 1.76, b - .023, -.31, 1.88, b + .023, yellow, 'xXyY');
      for (let i = 0; i < 3; i++) s.box(.04, 1.78 + i * .04, b - .022, .44, 1.8 + i * .04, b + .022, trim, 'xXyY');
    }
    s.box(-.22, .79, .84, .22, 1.03, 1.06, ink);
    s.box(-.32, .94, 1.04, .32, 1.39, 1.13, ink);
    s.box(-.29, .97, 1.13, .29, 1.36, 1.14, finish('#3c8992', 'glow', { glow: .65 }), 'xXyYz');
    s.box(-.27, .8, 1.23, .27, .84, 1.42, ink);
  });
}

function lane(s, r, gate) {
  const { x, z, service, entry } = gate, { finish, ink, trim, sign } = r;
  const d = -gate.dir, out = d < 0 ? Math.PI : 0;
  const check = gate.letter;
  const title = check ? `${check}   Control d’equipatges` : gate.island ? `Bitllets  ·  ${gate.island.pair}` : 'Entrada  ·  Rodalies';
  const col = entry ? service.colour : green;
  const ok = finish('#39cc8a', 'glow', { glow: 2 }), stop = finish('#e63740', 'glow', { glow: 2 });
  const reader = z + (entry ? d : -d) * .63;
  for (const v of gate.posts) {
    s.box(v - .18, 0, z - .85, v + .18, .99, z + .85, trim, 'yY');
    s.box(v - .19, .99, z - .87, v + .19, 1.09, z + .87, ink, 'y');
    s.box(v - .12, 1.09, reader - .17, v + .12, 1.12, reader + .17, trim, 'y');
    s.floor(v - .1, reader - .145, v + .1, reader + .145, 1.122, ok);
    for (const side of [-1, 1]) s.box(v - .1, .71, z + side * .86 - .015, v + .1, .84, z + side * .86 + .015, (side === d) === entry ? ok : stop, 'xXyY');
  }
  if (check) baggage(s, r, gate.scanner);
  if (!gate.board) return;
  const { centre, supports } = gate.board;
  for (const v of supports) s.box(v - .045, 1.09, z - .06, v + .045, 3.21, z + .06, ink, 'yY');
  s.box(centre - 2.37, 2.56, z - .14, centre + 2.37, 3.38, z + .14, ink);
  sign(entry ? title : 'Accés no permès', centre, 2.58, z + d * .16, 4.65, .78, out, entry ? col : red);
  sign(entry ? 'Accés no permès' : '↑  Sortida  ·  Exit', centre, 2.58, z - d * .16, 4.65, .78, out + Math.PI, entry ? red : col);
  if (gate.island || !entry && !service.screening) {
    const name = entry ? 'Sortida' : 'Entrada', colour = entry ? green : service.colour;
    const left = gate.redirect < x, arrow = left ? `←  ${name}` : `${name}  →`;
    const post = supports[left ? 0 : 1];
    s.box(x - .76, 2.2, z - .07, x + .76, 2.56, z + .07, ink, 'Y');
    sign(arrow, x, 2.22, z + .08, 1.44, .32, 0, colour);
    s.box(post - .19, 1.47, z + .05, post + .19, 1.57, z + .09, ink);
    sign(arrow, post, 1.48, z + .095, .36, .08, 0, colour);
  }
  if (!entry && service.screening) s.box(x - 1.28, 2.45, z - .17, x + 1.28, 2.56, z + .17, trim);
}

function portals(s, r, island, band, tactile) {
  const { ink, trim, lamp, sign } = r;
  const { axis, pair, lift: [x, z], stairs, colour, description } = island;
  for (const { z: top, dir, arrivals } of stairs) {
    const angle = dir < 0 ? 0 : Math.PI, end = top + dir * PIT;
    s.floor(axis - WIDTH, Math.min(top, end), axis + WIDTH, Math.max(top, end), RIM, ink);
    s.floor(axis - WIDTH, top - dir * .25 - .23, axis + WIDTH, top - dir * .25 + .23, RIM + .004, tactile);
    for (const side of [-1, 1]) {
      const a = axis + side * WIDTH;
      s.box(a - .09, 0, top - .12, a + .09, 3.6, top + .12, ink);
      for (let j = 0; j < PIT; j += 1.8) s.box(a - .045, 0, top + dir * j, a + .045, 1.1, top + dir * j + .09, trim);
    }
    s.box(axis - WIDTH, 2.64, top - .15, axis + WIDTH, 3.64, top + .15, band);
    s.box(axis - WIDTH, 2.6, top - .15, axis + WIDTH, 2.64, top + .15, lamp);
    if (arrivals) sign('Només arribades', axis, 2.67, top - dir * .16, 4.78, .95, angle, red, `Vies ${pair}`);
    else sign(`↓  Vies ${pair}`, axis, 2.67, top - dir * .16, 4.78, .95, angle, colour, description);
    sign('Sortida   ·   Metro', axis, 2.67, top + dir * .16, 4.78, .95, angle + Math.PI, green);
  }
  sign(`↕  Ascensor  ·  ${pair}`, x, 2.92, z, 3.8, .81, -Math.PI / 2, green);
}

function closedLifts({ S, finish, lamp }) {
  const steel = finish('#aab0b2', 'metal', { gloss: .7 }), shell = finish('#2b3a3c', 'plain', { gloss: 1 });
  const kiosk = new Shape();
  kiosk.box(-.97, 0, -1.07, .97, 2.75, 1.07, shell, 'yY');
  kiosk.box(-.99, 2.75, -1.1, .99, 2.85, 1.1, steel);
  for (const d of [-1, 1]) kiosk.box(-.99, 0, d * .26 - .25, -.97, 2.06, d * .26 + .25, steel, 'Xy');
  kiosk.box(-.98, 2.08, -.6, -.97, 2.42, .6, finish('#c3141b'), 'X');
  kiosk.box(-1, .89, .6, -.97, 1.24, .75, steel, 'X');
  kiosk.box(-1.01, 1.035, .65, -1, 1.09, .7, lamp, 'X');
  const material = surface(S.finishes, { box: [-53, 0, -68, 67, 6, 20], amb: [.35, .36, .38] });
  const closed = new InstancedMesh(kiosk.geometry(), material, ISLANDS.length);
  S.group.add(closed);
  const matrix = new Matrix4();
  let active;
  S.showLifts = island => {
    if (active === island) return;
    active = island;
    closed.count = 0;
    for (const other of ISLANDS) if (other !== island) {
      const [x, z] = other.lift;
      closed.setMatrixAt(closed.count++, matrix.makeTranslation(x, 0, z));
    }
    closed.instanceMatrix.needsUpdate = true;
  };
  S.showLifts(null);
  closed.computeBoundingSphere();
}

export function concourse(s, r, below) {
  const { finish, trim, ink, sign } = r;
  slidingDoors(s, r, below);
  closedLifts(r);
  for (const [x, z, width, length] of BARRIERS) {
    const long = length > width, half = Math.max(width, length) / 2;
    s.at(x, 0, z, long ? Math.PI / 2 : 0, () => {
      s.box(-half, 0, -.09, half, .19, .09, ink);
      for (const h of [1, 2.28]) s.box(-half, h, -.08, half, h + .055, .08, trim);
      for (let a = -half + .04; a < half; a += 2.25) s.box(a - .04, .16, -.09, a + .04, 2.3, .09, trim);
    });
  }
  for (const [x, z, w, l] of RAILINGS) {
    s.box(x - w / 2, 0, z - l / 2, x + w / 2, .16, z + l / 2, ink);
    s.box(x - w / 2, 1.08, z - l / 2, x + w / 2, 1.16, z + l / 2, trim);
  }
  for (const gate of GATES) lane(s, r, gate);
  const tactile = finish('#d5a539', 'tactile', { size: [4, 4] });
  for (const service of SERVICES) {
    const { front, back, x, machine: [mx], colour, via, destination, platforms } = service;
    const band = finish(colour), d = Math.sign(back - front), next = front + (d < 0 ? -6 : 3.9), guide = front - d * 5;
    ticketBank(s, r, service);
    if (d < 0) {
      for (const section of [14, 40]) {
        s.box(section - 1.94, 1.42, back - .15, section + 1.94, 2.19, back - .1, ink);
        sign('Vestíbul  →', section, 1.45, back - .16, 3.8, .71, Math.PI, '#152436', 'Bitllets  ·  Metro  ·  Trens');
      }
    }
    s.floor(Math.min(mx, x) - .18, guide - .18, Math.max(mx, x) + .18, guide + .18, .051, tactile);
    s.floor(x - .18, Math.min(guide, next), x + .18, Math.max(guide, next), .053, tactile);
    s.box(x - 3.5, 2.82, next - .15, x + 3.5, 4.08, next + .15, ink);
    sign(`Via ${via}  ·  ${destination}`, x, 2.86, next - d * .16, 6.92, 1.18, d < 0 ? 0 : Math.PI, '#152436', 'Tren estacionat  ·  Sense sortida');
    sign('Sortida   ·   Metro', x, 2.86, next + d * .16, 6.92, 1.18, d < 0 ? Math.PI : 0, green, d < 0 ? '←  7 m      ·      19 m  →' : '←  11 m');
    for (const island of platforms) portals(s, r, island, band, tactile);
    if (d < 0) {
      s.box(x - 2.3, 2.76, back + 19.82, x + 2.3, 3.76, back + 19.98, ink);
      for (const edge of [-1, 1]) s.box(x + edge * 1.95 - .04, 3.76, back + 19.87, x + edge * 1.95 + .04, 6, back + 19.95, trim);
      sign('←  7–10     11–14  →', x, 2.8, back + 20, 4.4, .94, 0, colour, 'Escales   ·   Ascensors');
      sign('↑  Sortida  ·  Metro', x, 2.8, back + 19.8, 4.4, .94, Math.PI, green, '←  7 m      ·      19 m  →');
      s.floor(x - .18, -47, x + .18, next, .052, tactile);
      s.floor(platforms[0].axis, -47.18, platforms.at(-1).axis, -46.82, .052, tactile);
      for (const { axis, lift: [lx, lz] } of platforms) {
        const a = Math.min(axis, lx - 1.65);
        s.floor(a - .18, -59, a + .18, -36.5, .052, tactile);
        s.floor(a, lz - .18, lx - 1, lz + .18, .052, tactile);
      }
    } else {
      s.floor(-47.18, -16.18, -10.32, -15.82, .054, tactile);
      s.floor(-47.18, guide - .18, -11.82, guide + .18, .051, tactile);
      for (const lane of service.screening) s.floor(lane.x - .18, guide, lane.x + .18, -16, .052, tactile);
      const [exit] = service.exits;
      s.floor(platforms[0].axis - 3.7, -11.48, platforms.at(-1).axis, -11.12, .053, tactile);
      s.floor(exit - .18, guide, exit + .18, -11.3, .053, tactile);
      for (const { axis, lift: [lx, lz] } of platforms) {
        s.floor(axis - .18, -16, axis + .18, -9.45, .053, tactile);
        s.floor(axis - 3.7, -11.3, axis - 3.34, lz + .18, .053, tactile);
        s.floor(axis - 3.52, lz - .18, lx - 1, lz + .18, .053, tactile);
        s.box(axis - 4.67, 2.75, -8.96, axis - 2.43, 3.38, -8.82, ink);
        sign('↕  Ascensor  →', axis - 3.55, 2.79, -8.97, 2.16, .55, Math.PI, green);
        sign(exit < axis ? '←  Sortida' : 'Sortida  →', axis - 3.55, 2.83, -8.81, 2.07, .46, 0, green);
      }
      const arrivals = service.arrivals;
      for (const x of arrivals.exits) {
        s.box(x - 4.12, 1.28, back + .1, x + 4.12, 2.43, back + .18, ink);
        sign('←  Metro  L3  L5', x - 2.23, 1.32, back + .19, 3.64, 1.06, 0, '#b81f31', 'Escales   ·   Ascensor');
        sign('Rodalies  →', x + 1.84, 1.32, back + .19, 4.38, 1.06, 0, '#152436', 'Joan Peiró   ·   Taxi   ·   Països Catalans');
        s.floor(x - .18, 22.82, x + .18, arrivals.front + 2.68, .055, tactile);
      }
      s.floor(platforms[0].axis - .18, arrivals.front + 2.32, platforms.at(-1).axis + .18, arrivals.front + 2.68, .055, tactile);
      for (const { axis, stairs } of platforms) s.floor(axis - .18, arrivals.front + 2.5, axis + .18, stairs[1].z - .5, .055, tactile);
      sign('Arribades  ·  AVE', -28, 1.21, arrivals.front - .14, 5.2, .9, Math.PI, colour, 'Accés no permès');
      sign('Sala d’espera  ·  AVE', -28, 1.2, 20.13, 5.2, .9, 0, colour, 'Entrada pels controls A, B i C');
    }
  }
}
