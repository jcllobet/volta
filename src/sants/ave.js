import * as THREE from 'three';
import { Shape } from '../transit/kit/shape.js';
import { text } from '../transit/kit/signs.js';
import { surface } from '../transit/kit/surface.js';

const SIDES = [-1, 1], ENDS = [-115.3, -89.625, -64.85, -40.075, -15.3, 9.475, 34.25, 59.025, 84.7];
const HALF = 1.475, CAB = 7.8, GAP = .27, DOOR = .72, INSET = 2.875, VESTIBULE = 1.6;
const turn = d => d < 0 ? Math.PI : 0;
const RACK_EDGE = [[.935, 1.9], [.835, 1.932]];
const CONFORT = [[[.947, 'A']], [[.583, 'B'], [1.094, 'C']]];
const STANDARD = [[[.661, 'B'], [1.12, 'A']], [[.661, 'C'], [1.12, 'D']]];

function frame(s, r, x, z, yaw, build) {
  s.at(x, 0, z, yaw, () => r.windows.at(x, 0, z, yaw, build));
}

function instances(r, places, build) {
  const one = new Shape(), matrix = new THREE.Matrix4();
  build(one);
  const mesh = new THREE.InstancedMesh(one.geometry(), r.light, places.length);
  places.forEach(({ x = 0, z, yaw = 0 }, i) => mesh.setMatrixAt(i, matrix.makeRotationY(-yaw).setPosition(r.axis + x, 0, z)));
  r.S.group.add(mesh);
}

function profile(w = HALF, shoulder = 2.38, top = 3.2, lift = 0) {
  const side = t => (.325 + lift) * (1 - t) + shoulder * t, roof = t => shoulder + (top - shoulder) * t;
  return [[.86 * w, -.24], [.965 * w, -.125], [w, 0], [w, .105 + lift], [w, .16 + lift], [w, .205 + lift], [w, .325 + lift],
    [w, side(.36)], [w, side(.405)], [w, side(.88)], [w, side(.925)], [w, shoulder], [.974 * w, roof(.32)],
    [.91 * w, roof(.57)], [.79 * w, roof(.78)], [.64 * w, roof(.90)], [.46 * w, roof(.965)], [.23 * w, roof(.992)], [0, top]];
}

function pane(s, r, a, b, x, face, bottom, top) {
  const rim = (p, edge, cut) => {
    const u = a + edge, v = b - edge, lo = bottom + edge, hi = top - edge;
    return [[p, lo + cut, u], [p, hi - cut, u], [p, hi, a + .17], [p, hi, b - .17],
      [p, hi - cut, v], [p, lo + cut, v], [p, lo, b - .17], [p, lo, a + .17]];
  };
  const outer = rim(face, 0, 0), lip = rim(face - .014, .094, .076), inner = rim(x, 0, 0);
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    s.quad(outer[i], outer[j], lip[j], lip[i], r.seal);
    s.quad(lip[i], lip[j], inner[j], inner[i], r.lining);
  }
  for (let i = 1; i < 4; i++) r.windows.quad(lip[0], lip[2 * i - 1], lip[2 * i], lip[2 * i + 1], r.glass);
}

