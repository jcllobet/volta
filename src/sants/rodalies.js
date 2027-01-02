import { Floors } from '../transit/floor.js';

const SIDES = [-1, 1], PAIR = [.665, 1.12];
const BAYS = Array.from({ length: 6 }, (_, i) => (i - 2.5) * 1.85);
const turn = d => d < 0 ? Math.PI : 0;

function section(s, r, x, z, yaw, build) {
  s.at(x, 0, z, yaw, () => r.windows.at(x, 0, z, yaw, build));
}

function windowFrame(s, r, a, b, low, high, inside, outside, lining) {
  const rim = (x, inset, cut) => {
    const y = low + inset, h = high - inset, u = a + inset, v = b - inset;
    return [[x, y + cut, u], [x, h - cut, u], [x, h, a + .15], [x, h, b - .15],
      [x, h - cut, v], [x, y + cut, v], [x, y, b - .15], [x, y, a + .15]];
  };
  const outer = rim(outside, 0, 0), inner = rim(inside, 0, 0);
  const lip = rim(outside - .008, .075, .075), reveal = rim(inside + .01, .075, .075);
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    s.quad(outer[i], outer[j], lip[j], lip[i], r.seal);
    s.quad(lip[i], lip[j], reveal[j], reveal[i], r.seal);
    s.quad(inner[j], inner[i], reveal[i], reveal[j], lining);
  }
  const x = outside - .018;
  r.windows.wall([x, b - .075], [x, a + .075], low + .075, high - .075, r.glass);
}

function doorway(s, r, { z, w }, open) {
  const half = w / 2;
  s.box(1.33, 2.095, z - half, 1.49, 2.16, z + half, r.seal);
  s.box(1.36, 2.08, z - half, 1.475, 2.095, z + half, r.lamp, 'Y');
  if (open) {
    s.floor(1.37, z - half, 1.5, z + half, 0, r.trim);
    s.floor(1.32, z - half, 1.383, z + half, .003, r.yellow);
  }
  const x = open ? 1.48 : 1.37, face = open ? 1.525 : 1.47;
  for (const d of SIDES) {
    const mid = z + d * half * (open ? 1.5 : .5), a = mid - half / 2, b = mid + half / 2;
    s.box(x, 0, a, face, .81, b, r.orange);
    s.box(x, 1.93, a, face, 2.09, b, r.orange);
    for (const p of [a, b - .09]) s.box(x, .81, p, face, 1.93, p + .09, r.orange, 'yY');
    windowFrame(s, r, a + .09, b - .09, .81, 1.93, x, face, r.seal);
    const seam = mid - d * (half / 2 - .018), button = mid - d * .28;
    s.box(x - .003, .005, seam - .017, face + .004, 2.09, seam + .017, r.seal);
    s.rod([x - .015, .7, button], [face + .015, .7, button], .061, r.seal, 10, .061, true);
    s.rod([x - .018, .7, button], [face + .018, .7, button], .038, r.green, 10, .038, true);
    const p = z + d * (half + .09);
    s.pipe([[1.38, .23, p], [1.245, .37, p], [1.245, 1.79, p], [1.38, 1.93, p]], .023, r.trim, 6);
    s.rod([1.245, .88, p], [1.245, 1.27, p], .026, r.yellow, 6);
  }
}

