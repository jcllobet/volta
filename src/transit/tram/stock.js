import * as THREE from 'three';
import { box, cyl, merge, rbox, rod } from '../../shapes.js';
import { lies, lyingDepth } from '../../land.js';
import { Floors } from '../floor.js';

export const DECK = .49, HALF = 1.325;
const SCALE = HALF / 1.24;
const ENTRY = [-12, -8, -4.8, 4.8, 8, 12], ROWS = [-10.87, -10.26, -6.4, -2.63, -2.02, -1.41, -.8, -.19, .42, 1.03, 1.64, 2.25, 6.4, 10.26, 10.87];
const WHITE = 0xe7ede9, TEAL = 0x00867c, DARK = 0x18272e, STEEL = 0x9ea9ae, SEAT = 0x31758b, YELLOW = 0xffc448;
const paint = lies(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .48 }));
const glass = lies(new THREE.MeshStandardMaterial({ color: 0x425e64, opacity: .31, transparent: true, depthWrite: false, roughness: .23 }));
const lights = lies(new THREE.MeshBasicMaterial({ vertexColors: true }));

function interior() {
  const floor = new Floors(), seats = [];
  floor.flat(-HALF, -13.6, HALF, 13.6, 0, { top: 2.39, sound: 'metal' });
  for (const side of [-1, 1]) {
    floor.wall([-HALF, side * 13.6], [HALF, side * 13.6]);
    let end = -13.6;
    for (const z of ENTRY) {
      floor.wall([side * HALF, end], [side * HALF, z - .73]); end = z + .73;
    }
    floor.wall([side * HALF, end], [side * HALF, 13.6]);
    for (const z of ROWS) {
      seats.push({ x: side * .9, z, y: .45, yaw: -side * Math.PI / 2 });
      floor.block(side * 1.126, z - .27, side * 1.25, z + .27, 0, 1.08);
    }
  }
  return { floor, seats, seatFit: { hipY: .17, hipZ: .04, bagTilt: .36, step: .5 } };
}

function group(solid, windows = [], lit = []) {
  const root = new THREE.Group();
  for (const [parts, material] of [[solid, paint], [windows, glass], [lit, lights]]) {
    if (!parts.length) continue;
    const mesh = new THREE.Mesh(merge(parts), material);
    mesh.receiveShadow = true; mesh.castShadow = material === paint;
    if (mesh.castShadow) mesh.customDepthMaterial = lyingDepth();
    root.add(mesh);
  }
  return root;
}