function door(s, r, z, d, open) {
  const p = z + (open ? d * DOOR * 2 : 0), a = p - DOOR, b = p + DOOR;
  const x = open ? 1.477 : 1.35, face = open ? 1.5 : HALF;
  for (const edge of [z - DOOR - .046, z + DOOR + .046]) {
    s.box(1.326, 0, edge - .046, 1.48, 2.145, edge + .046, r.seal, 'yY');
    s.pipe([[1.33, .38, edge], [1.24, .47, edge], [1.24, 1.72, edge], [1.33, 1.81, edge]], .022, r.trim, 6);
  }
  s.box(1.326, 2.085, z - DOOR, 1.48, 2.145, z + DOOR, r.seal, 'YzZ');
  s.ceil(1.34, z - DOOR, 1.467, z + DOOR, 2.081, r.lamp);
  if (open) {
    s.floor(1.35, z - DOOR, 1.5, z + DOOR, 0, r.trim);
    s.floor(1.355, z - DOOR, 1.405, z + DOOR, .003, r.gold);
  }
  s.box(x, 0, a, face, .76, b, r.body, 'yY');
  s.box(x, 1.93, a, face, 2.085, b, r.body, 'yY');
  for (const u of [a, b - .325]) s.box(x, .76, u, face, 1.93, u + .325, r.body, 'yY');
  pane(s, r, a + .325, b - .325, x, face, .76, 1.93);
  if (open) s.wall([x, b - .325], [x, a + .325], .76, 1.93, r.ink);
  for (const u of [a, b - .033]) s.box(x - .001, 0, u, face + .002, 2.085, u + .033, r.seal, 'yY');
  s.sweep([[face + .003, .105], [face + .003, .16], [face + .003, .205], [face + .003, .325]], a, b, [r.violet, r.body, r.stripe], { flip: true });
  const q = p - d * .528;
  s.rod([x - .012, 1.04, q], [face + .012, 1.04, q], .081, r.seal, 10, .081, true);
  s.rod([x - .014, 1.04, q], [face + .014, 1.04, q], .047, open ? r.green : r.gold, 10, .047, true);
}

function caseOnRack(s, r, z, y, colour) {
  s.box(.87, y, z - .315, 1.29, y + .24, z + .315, colour, 'y');
  for (const a of [z - .231, z + .201]) s.box(.865, y, a, 1.295, y + .245, a + .03, r.ink, 'y');
  s.box(.837, y + .091, z - .09, .87, y + .143, z + .09, r.trim, 'X');
}

function flank(s, r, a, b, lo, hi, doors, platform, number) {
  const { body, lining, trim, seal, stripe } = r, hull = profile();
  s.sweep(hull.slice(0, 3), a, b, [r.skirt, seal], { flip: true });
  s.sweep(hull.slice(11), a, b, [body, body, body, body, r.roof, r.roof, r.roof], { flip: true });
  s.sweep([[1.35, 2.38], [1.35, 2.145], [HALF, 2.145], [HALF, 2.38]], a, b, [lining, seal, body], { flip: true });
  let start = a;
  for (const end of [...doors.map(z => z - DOOR), b]) {
    s.sweep([[1.35, .84], [1.35, .095], [1.35, 0], ...hull.slice(2, 7), [HALF, .84]], start, end,
      [lining, trim, seal, body, r.violet, body, stripe, body], { flip: true });
    s.sweep([[1.35, 2.145], [1.35, 1.91], [HALF, 1.91], [HALF, 2.145]], start, end, [lining, body, body], { flip: true });
    if (start < lo && end > hi) {
      for (const [u, v] of [[start, lo], [hi, end]]) s.box(1.35, .84, u, HALF, 1.91, v, body, 'yYzZ');
      const n = Math.round((hi - lo) / 2), step = (hi - lo) / n;
      for (let i = 0; i < n; i++) pane(s, r, lo + i * step, lo + (i + 1) * step, 1.35, HALF, .84, 1.91);
    } else s.box(1.35, .84, start, HALF, 1.91, end, body, 'yYzZ');
    start = end + 2 * DOOR;
  }
  for (const z of doors) door(s, r, z, z < lo ? -1 : 1, platform);
  s.sweep([[1.35, 2.38], [.78, 2.44], [.59, 2.37], [.365, 2.37], [.29, 2.44], [0, 2.44]], a, b, [lining, trim, r.vent, trim, lining]);
  const lights = Math.ceil((b - a) / 2.3), pitch = (b - a) / lights;
  for (let i = 0; i < lights; i++) s.ceil(.39, a + pitch * i + .03, .57, a + pitch * (i + 1) - .03, 2.367, r.lamp);
  s.box(1.302, .795, lo, 1.35, .847, hi, trim, 'X');
  if (number === 4) return;
  s.sweep([[1.35, 1.9], ...RACK_EDGE, [.79, 2.03], [.83, 2.03], [.85, 1.975], [1.35, 1.975]], lo, hi,
    [lining, trim, lining, trim, trim, r.skirt]);
  const slots = Math.floor((hi - lo) / 1.9), width = (hi - lo) / slots;
  for (let i = 0; i <= slots; i++) {
    const z = lo + i * width;
    s.rod([.81, 2.02, z], [1.09, 2.41, z], .019, trim, 6);
    const seed = i * 7 + number * 13 + (platform ? 4 : 0);
    if (i < slots && seed % 5 < 2) caseOnRack(s, r, z + width * .48, 1.975, r.cases[seed % r.cases.length]);
  }
}

