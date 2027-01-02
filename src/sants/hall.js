import { BENCHES, COLUMNS, DESKS, KIOSKS, SERVICES } from './plan.js';
import { boards } from './boards.js';
import { concourse } from './concourse.js';
import { foodDisplays } from './food.js';
import { room } from './room.js';
import { travellers } from './travellers.js';

const light = {
  box: [-63, 0, -70, 67.5, 6, 70], amb: [.35, .36, .38],
  tubes: [-55, -43, -30, -18, -6, 6, 18, 30, 43, 55].map(x => [x, 5.3, -68, x, 5.3, 68, 3.8, .15]),
};

function windowDesk(s, r, { x, z, yaw, service }) {
  const { ink, finish, trim, lamp, sign } = r;
  const band = finish(service?.colour ?? '#157068'), paper = finish('#f3eedd');
  s.at(x, 0, z, yaw, () => {
    s.box(-1.92, .08, 0, 1.92, .95, .18, band);
    s.box(-1.94, .95, -.07, 1.94, 1.02, .59, trim);
    s.box(-1.88, 2.08, .04, 1.88, 2.12, .55, lamp, 'Y');
    s.box(-1.92, 2.12, 0, 1.92, 2.59, .54, band);
    for (const a of [-1.9, 1.9]) s.box(a - .04, 1.02, .01, a + .04, 2.62, .5, trim);
    s.box(-.34, .6, .68, .34, .65, 1.24, ink);
    s.box(-.34, .65, 1.22, .34, 1.28, 1.33, ink);
    s.box(-.75, 1.02, .3, -.65, 1.23, .42, trim);
    s.box(-1.07, 1.16, .29, -.33, 1.59, .36, ink);
    s.box(-1.05, 1.18, .361, -.35, 1.57, .365, lamp);
    s.box(-.74, 1.02, .44, -.14, 1.05, .58, ink);
    s.box(.38, 1.02, .04, .62, 1.08, .29, ink);
    s.box(.4, 1.08, .16, .6, 1.09, .27, lamp);
    for (let i = 0; i < 3; i++) {
      const a = .98 + i * .23;
      s.box(a, 1.02, .14, a + .19, 1.29, .23, paper);
      s.box(a, 1.14, .13, a + .19, 1.24, .14, band);
    }
  });
  if (service) sign(`${service.name}  ·  Vies ${service.tracks}`, x, 2.14, z - .02, 3.75, .43, Math.PI, service.colour);
}

function counter(s, r, kiosk, display) {
  const [x, z, width, length, label] = kiosk, desks = DESKS.filter(q => q.kiosk === kiosk);
  const { ink, finish, sign, lamp, trim } = r, w = width / 2, l = length / 2;
  const food = display(s, kiosk), wood = finish('#a5734a', 'ribs', { size: [6, 6] });
  const colour = food ? '#50372c' : '#1c555b', fascia = finish(colour), tile = finish('#ddd6c9', 'panel', { size: [60, 25], gloss: .32 });
  const shade = finish('#34414a', 'metal', { gloss: .65 });
  s.at(x, 0, z, 0, () => {
    s.box(-w, 0, -l, w, .12, l, ink);
    const left = desks[0]?.yaw ? 1.75 : .28, front = desks[0]?.service ? 1.75 : .36;
    if (!food) s.box(-w + left, .11, -l + front, w - .28, 3.2, l - .36, shade);
    s.box(-w, 2.64, -l, w, 3.54, l, fascia);
    s.box(-w, 2.59, -l, w, 2.64, l, lamp);
    s.box(-w + (desks[0]?.yaw ? 1.6 : 0), .11, -l + (desks[0]?.service ? 1.6 : 0), w, .96, l, food ? wood : tile);
    s.box(-w + left - .31, .95, -l + front - .39, w + .04, 1.03, l + .04, trim);
    if (food || desks[0]?.service) return;
    for (const d of [-1, 1]) {
      for (let a = -w + .2; a < w; a += 2) s.box(a - .04, 1.03, d * (l - .1) - .05, a + .04, 2.63, d * (l - .1) + .05, ink);
      for (let a = -w + 1; a < w; a += 2) {
        s.box(a - .34, 1.02, d * (l - .15) - .07, a + .34, 1.51, d * (l - .15) + .07, ink);
        s.box(a - .31, 1.12, d * (l - .15) - .08, a + .31, 1.48, d * (l - .15) + .08, trim);
      }
      for (const e of [-1, 1]) s.box(d * (w - .09) - .06, 1.03, e * (l - .09) - .06, d * (w - .09) + .06, 2.66, e * (l - .09) + .06, trim);
    }
  });
  for (const desk of desks) windowDesk(s, r, desk);
  const side = -Math.sign(x), span = Math.min(4.8, length - .2, width - .25);
  for (const d of [-1, 1]) sign(label, x, 2.7, z + d * (l + .02), span, .8, d < 0 ? Math.PI : 0, colour);
  sign(label, x + side * (w + .02), 2.7, z, span, .8, side * Math.PI / 2, colour);
}