function side(s, r, doors, open) {
  const { end, body, seal, lining, orange, trim } = r;
  s.sweep([[1.31, -.29], [1.45, -.135], [1.47, 0]], -end, end, [r.skirt, seal], { flip: true });
  for (const [a, b] of r.panels) {
    s.sweep([[1.37, .82], [1.37, .12], [1.37, 0], [1.47, 0], [1.47, .12], [1.47, .48], [1.47, .82]],
      a, b, [lining, trim, seal, body, orange, body], { flip: true });
    s.box(1.37, 1.93, a, 1.47, 2.14, b, body, 'yY');
    const n = a < 0 && b > 0 ? BAYS.length : 1, step = (b - a - .42) / n;
    for (const p of [a, b - .21]) s.box(1.37, .82, p, 1.47, 1.93, p + .21, body, 'yY');
    for (let i = 0; i < n; i++) windowFrame(s, r, a + .21 + i * step, a + .21 + (i + 1) * step, .82, 1.93, 1.37, 1.47, lining);
    s.box(1.33, .785, a, 1.37, .83, b, trim, 'X');
    for (const p of [a, b - .036]) s.box(1.364, 0, p, 1.474, 2.14, p + .036, seal);
  }
  for (const door of doors) doorway(s, r, door, open);
  s.sweep([[1.37, 2.45], [1.37, 2.14], [1.47, 2.14], [1.47, 2.37], [1.435, 2.53], [1.32, 2.69], [1.12, 2.79], [.84, 2.83]],
    -end, end, [lining, seal, body, body, body, body, trim], { flip: true });
  s.box(1.446, 2.375, -end, 1.478, 2.413, end, orange, 'x');
  s.box(.38, 2.385, -9.6, .615, 2.45, 9.6, trim, 'Y');
  for (let z = -9.6; z < 9.5; z += 2.4) s.ceil(.404, z + .04, .59, z + 2.36, 2.38, r.lamp);
  s.box(.86, 1.975, -5.46, 1.37, 2.025, 5.46, lining);
  s.rod([.857, 2.03, -5.46], [.857, 2.03, 5.46], .037, trim, 8, .037, true);
  for (const z of [-5.4, -3.7, 0, 3.7, 5.4]) s.rod([.88, 2.01, z], [1.18, 2.45, z], .024, trim, 6);
}

const front = [[.355, 1.105], [.29, .91], [.24, .52], [.18, .46], [-.105, .47], [-.154, .414]];
const back = [[.415, 1.115], [.396, .91], [.356, .407], [.29, .34], [-.08, .34], [-.119, .36]];

function pair(s, r, side, fabric) {
  const { trim, lining, seal } = r;
  const colours = [seal, fabric, fabric, fabric, fabric, lining, lining, lining, lining, lining, lining, lining];
  for (const offset of PAIR) {
    const x = side * offset;
    s.sweep([...front, ...back.slice().reverse(), front[0]], x - .214, x + .214, colours, { axis: 'x' });
    for (const d of SIDES) {
      const edge = ([z, y]) => [x + d * .214, y, z];
      for (let i = 1; i < front.length; i++) {
        const q = [edge(front[i - 1]), edge(back[i - 1]), edge(back[i]), edge(front[i])];
        s.quad(...(d < 0 ? q.reverse() : q), lining);
      }
    }
  }
  const x = side * .89, h = side * PAIR[0];
  s.box(x - .11, 0, .04, x + .11, .33, .25, trim, 'yY');
  s.box(x - .433, .295, -.052, x + .433, .36, .256, seal);
  s.pipe([[h - .112, 1.08, .38], [h - .094, 1.188, .39], [h + .094, 1.188, .39], [h + .112, 1.08, .38]], .021, trim, 6);
}