function section(index, far) {
  const cab = Math.abs(index) === 2, end = Math.sign(index), mid = index * 6.4;
  const solid = [], windows = [], lit = [];
  const panel = (w, h, l, color, x, y, z, ...rot) => solid.push(box(w, h, l, color, x, y, z, ...rot));
  const lo = cab && end < 0 ? -1.95 : -3.09, hi = cab && end > 0 ? 1.95 : 3.09, z0 = (lo + hi) / 2;
  panel(2.42, .21, 6.22, 0x525b5e, 0, -.105, 0);
  panel(2.45, .2, hi - lo, WHITE, 0, 2.48, z0);
  panel(2.26, .29, 4.45, 0xa2adb2, 0, 2.68, 0);
  if (!far) {
    for (const x of [-.7, .7]) lit.push(box(.075, .04, hi - lo, 0xffefd0, x, 2.36, z0));
    for (let i = -4; i <= 4; i++) panel(1.7, .032, .086, 0x758087, 0, 2.834, .27 * i);
  }
  if (index < 2) {
    for (const side of [-1, 1]) panel(.12, 2.46, 1.24, 0x373d40, side * 1.064, 1.16, 3.2);
    panel(2.18, .1, 1.24, DARK, 0, 2.4, 3.2);
    panel(2.2, .08, 1.24, 0x55595a, 0, -.04, 3.2);
    if (!far) for (const side of [-1, 1]) for (const z of [3.09, 3.19, 3.29]) panel(.1, 2.45, .043, 0x65696a, side * 1.157, 1.16, z);
  }
  for (const side of [-1, 1]) {
    const face = (a, b) => {
      const n = Math.max(1, Math.ceil((b - a) / 1.84)), w = b - a, x = side * 1.187, z = (b + a) / 2;
      panel(.09, .76, w, WHITE, x, .19, z);
      panel(.1, .12, w, TEAL, x, .52, z);
      panel(.105, .47, w, DARK, x, 2.135, z);
      panel(.1, .18, w, TEAL, x, 2.462, z);
      if (far) panel(.08, 1.36, w, 0x28444c, x, 1.24, z);
      else {
        windows.push(box(.024, 1.32, w, WHITE, x, 1.24, z));
        for (let i = 0; i <= n; i++) panel(.095, 1.36, .061, DARK, x, 1.24, a + i * w / n);
      }
    };
    let at = lo;
    for (const entry of ENTRY) {
      const z = entry - mid;
      if (z < lo || z > hi) continue;
      face(at, z - .73); at = z + .73;
      panel(.12, .48, 1.46, TEAL, 1.17 * side, 2.32, z);
      if (far) panel(.12, 2.13, 1.46, DARK, 1.17 * side, 1, z);
      else for (const edge of [-1, 1]) {
        panel(.13, 2.28, .065, TEAL, side * 1.17, 1.04, z + edge * .75);
        panel(.06, 2.34, .06, YELLOW, side * .96, 1.17, z + edge * .81);
        panel(.115, .29, .156, TEAL, side * .88, 1.05, z + edge * .81);
        panel(.016, .115, .125, 0x222627, side * .813, 1.085, z + edge * .81);
      }
    }
    face(at, hi);
    if (!far) {
      panel(.047, .047, hi - lo, YELLOW, side * .62, 2.07, z0);
      for (const row of ROWS) if (Math.abs(row - mid) < 3.2) {
        const z = row - mid;
        panel(.5, .105, .514, Math.abs(row) > 10 ? 0x965057 : SEAT, side * .88, .398, z);
        panel(.081, .626, .511, 0x2a6478, side * 1.09, .717, z);
        panel(.084, .073, .513, STEEL, side * 1.09, 1.024, z);
        panel(.14, .35, .29, STEEL, side * .962, .175, z);
      }
    }
    if (index % 2 === 0) for (const z of [-.95, .95]) solid.push(cyl(.295, .295, .16, DARK, 12, side * .736, -.04, z, 0, 0, Math.PI / 2));
  }
  if (cab) {
    panel(2.34, 2.38, .08, DARK, 0, 1.18, end * .85);
    panel(2.35, 1.95, .95, DARK, 0, 1.28, end * 2.3);
    panel(2.32, .78, 1.06, WHITE, 0, .185, end * 2.54);
    if (far) {
      panel(2.22, .52, .45, TEAL, 0, .04, end * 2.932);
      panel(2.28, 1.83, .14, 0x1d343b, 0, 1.385, end * 2.854, -end * .234);
    } else {
      solid.push(rbox(2.27, .53, .47, .19, TEAL, 0, .04, end * 2.932));
      solid.push(rbox(2.32, 1.91, .21, .19, DARK, 0, 1.39, end * 2.823, -end * .234));
      solid.push(rbox(2.15, 1.65, .063, .14, 0x284148, 0, 1.39, end * 2.903, -end * .234));
      for (const side of [-1, 1]) {
        solid.push(rbox(.57, .212, .088, .09, DARK, .78 * side, .419, 3.069 * end));
        panel(.34, .051, .112, 0xf1ad44, .78 * side, .238, end * 3.102);
        solid.push(rod([1.13 * side, 1.91, 2.59 * end], [1.34 * side, 1.85, 2.46 * end], .026, DARK));
        panel(.092, .27, .16, DARK, side * 1.34, 1.78, end * 2.44);
      }
    }
    panel(2.26, .46, .88, TEAL, 0, 2.315, end * 2.266);
    panel(2.12, .3, .11, DARK, 0, -.129, end * 3.099);
    for (const side of [-1, 1]) {
      panel(.087, 1.87, .195, TEAL, side * 1.132, 1.368, end * 2.875, -end * .234);
      panel(.098, 1.86, .96, TEAL, side * 1.176, 1.397, end * 2.27);
      panel(.112, 1.13, .666, DARK, side * 1.178, 1.46, end * 2.28);
      lit.push(box(.427, .107, .042, 0xfff7ce, side * .784, .419, end * 3.12));
    }
    if (!far) for (const x of [-.65, .25]) solid.push(rod([x, .599, end * 3.16], [x + .44, 1.25, end * 3.02], .021, DARK));
  }
  return group(solid, windows, lit);
}