function ticketDirections(s, { sign, ink, trim }) {
  const windows = DESKS.filter(d => d.service);
  const [x, z, width, length] = windows[0].kiosk, back = z + length / 2;
  const left = x - width / 2, right = x + width / 2;
  s.box(left, 1.03, back - .38, right, 2.59, back - .12, ink, 'yYz');
  for (const a of [left + .06, x - 2.54, x + 2.54, right - .06]) {
    s.box(a - .04, 1.03, back - .12, a + .04, 2.59, back - .035, trim, 'yYz');
  }
  sign('Finestretes', x, 1.22, back - .1, 4.8, 1.18, 0, '#112437', 'A l’altre costat');
  for (const desk of [windows[0], windows.at(-1)]) {
    const { colour, name, tracks } = desk.service, side = Math.sign(desk.x - x);
    const out = side < 0 ? `←  ${name}` : `${name}  →`, turn = side < 0 ? `${name}  →` : `←  ${name}`;
    sign(out, x + side * width / 3, 1.22, back - .1, 4.06, 1.18, 0, colour, `Vies ${tracks}`);
    const a = x + side * (width / 2 + .69);
    s.box(a - .74, 2.31, desk.z + .08, a + .74, 2.85, desk.z + .22, ink);
    sign(turn, a, 2.35, desk.z + .23, 1.37, .46, 0, colour);
  }
}

function waiting(s, r) {
  const { trim, ink, finish } = r, seat = finish('#455663', 'metal', { gloss: .52 });
  for (const [x, z, width, length] of BENCHES) {
    const w = Math.max(width, length) / 2, n = Math.round(w / .3);
    s.at(x, 0, z, width < length ? Math.PI / 2 : 0, () => {
      s.box(-w, .33, -.11, w, .43, .11, ink);
      for (let i = 0; i < n; i++) {
        const a = -w + 2 * w * i / n, b = a + 2 * w / n;
        s.box(a + .02, .44, -.56, b - .02, .5, .56, seat, 'y');
        s.box(a + .02, .48, -.07, b - .02, 1, .07, seat, 'y');
        if (i % 2 === 0) s.box(a - .026, .46, -.41, a + .026, .66, .41, trim);
      }
      for (const d of [-1, 1]) s.box(d * (w - .39) - .07, 0, -.45, d * (w - .39) + .07, .44, .45, trim);
    });
  }
}

const metro = '#b81f31';