function vestibule(s, r, floor, z, d, number) {
  const panel = z - d * VESTIBULE, end = z + d * 1.69;
  const grade = number <= 3 ? 'Confort' : number === 4 ? 'Cafetería' : 'Estándar';
  for (const side of SIDES) {
    const x = side * .56, edge = side * 1.35, a = Math.min(x, edge), b = Math.max(x, edge);
    floor.wall([x, panel], [edge, panel]);
    s.box(a, 0, panel - .04, b, .825, panel + .04, r.wood, 'y');
    s.box(a, 2.035, panel - .04, b, 2.38, panel + .04, r.lining, 'Y');
    s.box(x - .032, 0, panel - .046, x + .032, 2.39, panel + .046, r.trim, 'yY');
    r.windows.wall([a, panel], [b, panel], .825, 2.035, r.glass);
    s.box(a, 1.405, panel - .006, b, 1.44, panel + .006, r.stripe, 'xXyY');
    r.sign(String(number), r.axis + side * .95, .25, panel + d * .045, .66, .42, turn(d), r.colour, grade);
  }
  s.box(-.56, 2.095, panel - .04, .56, 2.41, panel + .04, r.lining, 'xXY');
  for (const y of [.15, .81, 1.46, 2.05]) s.box(.735, y - .044, end - .61, 1.35, y, end + .61, r.trim, 'X');
  for (const p of [end - .61, end + .61]) s.box(.735, 0, p - .025, 1.35, 2.05, p + .025, r.wood, 'yX');
  caseOnRack(s, r, end, .15, r.cases[number % r.cases.length]);
  caseOnRack(s, r, end - .14, .81, r.cases[(number + 1) % r.cases.length]);
  floor.block(.735, end - .635, 1.35, end + .635, 0, 2.05);
  s.floor(-1.35, z - 1.54, 1.35, z + 1.54, .004, r.vinyl);
  s.pipe([[-1.35, .9, end - .55], [-1.235, .9, end - .48], [-1.235, .9, end + .48], [-1.35, .9, end + .55]], .026, r.trim);
  r.sign(String(number), r.axis - 1.481, 1.18, z - d * 1.2, .66, .42, -Math.PI / 2, r.colour, grade);
  for (const x of [-1.481, 1.345]) r.sign(r.destination, r.axis + x, 2.149, z, 1.84, .227, -Math.PI / 2, '#141c24');
}

function gangway(s, r, floor, z) {
  floor.flat(-.56, z - GAP, .56, z + GAP, 0, { top: 2.12 });
  s.box(-1.32, -.18, z - GAP, 1.32, 0, z + GAP, r.vent, 'zZ');
  s.box(-1.32, 2.12, z - GAP, 1.32, 2.91, z + GAP, r.seal, 'zZ');
  s.ceil(-.46, z - .035, .46, z + .035, 2.115, r.lamp);
  for (const d of SIDES) {
    floor.block(d * .56, z - .34, d * 1.36, z + .34);
    s.at(0, 0, z, turn(d), () => {
      s.box(.56, 0, -GAP, 1.32, 2.12, GAP, r.seal, 'yYzZ');
      for (const p of [-.18, -.06, .06, .18]) s.box(1.32, -.16, p - .04, 1.388, 2.8, p + .04, r.skirt, 'x');
      for (const side of SIDES) {
        const x = side * .955;
        s.box(x - .395, 0, GAP, x + .395, 2.38, .34, r.lining, 'yYz');
        s.box(side * .56 - .025, 0, GAP, side * .56 + .025, 2.12, .35, r.trim, 'yY');
      }
      s.box(-.56, 2.12, GAP, .56, 2.42, .34, r.lining, 'xXYz');
      const rim = profile();
      for (let i = 1; i < rim.length; i++) {
        const [u, y] = rim[i - 1], [v, h] = rim[i], x = i <= 2 || i > 11 ? 0 : .56;
        for (const e of SIDES) {
          const q = [[e * x, y, GAP], [e * u, y, GAP], [e * v, h, GAP], [e * x, h, GAP]];
          s.quad(...(e < 0 ? q : q.reverse()), r.skirt);
        }
      }
      s.wall([.56, GAP], [-.56, GAP], 2.12, 2.38, r.skirt);
    });
  }
}