function saloon(s, r, { seats, floor, centre }) {
  s.floor(-1.37, -r.end, 1.37, r.end, 0, r.vinyl);
  s.ceil(-1.37, -r.end, 1.37, r.end, 2.45, r.lining);
  s.ceil(-.14, -9.6, .14, 9.6, 2.442, r.vent);
  for (const bay of BAYS) {
    const priority = bay === BAYS[0];
    for (const side of SIDES) {
      if (priority && side > 0) {
        s.floor(.42, bay - .85, 1.36, bay + .85, .003, r.blue);
        s.pipe([[1.37, .81, bay - .66], [1.235, .81, bay - .66], [1.235, .81, bay + .66], [1.37, .81, bay + .66]], .03, r.trim);
        r.sign('Espai reservat', r.axis + 1.36, .285, centre + bay, 1.13, .315, -Math.PI / 2, '#175580', 'Mobilitat reduïda');
        continue;
      }
      for (const d of SIDES) {
        const z = bay + d * .475, yaw = turn(d);
        s.at(0, 0, z, yaw, () => pair(s, r, d * side, priority ? r.priority : r.cloth));
        floor.block(side * .45, z + d * .23, side * 1.37, z + d * .45, 0, 1.12);
        for (const x of PAIR) seats.push({ x: side * x, y: .46, z, yaw });
      }
    }
  }
  for (const d of SIDES) {
    for (const side of SIDES) {
      if (d < 0 && side > 0) continue;
      const x = side * .59, z = d * 5.59;
      floor.wall([x, z], [side * 1.37, z], 0, 1.78);
      s.rod([x, 0, z], [x, 2.39, z], .026, r.trim);
      s.rod([x, 1.76, z], [side * 1.37, 1.76, z], .019, r.trim);
      s.rod([x, .86, z], [side * 1.37, .86, z], .023, r.trim);
      r.windows.wall([x, z], [side * 1.37, z], .86, 1.76, r.glass);
    }
    const z = d * (r.end - .13), cab = centre * d > 0, gap = cab ? .46 : .68;
    if (cab) floor.wall([-1.38, z], [1.37, z]);
    else for (const side of SIDES) floor.wall([side * gap, z], [side * 1.37, z]);
    for (const side of SIDES) {
      const x = side * (1.37 + gap) / 2, w = (1.37 - gap) / 2;
      s.box(x - w, 0, z - .095, x + w, 2.45, z + .095, r.lining);
      s.box(side * gap - .032, 0, z - .103, side * gap + .032, 2.04, z + .103, r.trim);
    }
    s.box(-gap, 2, z - .095, gap, 2.45, z + .095, r.lining);
    if (cab) {
      s.box(-gap, 0, z - .046, gap, .87, z + .046, r.trim);
      r.windows.wall([-gap, z], [gap, z], .87, 2, r.glass);
      s.box(-gap, .96, z - .025, gap, 1.035, z + .025, r.orange);
    } else {
      s.floor(-gap, z - .24, gap, z + .24, .006, r.trim);
      for (const side of SIDES) floor.wall([side * gap, z - .24], [side * gap, z + .24]);
    }
    s.box(-.86, 2.02, z - .135, .86, 2.325, z + .135, r.seal);
    r.sign(r.destination, r.axis, 2.05, centre + z - d * .14, 1.62, .24, turn(-d), '#10191d');
  }
}

function bogie(s, r, z) {
  s.box(-1.07, -.46, z - 1.27, 1.07, -.135, z + 1.27, r.seal);
  for (const d of SIDES) {
    const x = d * .886;
    for (const b of [z - 1.05, z + 1.05]) {
      s.rod([x - .085, -.38, b], [x + .085, -.38, b], .31, r.skirt, 16, .31, true);
      s.rod([x, -.38, b], [d * 1.14, -.38, b], .132, r.trim, 10, .132, true);
    }
  }
}