function directions(s, { ink, trim, sign }, z, entrance = false) {
  const scale = entrance ? .56 : 1, base = !entrance && z > 0 ? 2.8 : 3.17, top = base + .98 * scale;
  const centre = -.91, [ave, rodalies] = SERVICES;
  s.box(centre - 7.14 * scale, base, z - .15, centre + 7.14 * scale, top, z + .15, ink);
  for (const d of [-1, 1]) {
    const x = centre + d * 6.5 * scale, face = z + d * .16, angle = d < 0 ? Math.PI : 0;
    s.box(x - .04, top, z - .05, x + .04, 6, z + .05, trim);
    if (d * z < 0) {
      sign(d < 0 ? '↑  Plaça de Joan Peiró   ·   Taxi' : '↑  Plaça dels Països Catalans', centre, base + .06 * scale, face, 14.14 * scale, .86 * scale, angle);
    } else if (entrance) {
      sign('↑  Metro   L5 · L3', centre - 2.6, 3.21, face, 2.71, .47, angle, metro);
      sign(`↑  AVE   ${ave.tracks}`, centre - .14, 3.21, face, 2.16, .47, angle, ave.colour);
      sign(`↑  Rodalies   ${rodalies.tracks}`, centre + 2.47, 3.21, face, 2.99, .47, angle, rodalies.colour);
    } else {
      sign(d < 0 ? 'Metro  →' : '←  Metro', -5.56, base + .06, face, 4.82, .86, angle, metro, 'L5  ·  L3');
      sign(d < 0 ? 'AVE  ↗' : '↑  AVE', -1.16, base + .06, face, 3.86, .86, angle, ave.colour, `Vies ${ave.tracks}`);
      sign(d < 0 ? '↖  Rodalies' : 'Rodalies  ↗', 3.5, base + .06, face, 5.34, .86, angle, rodalies.colour, `Vies ${rodalies.tracks}`);
    }
  }
}

function wayfinding(s, r) {
  const { ink, trim, sign, finish } = r;
  const guide = finish('#d5b562', 'tactile', { size: [4, 4] });
  s.floor(-1.22, -70, -.78, 70, .041, guide);
  for (const [x, z, end] of [[-60, -31, -54.4], [-54.4, -28, -1], [-1, -17, 34], [-60, 23, -1], [-56.1, 5, -54.4], [-55, 43.2, -40]]) s.floor(x, z - .19, end, z + .19, .043, guide);
  for (const [x, a, b] of [[-60, 17, 23], [-54.4, -31, 23], [-56.1, 5, 7], [-18, -30, -28], [-55, 23, 43.2], [-40, 43.2, 70]]) s.floor(x - .19, a, x + .19, b, .044, guide);
  for (const z of [-25, 21]) directions(s, r, z);
  s.box(-41.12, 3.17, -26.65, -32.28, 4.15, -26.35, ink);
  for (const x of [-40.5, -32.9]) s.box(x - .04, 4.15, -26.55, x + .04, 6, -26.45, trim);
  sign('Metro  →', -38.65, 3.23, -26.66, 4.82, .86, Math.PI, metro, 'L5  ·  L3');
  sign('↑  AVE', -34.27, 3.23, -26.66, 3.86, .86, Math.PI, SERVICES[0].colour, `Vies ${SERVICES[0].tracks}`);
  sign('↑  Plaça dels Països Catalans', -36.7, 3.31, -26.34, 8.72, .7);
  for (const z of [-31, 18]) {
    s.box(-62.5, 3.4, z - .1, -52.5, 4.8, z + .1, ink);
    for (const e of [-1, 1]) sign('↓ Metro    L5    L3', -57.5, 3.45, z + e * .12, 9.9, 1.3, e < 0 ? Math.PI : 0, metro);
  }
  for (const [z, title, detail] of [[27, '↑  Joan Peiró  ·  Taxi', '←  Rodalies   ·   AVE   ·   Taquilles'], [44.3, '←  Joan Peiró  ·  Taxi', 'Sortida a 40 m']]) {
    s.box(-62.25, 2.87, z - .12, -53.25, 4.07, z + .12, ink);
    for (const x of [-61.5, -54]) s.box(x - .04, 4.07, z - .04, x + .04, 6, z + .04, trim);
    sign(title, -57.75, 2.92, z - .13, 8.86, 1.1, Math.PI, '#136453', detail);
    sign('↑  Metro   ·   L5   L3', -57.75, 2.92, z + .13, 8.86, 1.1, 0, metro, 'Ascensor   ·   Escales');
  }
  for (const [x, z, w, h, base, west, east] of [
    [12, -16, 3.36, .72, 2.44, ['↑  Rodalies', `Bitllets   ·   Entrada a ${SERVICES[1].x - 12} m`, SERVICES[1].colour], ['↑  Vestíbul', 'Metro   ·   AVE   ·   Sortida']],
    [SERVICES[1].x + 4, -18.6, 2.07, .46, 2.32, ['←  Entrada', '', SERVICES[1].colour], ['Entrada  →', '', SERVICES[1].colour]],
    [-13, -28, 5.6, 1.2, 3, ['↑  Vestíbul', 'Rodalies   ·   Sortida'], ['↑  Metro     AVE  ←', 'Bitllets   ·   Controls A, B i C', SERVICES[0].colour]],
    [-52, 23, 4.4, .94, 2.85, ['↑  Vestíbul', 'Rodalies   ·   Taquilles'], ['←  Joan Peiró', 'Metro  L5  ·  L3  →', '#136453']],
    [-9, 23, 3.2, .81, 2.63, ['Joan Peiró  →', '←  Països Catalans', '#136453'], ['↑  Metro', 'L5   ·   L3', metro]],
    [-47, 43.2, 3, .81, 2.63, ['Joan Peiró  →', 'Sortida   ·   Taxi', '#136453'], ['Metro  →', 'L5   ·   L3', metro]],
  ]) {
    s.box(x - .12, base - .05, z - w / 2 - .05, x + .12, base + h + .05, z + w / 2 + .05, ink);
    for (const d of [-1, 1]) {
      const post = z + d * (w / 2 - .3);
      s.box(x - .035, base + h, post - .035, x + .035, 5.93, post + .035, trim);
      const [title, sub, col] = d < 0 ? west : east;
      sign(title, x + d * .13, base, z, w, h, d * Math.PI / 2, col, sub);
    }
  }
  s.box(-58.39, 3.1, 8.06, -53.91, 4, 8.26, ink);
  for (const x of [-58.05, -54.25]) s.box(x - .035, 4, 8.12, x + .035, 6, 8.2, trim);
  for (const d of [-1, 1]) sign('↕  Ascensor  ·  L5', -56.15, 3.14, 8.16 + d * .11, 4.39, .82, d < 0 ? Math.PI : 0, '#156757', d < 0 ? 'Vestíbul de Metro' : 'Entrada per l’altre costat');
  boards(s, r, light);
}