function chair(s, r, fabric, wide) {
  const w = wide ? .222 : .194;
  const front = [[-.185, .36], [-.19, .426], [-.13, .478], [.18, .47], [.24, .526], [.256, .77], [.319, 1.095], [.307, 1.303], [.34, 1.36]];
  const back = [[-.14, .326], [.012, .326], [.112, .326], [.26, .326], [.327, .405], [.362, .77], [.43, 1.095], [.421, 1.303], [.39, 1.36]];
  const shell = wide ? r.wood : r.skirt;
  s.sweep([...front, ...back.slice().reverse(), front[0]], -w, w, [...front.map(() => fabric), ...back.map(() => shell)], { axis: 'x', flip: true });
  for (const d of SIDES) {
    const x = d * w, edge = ([z, y]) => [x, y, z];
    for (let i = 1; i < front.length; i++) {
      const q = [edge(front[i - 1]), edge(back[i - 1]), edge(back[i]), edge(front[i])];
      s.quad(...(d > 0 ? q.reverse() : q), i < 4 ? shell : fabric);
    }
    const arm = d * (w + .016);
    s.box(arm - .013, .404, .102, arm + .013, .656, .235, r.trim, 'yY');
    s.box(arm - .015, .641, -.143, arm + .015, .7, .27, r.ink);
  }
  s.sweep([[.303, 1.137], [.29, 1.306], [.335, 1.367], [.394, 1.367], [.437, 1.251]], -w * .76, w * .76, r.lining, { axis: 'x', flip: true });
  s.box(-.068, 0, .013, .068, .33, .219, r.skirt, 'yY');
  s.box(-w * .83, .725, .346, w * .83, 1.02, .422, r.lining, 'z');
  s.box(-.039, .993, .421, .039, 1.041, .436, r.trim, 'z');
  s.wall([-.143, .365], [.143, .365], .435, .648, r.ink);
}

function accessible(s, r, lo, pitch) {
  const z = lo + 1.5 * pitch;
  s.floor(.42, lo + .08, 1.349, lo + 3 * pitch - .08, .006, r.blue);
  s.floor(.42, z - .021, 1.349, z + .021, .009, r.lining);
  s.pipe([[1.35, .76, z - 1.25], [1.225, .76, z - 1.19], [1.225, .76, z + 1.19], [1.35, .76, z + 1.25]], .026, r.trim);
  for (const d of SIDES) r.sign('♿︎', r.axis + 1.344, .242, z + d * .73, .36, .36, -Math.PI / 2, '#175580');
  r.sign('♿︎', r.axis - 1.482, .438, lo - .4, .36, .36, -Math.PI / 2, '#175580');
}

function seatPlate(r, side, z, codes) {
  const width = 60 * codes.length + 22;
  const [u0, v0, u1, v1] = r.S.sheet.put('seats:' + codes.join(':'), width, 36, g => {
    g.fillStyle = '#1e2b3a'; g.fillRect(0, 0, width, 36);
    g.strokeStyle = '#ffdc89'; g.lineWidth = 2.5;
    g.beginPath(); g.roundRect(side < 0 ? 6 : width - 18, 9, 12, 17, 4); g.stroke();
    for (const [i, code] of codes.entries()) {
      const x = 30 + i * 60;
      text(g, code, side < 0 ? width - x : x, 19, 26, { a: 'center', w: 700, max: 54 });
    }
  });
  const [bottom, top] = RACK_EDGE, half = side * width * .001;
  const corner = ([x, y], dz) => [r.axis + side * x, y - .002, z + dz];
  r.signs.quad(corner(bottom, -half), corner(bottom, half), corner(top, half), corner(top, -half), 0,
    { k: .5, uv: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]] });
}

