// What the street offers a trick: kerbs, benches, and the few loading ramps, stone ledges and flights of steps that src/play/spots.js sets down.
// The city itself is flat (0 road, .12 pavement); only these things are higher, and only the rider's bike knows about them.
import * as THREE from 'three';
import { hash } from '../data.js'; import { isReady } from '../outline.js'; import { SETS } from './spots.js';
const BENCH = .46, SEE = 260;
/** Height profiles along the length: [metres from the middle, height] from the way in to the way out. */
export const KINDS = {
  ramp: { L: 2.6, W: 1.5, P: [[-1.3, .01], [1.1, .62], [1.3, .62]], mat: 'steel' },
  ledge: { L: 3.8, W: .5, P: [[-1.9, .44], [1.9, .44]], mat: 'stone', rail: 1 },
  steps: { L: 5.4, W: 3.4, P: [[-2.7, .01], [-.5, .66], [1.6, .66], [1.6, .5], [1.95, .5], [1.95, .33], [2.3, .33], [2.3, .16], [2.7, .16]], mat: 'stone' },
};
const profile = (P, s) => { if (s < P[0][0] || s > P.at(-1)[0]) return null; for (let i = 1; i < P.length; i++) if (s <= P[i][0]) { const [a, h] = P[i - 1], [b, k] = P[i]; return b - a < 1e-4 ? k : h + (k - h) * (s - a) / (b - a); } return null; };
export class Course {
  constructor(o) { Object.assign(this, o); this.near = []; this.benches = []; this.at = 9; this.last = null; }
  /** Sets down everything of SETS that has room where it should stand. */
  build() {
    const S = this.streets, M = { steel: new THREE.MeshStandardMaterial({ color: 0x8b8f92, roughness: .42, metalness: .75, map: chequer(), bumpMap: chequer(), bumpScale: 1.2 }), stone: new THREE.MeshStandardMaterial({ map: granite(), roughness: .84 }), edge: new THREE.MeshStandardMaterial({ color: 0x55585b, roughness: .35, metalness: .8 }) };
    this.group = new THREE.Group(); this.group.name = 'play-course'; this.scene.add(this.group); const geo = {}; for (const k in KINDS) geo[k] = solid(KINDS[k]);
    this.all = SETS.map(q => {
      const K = KINDS[q.kind], b = { ...q, K, fx: Math.sin(q.yaw), fz: -Math.cos(q.yaw), base: .12 }; b.r = Math.hypot(K.L, K.W) / 2;
      const m = b.mesh = new THREE.Group(), body = new THREE.Mesh(geo[q.kind], M[K.mat]); body.castShadow = body.receiveShadow = true; m.add(body);
      if (K.rail) for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(.035, .035, K.L).translate(s * (K.W / 2 - .012), K.P[0][1] - .012, 0), M.edge); e.receiveShadow = true; m.add(e); }
      m.position.set(q.x, b.base, q.z); m.rotation.y = -q.yaw; m.visible = false; this.group.add(m); return b;
    });
    const h0 = S.height.bind(S); S.height = (x, z) => { const h = this.near.length ? this.over(x, z) : null; return h ?? h0(x, z); };
  }
  /** Height of what was set down at x, z, or null. */
  over(x, z) { for (const b of this.near) { const dx = x - b.x, dz = z - b.z; if (Math.abs(dx) > b.r || Math.abs(dz) > b.r) continue; if (Math.abs(dx * -b.fz + dz * b.fx) > b.K.W / 2) continue; const h = profile(b.K.P, dx * b.fx + dz * b.fz); if (h !== null) { this.last = b; return b.base + h; } } return null; }
  update(dt, x, z) {
    this.at += dt; if (this.at < .4) return; this.at = 0; this.near.length = 0; for (const b of this.all) { const d = Math.hypot(b.x - x, b.z - z); b.mesh.visible = d < SEE; if (d > SEE) b.set = false; else if (!b.set && isReady(b.x, b.z)) { b.set = true; b.base = this.streets.surface(b.x, b.z) === 0 ? 0 : .12; b.mesh.position.y = b.base; } if (d < 30) this.near.push(b); }
    this.benches.length = 0; for (const o of this.props.L?.park_bench || []) if (Math.abs(o.x - x) < 22 && Math.abs(o.z - z) < 22) this.benches.push(o); // asked again each time: cells come and go
    this.stairs = (this.props.L?.tube_entrance || []).filter(o => Math.abs(o.x - x) < 30 && Math.abs(o.z - z) < 30);
  }
  /** Something to slide along near this place, for a bike that goes this way: { kind, h, dx, dz, x, z, left (metres to its end) } or null */
  rail(x, y, z, fx, fz) {
    let best = null, bd = 1.15; const line = (cx, cz, dx, dz, half, h, kind) => { let c = dx * fx + dz * fz; if (c < 0) { dx = -dx; dz = -dz; c = -c; } if (c < .55 || y < h - .3 || y > h + .75) return; const rx = x - cx, rz = z - cz, s = rx * dx + rz * dz, d = Math.abs(rx * -dz + rz * dx); if (Math.abs(s) > half + .35 || d > bd) return; bd = d; const k = Math.max(-half, Math.min(half, s)); best = { kind, h, dx, dz, x: cx + dx * k, z: cz + dz * k, left: half - k }; };
    for (const b of this.near) { const top = b.base + Math.max(...b.K.P.map(p => p[1])); if (b.K.rail) line(b.x, b.z, b.fx, b.fz, b.K.L / 2, top, 'Ledge'); }
    for (const o of this.benches) line(o.x, o.z, Math.cos(o.yaw), Math.sin(o.yaw), .9, .12 + BENCH, 'Bench');
    if (!best && y < .7) { const k = this.kerb(x, z, fx, fz, 1.1); if (k) best = { kind: 'Kerb', h: .06, dx: k.dx, dz: k.dz, x: x - k.dz * k.off, z: z + k.dx * k.off, left: 1e9 }; }
    return best;
  }
  /** The edge between road and pavement beside x, z: its direction (that of the street) and how far to the right it lies. The ground map has cells of half a metre, so several looks ahead are averaged. */
  kerb(x, z, fx, fz, reach = .8) {
    for (const o of this.stairs || []) if (Math.hypot(o.x - x - fx * 1.5, o.z - z - fz * 1.5) < 4) return null; // the way down to the metro stands on the kerb
    const S = this.streets, q = S.nearest(x, z, 22, 7); if (!q) return null; let dx = q.dx, dz = q.dz, c = dx * fx + dz * fz; if (c < 0) { dx = -dx; dz = -dz; c = -c; } if (c < .6) return null;
    let sum = 0, n = 0; for (let a = 0; a <= 3; a += .6) { const px = x + dx * a, pz = z + dz * a; let hit = null; for (let o = 0; o <= reach && hit === null; o += .2) for (const s of o ? [o, -o] : [0]) { const u = S.surface(px - dz * (s - .1), pz + dx * (s - .1)), v = S.surface(px - dz * (s + .1), pz + dx * (s + .1)); if (u >= 0 && v >= 0 && (u === 0) !== (v === 0)) { hit = s; break; } } if (hit !== null) { sum += hit; n++; } else if (a < .7) return null; }
    return n >= 4 ? { dx, dz, off: sum / n } : null;
  }
}
/** The solid under a height profile. */
function solid(K) {
  const s = new THREE.Shape(); s.moveTo(K.P[0][0], 0); for (const [a, h] of K.P) s.lineTo(a, h); s.lineTo(K.P.at(-1)[0], 0); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: K.W, bevelEnabled: false }).translate(0, 0, -K.W / 2).rotateY(Math.PI / 2); // length along -z, the way a compass bearing of 0 points
}
/** The raised pattern of steel tread plate. */
function chequer() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, 128, 128); g.lineCap = 'round'; g.lineWidth = 7; g.strokeStyle = '#e8e8e8';
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 32 + 16, y = j * 32 + 16, s = (i + j) & 1 ? 1 : -1; g.beginPath(); g.moveTo(x - 9, y - 9 * s); g.lineTo(x + 9, y + 9 * s); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** Sawn granite, a square metre: grains of three greys, and the joint between two slabs. */
function granite() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#a7a298'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 9000; i++) { const h = hash(i, 5), k = hash(i, 9); g.fillStyle = h < .3 ? 'rgba(60,58,55,.35)' : h < .7 ? 'rgba(214,208,196,.4)' : 'rgba(140,128,112,.4)'; g.fillRect(hash(i, 1) * 256, hash(i, 2) * 256, 1 + k * 2, 1 + k * 2); } g.fillStyle = 'rgba(50,47,43,.75)'; g.fillRect(0, 0, 256, 2); g.fillRect(0, 0, 2, 256);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t;
}
