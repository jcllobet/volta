import { InstancedMesh, Matrix4 } from 'three';
import { Shape } from '../transit/kit/shape.js';
import { surface } from '../transit/kit/surface.js';
import { BARRIERS, ENTRANCES, RAILINGS, local, world } from './plan.js';

function surround(s, r, panes, { x, z, width, half }) {
  const { trim, ink, lamp } = r, w = width / 2;
  s.at(x, 0, z, 0, () => {
    s.box(-w, 2.64, -.21, w, 2.9, .21, trim);
    s.box(-w, 2.63, -.22, w, 2.69, .22, ink);
    s.box(-w, 3.65, -.15, w, 3.91, .15, ink);
    s.floor(-half, -.32, half, .32, .055, trim);
    for (const side of [-1, 1]) {
      s.box(-.19, 2.72, side * .224 - .038, .19, 2.82, side * .224 + .038, ink);
      s.box(-.04, 2.74, side * .265 - .008, .04, 2.77, side * .265 + .008, lamp);
      const n = Math.ceil((w - half) / 1.47);
      for (let i = 0; i <= n; i++) {
        const a = side * (half + (w - half - .04) * i / n);
        s.box(a - .04, 0, -.09, a + .04, 3.69, .09, trim);
      }
      const a = side < 0 ? -w : half, b = side < 0 ? -half : w;
      s.box(a, 0, -.083, b, .16, .083, ink);
      for (const h of [1, 1.45]) s.box(a, h, -.033, b, h + .055, .033, trim);
    }
  });
  panes.push([x, z, width, 2.88, 3.7]);
  for (const side of [-1, 1]) panes.push([x + side * (w + half) / 2, z, w - half, .16, 2.64]);
}

function sensors(entries, p) {
  const [x, z] = local(p);
  if (Math.abs(Math.abs(z) - 70) > 4.7) return;
  for (const door of entries) {
    if (Math.abs(z - door.z) < 4.7 && Math.abs(x - door.x) < door.half + .65) door.hold = .86;
  }
}

function slide(streets, door, open) {
  const { x, z, half, walls } = door;
  for (const id of walls) streets.removeWall(id);
  walls.length = 0;
  if (open === 1) return;
  for (const d of [-half, half]) walls.push(streets.wall(...world(x + d, z), ...world(x + d * open, z)));
}

export function slidingDoors(s, r, below) {
  const { G, foot, sants } = below, { S, finish, trim, ink, panes } = r;
  for (const [rows, low, high] of [[BARRIERS, .18, 2.28], [RAILINGS, .16, 1.08]]) {
    for (const [x, z, w, l] of rows) panes.push([x, z, Math.max(w, l), low, high, l > w]);
  }
  const entries = S.entrances = ENTRANCES.map(door => ({ ...door, hold: 0, walls: [] }));
  for (const door of entries) surround(s, r, panes, door);
  const gates = sants.access.lanes.map(lane => ({ ...lane.gate, lane }));
  const doors = [...entries, ...gates];
  const frame = new Shape(), window = new Shape();
  const tape = finish('#f3eedd'), glassFinish = finish('#9fc0cb', 'glass', { gloss: .99 });
  for (const edge of [-.478, .478]) frame.box(edge - .022, .057, -.017, edge + .022, .966, .017, trim, 'xXyY');
  frame.box(-.5, 0, -.021, .5, .057, .021, ink, 'xXy');
  frame.box(-.5, .966, -.021, .5, 1, .021, trim, 'xX');
  for (const h of [.38, .55]) frame.box(-.46, h, -.008, .46, h + .022, .008, tape, 'xXyY');
  window.wall([-.5, 0], [.5, 0], 0, 1, glassFinish);
  const light = { box: [-64, 0, -71, 68, 4, 71], amb: [.54, .58, .56] };
  const leaves = doors.length * 6;
  const frames = new InstancedMesh(frame.geometry(), surface(S.finishes, light), leaves);
  const windows = new InstancedMesh(window.geometry(), surface(S.finishes, { ...light, clear: true }), leaves + panes.length);
  windows.material.forceSinglePass = true;
  S.group.add(frames, windows);
  const matrix = new Matrix4(), turn = new Matrix4().makeRotationY(-Math.PI / 2);
  for (const [i, [x, z, width, low, high, along]] of panes.entries()) {
    matrix.makeScale(width, high - low, 1);
    if (along) matrix.premultiply(turn);
    windows.setMatrixAt(leaves + i, matrix.setPosition(x, low, z));
  }
  const pane = new Matrix4();
  function place(door, i, open) {
    const { x, z, half, lane, entry, service } = door;
    const height = !lane ? 2.62 : !entry && service.screening ? 2.42 : .94;
    const width = half / 3;
    const base = lane ? .06 : .025;
    matrix.makeScale(width, height, 1);
    pane.makeScale(.96 * width, .92 * height, 1);
    for (const d of [-1, 1]) for (let j = 0; j < 3; j++) {
      const a = d * width * (j + .5 + (3 - j) * open), b = (j - 1) * .056 + (lane ? 0 : .164);
      const k = i * 6 + (d > 0 ? 3 : 0) + j;
      frames.setMatrixAt(k, matrix.setPosition(x + a, base, z + b));
      windows.setMatrixAt(k, pane.setPosition(x + a, base + .05 * height, z + b));
    }
  }
  doors.forEach((door, i) => place(door, i, 0));
  S.slide = dt => {
    if (foot.active && !foot.away) sensors(entries, foot.pos);
    const people = G.traffic.people;
    if (!people.lent) for (const p of people.p) if (p.how === 'sants' && !p.gone) sensors(entries, p);
    let changed = false;
    for (const [i, door] of doors.entries()) {
      let open = door.lane?.open;
      if (!door.lane) {
        door.hold = Math.max(0, door.hold - dt);
        const previous = door.open ?? (door.hold ? 1 : 0);
        open = Math.min(1, Math.max(0, previous + dt * (door.hold ? 2.5 : -1.35)));
      }
      if (open === door.open) continue;
      place(door, i, open);
      if (!door.lane) slide(G.streets, door, open);
      door.open = open;
      changed = true;
    }
    if (changed) frames.instanceMatrix.needsUpdate = windows.instanceMatrix.needsUpdate = true;
  };
}