function saloon(s, r, car, lo, hi, number) {
  const comfort = number <= 3, end = number === 1 || number === 8;
  const layout = comfort ? CONFORT : STANDARD;
  const count = comfort ? (end ? 10 : 14) : (end ? 12 : 16);
  const split = number === 1 ? 1 : number === 8 ? count - 1 : count / 2;
  const pitch = (hi - lo) / count, seats = [];
  if (number === 5) accessible(s, r, lo, pitch);
  for (let i = 0; i < count; i++) {
    const z = lo + (i + .5) * pitch, d = i < split ? -1 : 1;
    for (const side of SIDES) {
      if (number === 5 && side > 0 && i < 3) continue;
      const pair = layout[side < 0 ? 0 : 1], codes = [];
      for (const [p, letter] of pair) {
        const code = `${i + 1}${letter}`;
        codes.push(code);
        seats.push({ x: side * p, y: .47, z, yaw: turn(d), coach: number, code });
        const lamp = side * (p > 1 ? 1.21 : 1.024);
        s.ceil(lamp - .046, z - .057, lamp + .046, z + .057, 1.896, r.lamp);
      }
      r.plates.push({ side, z, codes });
      const [aisle] = pair[0];
      car.floor.block(side * (aisle - (comfort ? .254 : .226)), z + d * .245, side * 1.35, z + d * .444, 0, 1.37);
    }
  }
  if (end) {
    const z = number === 1 ? lo + pitch : hi - pitch;
    for (const d of SIDES) {
      s.at(0, 0, z, turn(d), () => {
        s.box(.54, .723, -.194, 1.35, .77, .194, r.wood, 'X');
        s.box(1.112, 0, -.085, 1.21, .73, .085, r.trim, 'yY');
      });
      car.floor.block(d * .54, z - .194, d * 1.35, z + .194, 0, .77);
    }
  }
  car.seats.push(...seats);
  instances(r, seats, shape => chair(shape, r, number === 1 ? r.club : comfort ? r.leather : r.cloth, comfort));
}

function cafeteria(s, r, floor, lo, hi) {
  const z = (lo + hi) / 2, a = z - 5.8, b = z + 5.8;
  floor.block(.59, a, 1.35, b, 0, 1.16);
  s.box(.65, 0, a, 1.35, 1.086, b, r.wood, 'yYX');
  s.box(.59, 1.086, a, 1.35, 1.15, b, r.lining, 'X');
  s.wall([.646, a], [.646, b], 1.008, 1.042, r.lamp);
  s.rod([.573, .21, a], [.573, .21, b], .032, r.trim, 8, .032, true);
  s.box(1.228, 1.15, z - 2.39, 1.345, 2.38, z + 2.39, r.violet, 'yY');
  r.sign('Cafetería', r.axis + 1.22, 1.881, z, 1.32, .316, -Math.PI / 2, r.colour);
  s.box(.823, 1.15, z - .54, 1.199, 1.6, z + .54, r.trim, 'y');
  s.box(.805, 1.204, z - .44, .823, 1.485, z + .44, r.seal, 'X');
  for (const d of SIDES) {
    const p = z + d * 1.44;
    s.box(.961, 1.449, p - .65, 1.228, 1.48, p + .65, r.trim, 'X');
    for (let j = 0; j < 5; j++) {
      const q = p - .46 + .23 * j;
      s.rod([1.088, 1.48, q], [1.088, 1.687, q], .066, r.cases[j % r.cases.length], 8, .046, true);
      s.rod([1.088, 1.687, q], [1.088, 1.76, q], .024, r.gold, 6, .024, true);
    }
    s.box(.779, 1.415, z + d * .21 - .042, .891, 1.46, z + d * .21 + .042, r.trim);
  }
  for (let i = -2; i <= 2; i++) {
    const p = z + i * 2.79;
    s.rod([-.984, 0, p], [-.984, 1.003, p], .075, r.trim);
    s.rod([-.984, 1.003, p], [-.984, 1.055, p], .365, r.wood, 16, .365, true);
    s.rod([-.984, 1.055, p], [-.984, 1.065, p], .353, r.lining, 16, .353, true);
    floor.block(-1.35, p - .305, -.62, p + .305, 0, 1.065);
    if (i % 2) s.rod([-1.09, 1.065, p], [-1.09, 1.196, p], .042, r.body, 8, .059, true);
  }
}