function equipment(s, r, cars) {
  for (const { centre } of cars) {
    s.box(-1.31, -.145, centre - r.end, 1.31, -.01, centre + r.end, r.skirt);
    s.box(-1.22, -.515, centre - 5, 1.22, -.142, centre + 5, r.vent);
    s.floor(-.84, centre - r.end, .84, centre + r.end, 2.83, r.trim);
    s.box(-.96, 2.795, centre - 3.15, .96, 3.17, centre + 3.15, r.vent);
    s.box(-.99, 3.155, centre - 3.18, .99, 3.216, centre + 3.18, r.trim);
  }
  for (const d of SIDES) {
    const z = d * 10;
    s.box(-1.33, -.17, z - .105, 1.33, 0, z + .105, r.trim);
    s.box(-1.33, 2, z - .105, 1.33, 2.7, z + .105, r.seal);
    for (const side of SIDES) {
      const x = side * 1.01;
      s.box(x - .33, 0, z - .105, x + .33, 2, z + .105, r.seal);
      for (const offset of [-.074, 0, .074]) s.box(side * 1.36 - .044, -.17, z + offset - .023, side * 1.36 + .044, 2.68, z + offset + .023, r.seal);
    }
    bogie(s, r, z);
    bogie(s, r, d * 28);
    const x = d * .32;
    s.pipe([[x, 2.83, 4], [x, 3.33, 5.52], [x, 3.755, 4.42]], .035, r.seal, 6);
  }
  s.box(-.87, 3.735, 4.36, .87, 3.8, 4.48, r.trim);
}

function drivingEnd(s, r, d) {
  const { body, orange, seal, skirt, trim, lamp, glass } = r;
  const rings = [
    [-.43, 1.24, 2.39, .78], [-.29, 1.31, 2.53, .9, skirt], [-.135, 1.45, 2.61, .97, skirt],
    [0, 1.47, 2.66, 1, seal], [.12, 1.47, 2.68, 1, seal],
    [.86, 1.47, 2.68, 1.04, orange, orange, body], [1, 1.47, 2.64, 1.02, seal, orange, seal],
    [2, 1.47, 2.24, .87, glass, seal, glass], [2.34, 1.47, 2.24, .84, seal, orange, body],
    [2.37, 1.47, 2.215, .83, orange], [2.53, 1.435, 2.05, .75, orange, orange, body],
    [2.69, 1.32, 1.85, .66, orange, body, body], [2.79, 1.12, 1.64, .54, body], [2.83, .84, 1.43, .43, trim],
  ];
  const outline = ([y, x, z, w]) => [[0, y, z], [w, y, z], [w + .14, y, z - .055], [x - .055, y, z - .34], [x, y, z * .55], [x, y, .18], [x, y, 0]];
  const mirror = ([x, y, z]) => [-x, y, z];
  for (let i = 1; i < rings.length; i++) {
    const a = outline(rings[i - 1]), b = outline(rings[i]);
    const [, , , , face, cheek = face, side = face] = rings[i];
    for (let j = 0; j < a.length - 1; j++) {
      const f = j === 0 ? face : j < 4 ? cheek : j === 4 ? side : body;
      const shape = f === glass ? r.windows : s, q = [a[j], a[j + 1], b[j + 1], b[j]];
      shape.quad(...q, f);
      shape.quad(...q.map(mirror).reverse(), f);
      if (f !== glass) {
        s.quad(...q.map(mirror), r.ink);
        s.quad(...q.reverse(), r.ink);
      }
    }
  }
  const roof = outline(rings.at(-1));
  for (let i = 2; i < roof.length; i++) s.quad(mirror(roof[i - 1]), roof[i - 1], roof[i], mirror(roof[i]), trim);
  s.box(-1.22, -.36, 0, 1.22, .04, 2.38, skirt);
  s.box(-1.14, .04, 1.45, 1.14, .83, 2.28, seal);
  s.box(-.285, .05, .56, .285, .51, 1.11, r.ink);
  s.box(-.264, .5, .54, .264, 1.21, .7, r.ink);
  for (const side of SIDES) {
    const x = side * .835;
    s.rod([x, .48, 2.66], [x, .48, 2.74], .188, seal, 16, .174, true);
    s.rod([x, .48, 2.74], [x, .48, 2.758], .133, trim, 16, .127, true);
    s.rod([x, .48, 2.752], [x, .48, 2.767], .094, d > 0 ? lamp : r.red, 16, .094, true);
    s.rod([x * .705, .39, 2.68], [x * .705, .39, 2.724], .058, d > 0 ? lamp : seal, 10, .058, true);
    s.rod([side * .19, .965, 2.684], [side * .68, 1.165, 2.596], .019, seal, 6);
    s.rod([side * .35, 1.076, 2.632], [side * .951, 1.237, 2.566], .017, seal, 6);
  }
  s.box(-.365, -.415, 2.52, .365, .094, 2.71, seal);
  s.box(-.11, -.23, 2.69, .11, -.06, 2.955, trim);
  s.box(-.237, -.32, 2.91, .237, .03, 3.055, skirt);
  for (const x of [-.116, .116]) s.rod([x, -.14, 3.05], [x, -.14, 3.09], .079, seal, 8, .079, true);
}

