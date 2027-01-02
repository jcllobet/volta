import * as THREE from 'three';
import { H, lies, lyingDepth } from '../../land.js';
import { box, cyl, merge } from '../../shapes.js';
import { Floors } from '../floor.js';
import { board, DECK } from './stock.js';

const STONE = 0xc3bdb0, EDGE = 0xe7d688, INK = 0x254049, MINT = 0x00867c;
const surface = lies(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: THREE.DoubleSide }));
const fixtures = lies(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5 }));
const INNER = 1.35, LONG = 17, RAMP = 4, BASE = .14;

function paving() {
  const pos = [], colors = [], indices = [], c = new THREE.Color();
  function strip(a, b, x, y, w, color, end = y) {
    c.setHex(color);
    const i = pos.length / 3;
    for (const p of [a, b]) for (const u of [x, x + w]) {
      pos.push(p.x - u * p.dz, p === a ? y : end, p.z + u * p.dx);
      colors.push(c.r, c.g, c.b);
    }
    indices.push(i, i + 1, i + 2, i + 2, i + 1, i + 3);
  }
  function mesh() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setIndex(indices); geometry.computeVertexNormals();
    const m = new THREE.Mesh(geometry, surface); m.receiveShadow = true;
    return m;
  }
  return { strip, mesh };
}

function sample(way, m) {
  const a = way.point(m - .6, {}), b = way.point(m + .6, {}), d = Math.hypot(b.x - a.x, b.z - a.z);
  return way.point(m, { dx: (b.x - a.x) / d, dz: (b.z - a.z) / d });
}

export function rails(edge) {
  const { strip, mesh } = paving();
  for (const way of [edge.forward, edge.reverse, ...edge.switches.map(s => s.track)]) {
    const turnout = way !== edge.forward && way !== edge.reverse;
    const start = !turnout && edge.from.terminal ? -23 : 0;
    const length = way.length - start + (!turnout && edge.to.terminal ? 23 : 0);
    const n = Math.ceil(length / 2.4);
    let a = sample(way, start);
    for (let i = 1; i <= n; i++) {
      const b = sample(way, start + length * i / n);
      const verge = edge.from.outside || edge.to.outside;
      if (verge && !turnout) strip(a, b, -5, .012, 10, 0x797e69);
      strip(a, b, -1.32, turnout ? .144 : BASE, 2.64, edge.planned ? 0x85916c : 0x898c82);
      for (const x of [-.7175, .7175]) {
        strip(a, b, x - .097, .152, .194, 0x393e3d);
        strip(a, b, x - .045, .164, .09, 0xb7bbb4);
      }
      a = b;
    }
  }
  return mesh();
}

function point(p, m) { return { ...p, x: p.x + p.dx * m, z: p.z + p.dz * m }; }
function slope(m) { return DECK - Math.max(0, Math.abs(m) - LONG) / RAMP * (DECK - BASE); }

export function platformHeight(s, x, z) {
  for (const p of s.platforms) {
    const dx = x - p.x, dz = z - p.z, u = (dz * p.dx - dx * p.dz) * p.side, m = dx * p.dx + dz * p.dz;
    if (u >= 1.19 && u < INNER + p.width && Math.abs(m) <= LONG + RAMP) return slope(m);
  }
}

/** Beyond the street map, the two platforms and their crossing form a single walkable area. */
class Landing extends Floors {
  constructor(s, trams) {
    super(s); this.stop = s; this.trams = trams; this.outside = true;
    this.flat(-14, -34, 14, 34, 0);
  }
  on(piece, x, z, slack) {
    if (super.on(piece, x, z, slack) === null) return null;
    return H(x, z) + (platformHeight(this.stop, x, z) ?? BASE);
  }
  resolve(p, r, y, skip) {
    return this.trams.resolve(p) || super.resolve(p, r, y, skip);
  }
}