function bogie(s, r) {
  s.box(-1.015, -.41, -1.23, 1.015, -.16, 1.23, r.seal);
  for (const d of SIDES) {
    const x = d * .75;
    for (const z of [-1.15, 1.15]) {
      s.rod([x - .082, -.37, z], [x + .082, -.37, z], .32, r.skirt, 16, .32, true);
      s.rod([x, -.37, z], [d * 1.144, -.37, z], .14, r.trim, 10, .115, true);
    }
    s.box(x * 1.4 - .062, -.386, -1.14, x * 1.4 + .062, -.24, 1.14, r.skirt);
    s.rod([x, -.395, 0], [d * 1.19, -.395, 0], .185, r.vent, 10, .185, true);
  }
}

function roofGear(s, r, z, d) {
  s.at(0, 0, z, turn(d), () => {
    s.box(-.67, 3.156, -1.46, .67, 3.235, 1.46, r.vent, 'y');
    for (const x of [-.31, .31]) s.pipe([[x, 3.22, -1.166], [x, 3.52, .846], [x, 3.739, -.62]], .029, r.seal, 6);
    s.box(-.88, 3.733, -.659, .88, 3.787, -.58, r.trim);
  });
}

function controls(s, r) {
  s.box(-1.32, -.13, 0, 1.32, .47, 3.65, r.skirt);
  s.wall([1.36, 3.52], [-1.36, 3.52], .46, 1.545, r.ink);
  s.floor(-1.33, 2.77, 1.33, 3.53, 1.545, r.ink);
  s.rod([0, .47, 1.23], [0, .857, 1.23], .103, r.trim);
  s.box(-.292, .837, .946, .292, .998, 1.496, r.ink);
  s.box(-.265, .985, .874, .265, 1.639, 1.057, r.ink);
  s.box(-.21, 1.61, .911, .21, 1.816, 1.086, r.skirt);
  s.box(-1.136, .47, 1.996, 1.136, 1.231, 2.723, r.ink);
  s.box(-1.179, 1.189, 1.781, 1.179, 1.274, 2.77, r.skirt);
  for (const x of [-.625, 0, .625]) {
    s.box(x - .282, 1.27, 2.133, x + .282, 1.59, 2.337, r.seal);
    s.wall([x + .24, 2.13], [x - .24, 2.13], 1.316, 1.548, r.blue);
    s.wall([x + .204, 2.126], [x - .204, 2.126], 1.493, 1.507, r.green);
    for (const u of [-.19, -.052, .085]) s.floor(x + u, 1.989, x + u + .08, 2.027, 1.278, r.green);
  }
  s.rod([.386, 1.26, 2], [.386, 1.472, 1.876], .024, r.trim);
  s.rod([.3, 1.472, 1.876], [.472, 1.472, 1.876], .045, r.ink, 8, .045, true);
  s.box(-1.35, 0, -.047, 1.35, .803, .042, r.wood, 'y');
  s.box(-1.35, 2.053, -.047, 1.35, 2.415, .042, r.lining, 'Y');
  for (const x of [-1.297, -.59, .59, 1.297]) s.box(x - .042, .8, -.047, x + .042, 2.06, .042, r.trim, 'yY');
  r.windows.wall([-1.335, 0], [1.335, 0], .795, 2.06, r.glass);
}