export function rodalies(s, kit, service, consist) {
  const { finish, sign } = kit, { trainX: axis } = service;
  const end = 9.9, door = 6.6, half = .84, lining = -1.38;
  const panels = [[-end, -door - half], [-door + half, door - half], [door + half, end]];
  const cars = [-20, 0, 20].map(centre => {
    const floor = new Floors({ z: centre });
    floor.flat(-1.5, -end, 1.5, end, 0, { top: 2.45 });
    for (const [a, b] of panels) floor.wall([lining, a], [lining, b]);
    floor.wall([1.37, -end], [1.37, end]);
    const doors = [-door, door].map(z => ({ x: -1.5, lining, z, w: 2 * half, open: 1 }));
    return { floor, doors, seats: [], centre };
  });
  for (const z of [-10, 10]) consist.floor.flat(-.68, z - .12, .68, z + .12, 0, { top: 2 });
  const r = {
    ...kit, end, panels, axis, destination: service.destination, body: finish('#f3f2eb', 'plain', { gloss: .72 }), orange: finish(service.colour, 'plain', { gloss: .61 }),
    seal: finish('#141a20'), skirt: finish('#485158'), vent: finish('#707a80', 'ribs', { size: [4, 4] }), glass: finish('#628398', 'glass', { gloss: .99 }),
    lining: finish('#dfdfd6'), cloth: finish('#506580'), priority: finish('#985062'), vinyl: finish('#8e989c', 'terrazzo', { size: [180, 240], gap: .06 }),
    yellow: finish('#ffc044'), blue: finish('#37688b'), green: finish('#48df86', 'glow', { glow: 1.6 }), red: finish('#fa3024', 'glow', { glow: 2.4 }),
  };
  s.at(axis, 0, 0, 0, () => equipment(s, r, cars));
  for (const car of cars) {
    const { centre, doors } = car;
    section(s, r, axis, centre, 0, () => {
      for (const d of SIDES) section(s, r, 0, 0, turn(d), () => side(s, r, doors, d < 0));
      saloon(s, r, car);
    });
    consist.sections.push({ centre, length: 20 });
    consist.floor.join(car.floor);
    for (const seat of car.seats) consist.seats.push({ ...seat, z: centre + seat.z });
    sign(service.name, axis - 1.476, .14, centre, 1.42, .32, -Math.PI / 2, service.colour);
    sign('♿︎', axis - 1.48, .17, centre + BAYS[0], .27, .27, -Math.PI / 2, '#175580');
    for (const door of doors) {
      const z = centre + door.z;
      consist.doors.push({ ...door, z });
      sign(service.destination, axis - 1.485, 2.16, z, 1.62, .24, -Math.PI / 2, '#10191d');
      sign(service.destination, axis + 1.36, 2.16, z, 1.62, .24, -Math.PI / 2, '#10191d');
    }
  }
  for (const d of SIDES) {
    const z = d * (cars.at(-1).centre + end);
    section(s, r, axis, z, turn(d), () => drivingEnd(s, r, d));
    sign(service.destination, axis, 2.038, z + d * 2.25, 1.62, .24, turn(d), '#10191d');
    sign('R', axis, .283, z + d * 2.69, .46, .46, turn(d), service.colour);
  }
}