export function hall(y, below) {
  const r = room('sants-hall', 0, y, light), { S, finish, ink, trim, lamp, stone } = r;
  const ceiling = finish('#848583', 'ribs', { size: [7, 7], joint: '#202327' });
  const panel = finish('#ced0cb', 'panel', { size: [70, 120], joint: '#939898', gloss: .56 });
  S.room(light, s => {
    s.floor(-57, -70, 63, 70, .025, stone);
    for (const [a, b] of [[-70, -30.5], [-19.8, 6.7], [17.5, 70]]) s.floor(-63, a, -57, b, .025, stone);
    s.floor(63, -69, 67.5, -21, .025, stone);
    s.ceil(-63, -70, 63, 70, 6.06, ceiling);
    s.ceil(63, -69, 67.5, -21, 6.06, ceiling);
    for (let x = -54; x <= 60; x += 6) {
      s.box(x - .23, 5.58, -70, x + .23, 6.06, 70, ink, 'Y');
      for (let z = -69; z < 68; z += 6) s.ceil(x - .13, z, x + .13, z + 5.6, 5.575, lamp);
    }
    for (const z of new Set(COLUMNS.filter(q => Math.abs(q[1]) < 70).map(q => q[1]))) s.box(-56, 5.37, z - .46, 60, 5.98, z + .46, panel);
    for (const [x, z, w] of COLUMNS) if (Math.abs(z) < 70) {
      const a = w / 2;
      s.box(x - a, 0, z - a, x + a, 5.9, z + a, panel);
      for (const [lo, hi, f] of [[0, .35, ink], [.35, .42, trim], [2.83, 2.94, trim], [4.96, 5.24, ink]]) s.box(x - a - .02, lo, z - a - .02, x + a + .02, hi, z + a + .02, f);
      s.box(x - a - .2, 5.23, z - a - .2, x + a + .2, 5.45, z + a + .2, trim);
    }
    waiting(s, r);
    const display = foodDisplays(r);
    for (const kiosk of KIOSKS) counter(s, r, kiosk, display);
    wayfinding(s, r);
    concourse(s, r, below);
    ticketDirections(s, r);
    for (const z of [-54, 52]) directions(s, r, z, true);
  });
  S.travellers = travellers(below);
  return r.finishRoom();
}