function vehicle(far) {
  const root = new THREE.Group();
  for (let i = -2; i <= 2; i++) {
    const part = section(i, far); part.scale.x = SCALE; root.add(part);
    if (far) continue;
    for (const z of ENTRY) if (Math.abs(z - i * 6.4) < 3.2) for (const side of [-1, 1]) for (const edge of [-1, 1]) {
      const leaf = group([
        box(.05, .675, .715, TEAL, 0, .343, 0), box(.05, .22, .715, TEAL, 0, 1.99, 0),
        ...[-1, 1].map(s => box(.049, 1.24, .061, DARK, 0, 1.28, s * .33)),
        box(.056, .054, .7, 0xf3db76, 0, .057, 0),
      ], [box(.031, 1.21, .614, DARK, 0, 1.28, 0)]);
      leaf.userData = { z: z - i * 6.4, side, edge }; part.add(leaf);
    }
  }
  return root;
}

const templates = [], boards = new Map();
export function board(key, w, h, draw) {
  if (!boards.has(key)) {
    const c = document.createElement('canvas'); c.width = 768; c.height = Math.round(768 * h / w);
    const ctx = c.getContext('2d'); draw(ctx, c.width, c.height);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
    boards.set(key, new THREE.Mesh(new THREE.PlaneGeometry(w, h), lies(new THREE.MeshBasicMaterial({ map }))));
  }
  return boards.get(key).clone();
}

function destination(call) {
  const line = call.route, to = call.destination.name.split(' |')[0];
  return board(line.id + to, 2.04, .331, (g, w, h) => {
    g.fillStyle = '#0a181a'; g.fillRect(0, 0, w, h);
    g.font = 'bold 81px sans-serif'; g.fillStyle = '#ffd276'; g.textBaseline = 'middle';
    g.fillText(`${line.planned ? '2031 · Projecte' : line.id}  ${to}`, 24, h / 2, w - 48);
  });
}

export function stock(far) {
  const root = (templates[+far] ??= vehicle(far)).clone();
  const doors = [];
  for (const z of ENTRY) for (const side of [-1, 1]) doors.push({ x: HALF * side, z, side, w: 1.29, open: 0 });
  const car = far ? null : { ...interior(), matrix: new THREE.Matrix4(), doors, flat: true, liveHints: true };
  return { root, car, far, sections: root.children.map((part, i) => ({ part, offset: (i - 2) * 6.4, leaves: part.children.filter(o => o.userData.edge) })) };
}

export function moveStock(view, tram, riderZ) {
  const q = tram.call, { car, sections } = view;
  for (const s of sections) {
    const { part, offset: z } = s;
    tram.pose(z, s); part.position.set(s.x, DECK, s.z);
    part.rotation.y = -s.yaw;
    for (const leaf of s.leaves) {
      const d = leaf.userData, t = q.side === d.side ? tram.open : 0;
      leaf.position.set(d.side * (1.22 + Math.min(.09, t * .36)), 0, d.z + d.edge * (.366 + .708 * t));
    }
    if (!z && !view.far && q.destination !== view.to) {
      for (const b of s.signs ?? []) b.removeFromParent();
      s.signs = [-1, 1].map(side => {
        const b = destination(q); part.add(b);
        b.position.set(side * 1.244, 2.135, 0); b.rotation.y = side * Math.PI / 2;
        return b;
      });
    }
    if (Math.abs(z) > 10 && q.destination !== view.to) {
      s.board?.removeFromParent(); s.board = destination(q); part.add(s.board);
      const end = Math.sign(z); s.board.position.set(0, 2.012, end * 2.816);
      s.board.rotation.set(-end * .234, end > 0 ? 0 : Math.PI, 0);
    }
  }
  view.to = q.destination;
  if (!car) return;
  const p = tram.pose(riderZ, view);
  car.matrix.makeRotationY(-p.yaw).setPosition(p.x + Math.sin(p.yaw) * riderZ, DECK, p.z - Math.cos(p.yaw) * riderZ);
  for (const d of car.doors) d.open = d.side === q.side ? tram.open : 0;
}
