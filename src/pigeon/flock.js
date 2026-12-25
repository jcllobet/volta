// The street's own pigeons, up to eight of them, who come along when you fly through their midst, and do as you do.
import { hash, damp, angleTo } from '../data.js'; import { Fleet } from '../world.js';
export const MOST = 8, SLOT = i => { const k = (i >> 1) + 1, s = i & 1 ? 1 : -1; return [s * (.75 * k + .2), .12 * (hash(i, 5) - .5) * k, .8 * k + .25 * hash(i, 6)]; };
export class Flock {
  /** o: { scene, life, floor(x, z, y) } */
  constructor(o) { Object.assign(this, o); this.list = []; this.t = 0; this.wait = 0; this.sat = 0; }
  async load() { this.fleet = await new Fleet(this.scene, 'pigeon', this.list, { live: true, near: 60, far: 60, maxNear: MOST, maxFar: 0 }).load(); return this; }
  update(dt, bird) {
    this.t += dt; this.wait -= dt; const B = bird.pos, fx = Math.sin(bird.yaw), fz = -Math.cos(bird.yaw); this.sat = bird.mode === 'air' ? 0 : this.sat + dt;
    if (bird.mode === 'air' && this.wait < 0 && this.list.length < MOST && this.fleet) { for (const q of this.life.birds) { if (Math.abs(q.x - B.x) > 7 || Math.abs(q.z - B.z) > 7 || Math.abs(q.y - B.y) > 6 || q.lent > this.t) continue; q.lent = this.t + 60; this.wait = .35; this.list.push({ x: q.x, y: q.y + .2, z: q.z, yaw: q.yaw, pitch: 0, roll: 0, phase: hash(this.list.length, 2) * 8, state: { fly: 1 }, vx: 0, vy: 2, vz: 0, born: this.t }); return 'join'; } }
    for (let i = 0; i < this.list.length; i++) { const q = this.list[i], [a, b, c] = SLOT(i), w = Math.sin(this.t * 1.7 + i * 2.1) * .25, tx = B.x - fz * (a + w) - fx * c, tz = B.z + fx * (a + w) - fz * c, ty = B.y + b + Math.sin(this.t * 1.3 + i) * .15, k = 3.2; q.vx = damp(q.vx, bird.vel.x + (tx - q.x) * k, 5, dt); q.vy = damp(q.vy, bird.vel.y + (ty - q.y) * k, 5, dt); q.vz = damp(q.vz, bird.vel.z + (tz - q.z) * k, 5, dt); const v = Math.hypot(q.vx, q.vz), top = 30; if (v > top) { q.vx *= top / v; q.vz *= top / v; } q.x += q.vx * dt; q.z += q.vz * dt; const g = this.floor(q.x, q.z, q.y + 1.5); q.y += q.vy * dt; if (q.y < g) { q.y = g; q.vy = 0; } const up = q.y > g + .06 || v > 1.2; q.state.fly = damp(q.state.fly, up ? 1 : 0, 8, dt); if (v > .4) q.yaw += angleTo(q.yaw, Math.atan2(q.vx, -q.vz)) * Math.min(1, dt * 7); q.roll = damp(q.roll, bird.mode === 'air' ? bird.roll || 0 : 0, 4, dt); q.far = Math.hypot(tx - q.x, tz - q.z) > 60 ? (q.far || 0) + dt : 0; }
    const n = this.list.length; if (this.sat > 14 || bird.mode === 'hit') this.list.length = 0; else for (let i = n - 1; i >= 0; i--) if (this.list[i].far > 3 || this.t - this.list[i].born > 150) this.list.splice(i, 1); return this.list.length < n ? 'leave' : null;
  }
  draw(t, x, z) { if (this.fleet) { this.fleet.place(x, z); this.fleet.draw(t); } }
  clear() { this.list.length = 0; }
}