function drivingEnd(s, r, d) {
  const rings = [[0], [.36], [.48], [1.82, 1.456, 2.23, 3.045], [2.02, 1.447, 2.18, 2.989],
    [2.16, 1.44, 2.13, 2.938], [2.7, 1.421, 1.93, 2.66], [3.3, 1.395, 1.65, 2.229], [3.94, 1.367, 1.323, 1.808],
    [4.12, 1.358, 1.25, 1.704], [4.72, 1.323, 1.032, 1.416], [5.23, 1.283, .914, 1.244], [5.8, 1.228, .792, 1.097],
    [6.38, 1.148, .683, .971, .018], [6.94, 1.02, .593, .842, .028], [7.38, .824, .522, .751, .042],
    [7.6, .655, .482, .686, .05], [7.74, .417, .455, .625, .055], [CAB, .19, .445, .602, .055]];
  const sections = rings.map(([z, ...p]) => profile(...p).map(([x, y]) => [x, y, z]));
  const mirror = ([x, y, z]) => [-x, y, z];
  for (let i = 1; i < sections.length; i++) {
    const a = sections[i - 1], b = sections[i];
    for (let j = 0; j < a.length - 1; j++) {
      let finish = j < 2 ? r.skirt : j === 3 ? r.violet : j === 5 ? r.stripe : r.body;
      if (i >= 2 && i <= 4 && j >= 7 && j <= 9) finish = i === 3 && j === 8 ? r.glass : r.seal;
      if (i >= 5 && i <= 9 && j >= 12) finish = i > 5 && i < 9 && j >= 14 ? r.glass : r.seal;
      if ((i === 12 || i === 13) && j >= 11 && j <= 13) finish = r.seal;
      const q = [a[j], a[j + 1], b[j + 1], b[j]], shape = finish === r.glass ? r.windows : s;
      shape.quad(...q, finish);
      shape.quad(...q.map(mirror).reverse(), finish);
      if (shape === s && i < 10) {
        s.quad(...q.map(mirror), r.ink);
        s.quad(...q.reverse(), r.ink);
      }
    }
    s.quad(mirror(a[0]), a[0], b[0], mirror(b[0]), r.skirt);
  }
  const nose = sections.at(-1);
  for (let i = 1; i < nose.length; i++) {
    const a = nose[i - 1], b = nose[i];
    s.quad(mirror(a), a, b, mirror(b), i <= 2 ? r.skirt : i === 4 ? r.violet : i === 6 ? r.stripe : r.body);
  }
  for (const e of SIDES) {
    for (const [i, radius] of [[11, .073], [13, .105]]) {
      const [x, y, z] = sections[12][12].map((v, j) => .58 * v + .42 * sections[i][13][j]);
      const p = [e * x, y, z];
      s.rod(p, [e * (x + .029), y + .024, z + .03], radius, r.trim, 14, radius, true);
      s.rod(p, [e * (x + .035), y + .029, z + .036], radius * .76, d > 0 ? r.lamp : r.red, 14, radius * .76, true);
    }
    const point = (i, j) => { const [x, y, z] = sections[i][j]; return [x * e, y + .02, z]; };
    s.rod(point(9, 17), point(7, 16), .021, r.seal, 6);
    s.rod(point(8, 17), point(6, 15), .018, r.seal, 6);
    s.pipe(sections.slice(14, -1).map(ring => [e * (ring[11][0] + .003), ring[11][1], ring[11][2]]), .009, r.skirt, 5);
  }
  s.box(-.166, 2.996, 1.883, .166, 3.064, 2.061, r.seal);
  s.box(-.122, 3.007, 2.06, .122, 3.052, 2.067, d > 0 ? r.lamp : r.red, 'z');
  controls(s, r);
}

