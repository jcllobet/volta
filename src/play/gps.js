// Goals, the way there, and the signs on both maps. Other parts of the play need only set, clear, target, add and remove, and the events on the bus:
//   goal {name, kind}   arrived {name, kind}   goalgone {}
import { emit } from './bus.js';
import { Blips } from './blips.js';

export class Gps {
  constructor(o = {}) { Object.assign(this, o); this.blips = new Blips(); this.goal = null; this.way = null; }

  /** Sets the one goal of the moment. r is how near counts as there, in metres. */
  set({ x, z, name = 'Goal', icon = 'goal', kind = 'place', r }) {
    if (!Number.isFinite(x) || !Number.isFinite(z)) throw new Error('goal without a place'); this.goal = { x, z, name, icon, kind, r }; this.blips.add({ id: 'goal', x, z, icon: 'goal', label: name, edge: true }); this.way = null; emit('goal', { name, kind });
  }
  clear() { if (!this.goal) return; this.goal = null; this.way = null; this.blips.remove('goal'); emit('goalgone', {}); }
  get target() { return this.goal; }

  /** A sign on both maps; see Blips.add. With edge it stays on the rim of the mini map when its place is outside. */
  add(b) { return this.blips.add(b); }
  remove(id) { this.blips.remove(id); }

  /** Once a frame: p is where the rider is. */
  update(dt, p) { const G = this.goal; if (G && Math.hypot(G.x - p.x, G.z - p.z) < (G.r ?? 16)) { this.goal = null; this.way = null; this.blips.remove('goal'); emit('arrived', { name: G.name, kind: G.kind }); } }
}
