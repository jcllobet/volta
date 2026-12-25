// The way down. Far off an entrance is the model of src/models/metro_entrada.js with its painted well. When the station below it stands, the card is taken away, the pavement is cut open with a stencil, and the real steps show through the hole: the same mesh that is walked on, and that is seen from below a moment later.
import * as THREE from 'three'; import { H } from '../land.js'; import { doors, stand } from './doors.js'; import { WELL } from './kit/halls.js'; import { GONE } from '../models/metro_entrada.js';
const NEAR = 75, FAR = 240, HOLE = 45; // metres: a station is built, is let go, shows its steps

export class Entrances {
  constructor(below) {
    this.b = below; this.t = 9; this.held = new Set(); this.group = new THREE.Group(); this.group.matrixAutoUpdate = false; below.street.add(this.group); const all = new THREE.BufferGeometry(); all.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    const flat = new THREE.PlaneGeometry(WELL.half * 2, WELL.open).rotateX(-Math.PI / 2), mark = (o, vs, fs) => { const m = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, colorWrite: false, stencilWrite: true, ...o }); m.landKind = 3; return m; };
    this.lid = new THREE.Mesh(flat, mark({ depthWrite: false, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -40 }, 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', 'void main() { gl_FragColor = vec4(0.); }')); this.lid.renderOrder = 50;
    this.pit = new THREE.Mesh(all, mark({ depthFunc: THREE.AlwaysDepth, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc }, 'void main() { gl_Position = vec4(position.xy, 0., 1.); }', 'void main() { gl_FragDepth = 1.; gl_FragColor = vec4(0.); }')); this.pit.renderOrder = 51; this.pit.frustumCulled = false; for (const m of [this.lid, this.pit]) { m.visible = false; below.street.add(m); }
    this.shown = null;
  }
  /** Before she moves: stations come and go, and she passes from the pavement to the steps and back. */
  update(dt) {
    const { b } = this, F = b.foot, p = F.pos; if ((this.t += dt) > .4) { this.t = 0; const near = new Map(); if (F.on) for (const d of doors()) { const r = Math.hypot(d.x - p.x, d.z - p.z); if (r < FAR && r < (near.get(d.station) ?? 1e9)) near.set(d.station, r); } for (const [id, r] of [...near].sort((a, b) => a[1] - b[1]).slice(0, 2)) if (r < NEAR && !F.car && !b.stations.has(id)) { this.held.add(id); b.need(id).catch(() => {}); } for (const id of this.held) if (!near.has(id) && ![...b.here].some(S => S.id === id && (S.floors === F.floor || S.floors === F.from || F.car?.lift?.S === S))) { this.held.delete(id); b.drop(id); } }
    if (!F.on || F.car) return; for (const m of b.mouths) { const dx = p.x - m.x, dz = p.z - m.z; if (Math.abs(dx) + Math.abs(dz) > 12) continue; const s = dx * Math.sin(m.yaw) - dz * Math.cos(m.yaw) + (m.open || WELL.open) / 2, t = dx * Math.cos(m.yaw) + dz * Math.sin(m.yaw); if (!F.floor) { if (s > -.3 && s < 1 && Math.abs(t) < (m.half || WELL.half) - .05 && !F.act) { F.land(m.S.floors); m.S.floors.now = m.zone; b.told(m, true); } } else if (F.floor === m.S.floors && m.S.floors.now === m.zone && s < -.42 && F.y > m.top - 1.2 /* a corridor may pass below the head of its own steps */) { F.land(null); b.told(m, false); } }
  }
  /** Shows the hole of one mouth in the street, or none. */
  open(m) {
    if (m && m.S.live === false) m = null; if (this.shown !== m) { if (this.shown) this.close(); this.shown = m; if (m) { const q = stand(m.door); GONE.value.set(q.x, q.z, 1.5, 1); this.lid.position.set(m.x, m.top + .02, m.z); this.lid.rotation.y = -m.yaw; this.lid.scale.set((m.half || WELL.half) / WELL.half, 1, (m.open || WELL.open) / WELL.open); this.group.matrix.copy(m.S.group.matrixWorld); this.group.matrixWorldNeedsUpdate = true; m.meshes = []; const Z = m.S.floors.round(m.zone, 1); for (const z of Z) for (const o of m.S.zones.get(z) || []) if (z === m.zone || /^h/.test(z)) { m.meshes.push([o, o.parent, o.material, o.renderOrder]); this.group.add(o); o.visible = true; o.renderOrder = 52; for (const q of [o.material]) { q.stencilWrite = true; q.stencilRef = 1; q.stencilFunc = THREE.EqualStencilFunc; } } } else GONE.value.w = 0; }
    this.lid.visible = this.pit.visible = !!m; this.b.hero.renderOrder = m && Math.hypot(m.x - this.b.foot.pos.x, m.z - this.b.foot.pos.z) < 12 ? 53 : 0;
  }
  close() { const m = this.shown; if (!m) return; for (const [o, parent, q, n] of m.meshes) { parent.add(o); o.renderOrder = n; q.stencilWrite = false; q.stencilFunc = THREE.AlwaysStencilFunc; } m.meshes = null; this.shown = null; }
  /** The mouth whose hole should be open for this eye. */
  pick(x, z) { let b = null, bd = HOLE; for (const m of this.b.mouths) { const d = Math.hypot(m.x - x, m.z - z); if (d < bd) { bd = d; b = m; } } return b; }
}
/** May the opening of a mouth be in the picture? eye: its true height. */
export function seen(m, camera, eye) { const q = camera.matrixWorld.elements, f = [-q[8], -q[9], -q[10]]; let hit = false; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) { const x = m.x + Math.cos(m.yaw) * u * (m.half || WELL.half) + Math.sin(m.yaw) * v * (m.open || WELL.open) / 2 - camera.position.x, z = m.z + Math.sin(m.yaw) * u * (m.half || WELL.half) - Math.cos(m.yaw) * v * (m.open || WELL.open) / 2 - camera.position.z, y = m.top - eye, l = Math.hypot(x, y, z) || 1; if (l < 1.2 || (x * f[0] + y * f[1] + z * f[2]) / l > .5) hit = true; } return hit; }
export { H };