function coach(s, r, car, number) {
  const { floor } = car, start = ENDS[number - 1], end = ENDS[number], centre = (start + end) / 2;
  car.sections.push({ centre, length: end - start });
  const first = number === 1, last = number === 8, a = start + (first ? CAB : GAP), b = end - (last ? CAB : GAP);
  const lo = first ? a + .32 : start + INSET + VESTIBULE, hi = last ? b - .32 : end - INSET - VESTIBULE;
  const doors = [];
  if (!first) doors.push(start + INSET);
  if (!last) doors.push(end - INSET);
  floor.flat(-1.5, a, 1.5, b, 0, { top: 2.42 });
  floor.wall([1.35, a], [1.35, b]);
  const lining = -1.35;
  let edge = a;
  for (const z of doors) {
    car.doors.push({ x: -1.5, lining, z, w: 2 * DOOR, open: 1 });
    floor.wall([lining, edge], [lining, z - DOOR]);
    edge = z + DOOR;
    vestibule(s, r, floor, z, z < lo ? -1 : 1, number);
  }
  floor.wall([lining, edge], [lining, b]);
  s.box(-1.32, -.18, a, 1.32, -.006, b, r.skirt, 'Y');
  s.box(-1.22, -.494, centre - 6, 1.22, -.177, centre + 6, r.vent, 'Y');
  s.floor(-1.35, a, 1.35, b, 0, number === 4 ? r.vinyl : r.carpet);
  for (const d of SIDES) s.floor(d * .389 - .017, lo, d * .389 + .017, hi, .003, number < 4 ? r.gold : r.stripe);
  flank(s, r, a, b, lo, hi, doors, false, number);
  frame(s, r, 0, 0, Math.PI, () => flank(s, r, -b, -a, -hi, -lo, doors.map(z => -z).reverse(), true, number));
  if (number === 4) cafeteria(s, r, floor, lo, hi);
  else saloon(s, r, car, lo, hi, number);
  if (!last) gangway(s, r, floor, end);
  if (first || last) {
    const z = first ? a : b, d = first ? -1 : 1;
    floor.wall([-1.35, z], [1.35, z]);
    frame(s, r, 0, z, turn(d), () => drivingEnd(s, r, d));
  }
  if (number === 2 || number === 7) roofGear(s, r, centre, number === 2 ? -1 : 1);
}

export function ave(s, kit, service, car) {
  const { finish, S } = kit, axis = service.trainX, start = ENDS[0], end = ENDS.at(-1);
  const light = surface(S.finishes, {
    box: [axis - HALF, -.24, start, axis + HALF, 2.44, end], amb: [.235, .222, .216],
    tubes: SIDES.map(d => [axis + d * .48, 2.36, start, axis + d * .48, 2.36, end, .85, .23]),
  });
  const r = {
    ...kit, axis, light, plates: [], colour: service.colour, destination: `${service.name}  ·  ${service.destination}`,
    body: finish('#f8f6f1', 'plain', { gloss: .78 }), stripe: finish(service.colour, 'plain', { gloss: .71 }), violet: finish('#482345'),
    glass: finish('#547c8d', 'glass', { gloss: .99 }), seal: finish('#101a24', 'plain', { gloss: .74 }), skirt: finish('#434c58'),
    roof: finish('#9fa6aa', 'plain', { gloss: .6 }), vent: finish('#606970', 'ribs', { size: [3, 3] }), lining: finish('#f4eddd'),
    wood: finish('#b2845d', 'wood', { gloss: .31 }), gold: finish('#ecae46'), blue: finish('#2b668e'),
    cloth: finish('#3e567d'), leather: finish('#713952', 'plain', { gloss: .45 }), club: finish('#884e39', 'plain', { gloss: .52 }),
    carpet: finish('#484058', 'terrazzo', { size: [160, 225], joint: '#49405a', gap: .05 }), vinyl: finish('#888888'),
    green: finish('#54eab0', 'glow', { glow: 1.8 }), red: finish('#ff372a', 'glow', { glow: 2.3 }),
  };
  r.cases = [r.blue, r.leather, r.gold, r.ink];
  frame(s, r, axis, 0, 0, () => {
    for (let number = 1; number <= 8; number++) coach(s, r, car, number);
  });
  for (const { side, z, codes } of r.plates) seatPlate(r, side, z, codes);
  const bogies = car.sections.flatMap(({ centre, length }, i) => SIDES.map(d => {
    const inset = i === 0 && d < 0 || i === 7 && d > 0 ? 4.85 : 3.7;
    return { z: centre + d * (length / 2 - inset) };
  }));
  instances(r, bogies, shape => bogie(shape, r));
}