function sign(s, p) {
  const calls = s.island ? s.calls : p.calls;
  const lines = [...new Set(calls.map(c => c.route.planned ? '2031 · Projecte' : c.route.id))];
  return board(`stop/${s.id}/${lines}`, 3.64, .62, (g, w, h) => {
    g.fillStyle = '#12353b'; g.fillRect(0, 0, w, h);
    g.fillStyle = s.planned ? '#e5a247' : '#009987'; g.fillRect(0, 0, 17, h);
    g.fillStyle = 'white'; g.font = 'bold 62px sans-serif'; g.fillText(s.name, 38, 63, w - 62);
    g.fillStyle = s.planned ? '#ffd59b' : '#aaefe3'; g.font = 'bold 39px sans-serif';
    g.fillText(lines.join('   '), 38, h - 17, w - 62);
  });
}

export function station(s, trams) {
  const root = new THREE.Group(), { strip, mesh } = paving();
  if (s.outside) {
    s.landing = new Landing(s, trams);
    const p = { x: s.x, z: s.z, dx: Math.sin(s.yaw), dz: -Math.cos(s.yaw) };
    for (let m = -36; m < 36; m += 2) strip(point(p, m), point(p, m + 2), -15, .108, 30, 0x98958c);
    for (const m of [-29, 29]) for (let u = -13; u <= 13; u++) strip(point(p, m - 1.5), point(p, m + 1.5), u, .175, .48, 0xe1dfd2);
  }
  for (const [i, p] of s.platforms.entries()) {
    const solid = [], side = p.side, center = side * (INNER + p.width / 2);
    for (let m = -LONG - RAMP; m < LONG + RAMP; m++) {
      const a = point(p, m), b = point(p, m + 1), y = slope(m), end = slope(m + 1);
      if (!s.island || !i) {
        strip(a, b, center - p.width / 2, y, p.width, STONE, end);
        for (const x of [center - p.width / 2, center + p.width / 2]) {
          const wall = box(.06, (y + end) / 2, 1.01, 0xaca89e, x, (y + end) / 4, -m - .5);
          solid.push(wall);
        }
      }
      strip(a, b, side * (INNER + .34) - .084, y + .009, .168, EDGE, end + .009);
    }
    if (s.island && i) continue;
    const group = new THREE.Group();
    group.position.set(p.x, 0, p.z); group.rotation.y = -s.yaw;
    const add = (w, h, d, color, x, y, z) => solid.push(box(w, h, d, color, x, y + DECK, z));
    const rear = center + (s.island ? 0 : side * (p.width / 2 - .23));
    const walls = s.furniture ??= new Floors();
    walls.fx = p.x; walls.fz = p.z; walls.c = -p.dz; walls.s = p.dx;
    for (const z of [-3.23, 3.23]) walls.block(rear - side * .36, z - 1.43, rear + side * .13, z + 1.43);
    walls.block(rear - .26, 8.44, rear + .26, 9.28);
    add(p.width - .13, .112, 10, 0xdee5e2, center, 2.91, 0);
    add(p.width, .091, 10.1, MINT, center, 2.813, 0);
    for (const z of [-4.7, -1.7, 1.7, 4.7]) {
      solid.push(cyl(.078, .094, 2.8, INK, 8, rear, DECK + 1.39, z));
      add(p.width - .3, .11, .069, INK, center, 2.738, z);
    }
    for (const z of [-3.23, 3.23]) {
      add(.43, .079, 2.48, INK, rear - .15 * side, .438, z);
      add(.094, .42, 2.49, INK, rear, .211, z);
    }
    add(.52, 1.62, .83, 0x416066, rear, .81, 8.86);
    add(.07, .44, .54, 0x172b32, rear - side * .264, 1.12, 8.86);
    add(.07, .063, .36, 0xffc745, rear - side * .267, .742, 8.86);
    for (const face of [-1, 1]) {
      const b = sign(s, p); b.rotation.y = face * Math.PI / 2;
      b.position.set(center + face * (p.width / 2 - .055), DECK + 2.456, 0); group.add(b);
    }
    const structure = new THREE.Mesh(merge(solid), fixtures);
    structure.castShadow = structure.receiveShadow = true; structure.customDepthMaterial = lyingDepth();
    group.add(structure); root.add(group);
  }
  root.add(mesh()); return root;
}
