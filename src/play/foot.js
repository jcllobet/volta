// On foot. While she walks, bike.pos is where SHE is, so that the map, the crowd, the traffic and the errands follow her; the bike itself (bike.root) stays where it was left.
//   leave('dock' | 'drop')   gets off      mount()   gets on again, if the bike is within reach      active, pos, yaw   she
// Tells the bus: onfoot {on}, parked {dock}, dropped {x, z}
import { clamp, damp, angleTo } from '../data.js'; import { solve } from '../hero/acts.js';
import { emit } from './bus.js'; import { gait } from './moves.js';
export const PACE = { walk: 1.55, jog: 3.4, run: 6.1 }, REACH = 2.4; // metres a second; metres to the bike
const JUMP = 3.1, G = 9.81;

export class Foot {
  constructor({ bike, streets, game, ui, sound }) { Object.assign(this, { bike, s: streets, game, ui, sound }); this.on = false; this.yaw = 0; this.v = 0; this.y = 0; this.vy = 0; this.air = 0; this.phase = 0; this.wind = 1; this.t = 0; this.left = null; this.view = 1; this.hook(); }
  get active() { return this.on; }
  /** the same point as bike.pos: hers on foot, the bike's in the saddle */
  get pos() { return this.bike.pos; }
  /** Walking takes the place of riding inside the bike's own update and camera, so nobody else has to ask which it is. */
  hook() { const B = this.bike, ride = B.update.bind(B), cam = B.camera.bind(B); B.update = (dt, I, bus) => this.on ? this.update(dt, I, bus) : ride(dt, I, bus); B.camera = (c, dt, I) => this.on ? this.camera(c, dt, I) : cam(c, dt, I); }
  leave(how = 'drop') {
    if (this.on) return false; const B = this.bike, side = [-Math.cos(B.yaw), -Math.sin(B.yaw)], at = { x: B.pos.x, z: B.pos.z, yaw: B.yaw, how, dock: how === 'dock' ? this.game?.docked?.d?.name : undefined };
    this.left = at; this.on = true; this.yaw = B.yaw; this.v = this.vy = this.air = 0; this.y = B.y; B.v = B.steer = B.lean = B.pitch = 0; const p = { x: at.x + side[0] * .75, z: at.z + side[1] * .75 }; this.s.resolve(p, .3); B.pos.set(p.x, 0, p.z); B.hands.visible = B.arms.visible = false; B.hero.riding = false; B.hero.lap(false); B.hero.show(true);
    emit('onfoot', { on: true }); if (how === 'dock') emit('parked', { dock: at.dock }); else emit('dropped', { x: at.x, z: at.z }); return true;
  }
  /** Within reach of the bike? */
  near() { const L = this.left; return !!L && !L.gone && Math.hypot(L.x - this.pos.x, L.z - this.pos.z) < REACH; }
  mount() { if (!this.on || !this.near()) return false; const L = this.left, B = this.bike; this.on = false; this.left = null; B.place(L.x, L.z, L.yaw); B.hero.riding = true; B.hands.visible = true; B.setView(B.view); emit('onfoot', { on: false }); return true; }
  update(dt, I) {
    const B = this.bike, p = B.pos, S = this.s; this.t += dt; const run = I.sprint && this.wind > .02 && !this.puffed, ahead = I.go ? 1 : I.brake ? -.55 : 0, want = ahead * (ahead > 0 && run ? PACE.run : PACE.walk);
    this.wind = clamp(this.wind + dt * (run && I.go ? -1 / 14 : 1 / 9), 0, 1); if (this.wind <= .02) this.puffed = true; else if (this.wind > .3) this.puffed = false;
    this.v = damp(this.v, want, want ? 5 : 8, dt); this.turning = damp(this.turning || 0, I.steer, 9, dt); this.yaw += this.turning * (2.9 - .16 * Math.abs(this.v)) * dt; const fx = Math.sin(this.yaw), fz = -Math.cos(this.yaw), ox = p.x, oz = p.z; p.x += fx * this.v * dt; p.z += fz * this.v * dt; S.resolve(p, .28); S.bumpPosts(p, .2);
    const gone = Math.hypot(p.x - ox, p.z - oz); if (Math.abs(this.v) > .3 && gone < Math.abs(this.v) * dt * .3) this.v = damp(this.v, 0, 12, dt); this.phase += gone * Math.sign(this.v);
    const g = S.height(p.x, p.z); if (I.hop && !this.air) { this.vy = JUMP; this.air = .001; } if (this.air) { this.air += dt; this.vy -= G * dt; this.y += this.vy * dt; if (this.y <= g && this.vy < 0) { this.y = g; this.air = 0; } } else this.y = damp(this.y, g, 16, dt);
    B.yaw = this.yaw; B.v = this.v; B.y = this.y; B.kmh = Math.round(Math.abs(this.v) * 3.6); this.pose(dt);
  }
  pose() { const H = this.bike.hero; H.root.position.set(this.pos.x, this.y, this.pos.z); H.root.rotation.set(0, -this.yaw, 0); H.film = null; solve(H.body, gait({ t: this.t, far: this.phase, v: this.v, turn: this.turning, air: this.air, vy: this.vy })); H.far(); }
  camera(cam, dt, I) {
    const B = this.bike, p = this.pos; B.camYaw += angleTo(B.camYaw, this.yaw) * (1 - Math.exp(-dt * 5)); if (!I.looking) { B.look = damp(B.look, I.back ? Math.PI : 0, I.back ? 9 : 1.6, dt); B.camPitch = damp(B.camPitch, 0, 1.4, dt); }
    const a = B.camYaw + B.look, sx = Math.sin(a), sz = -Math.cos(a), eye = this.y + 1.52, up = clamp(B.camPitch, -.9, .8); B.hero.cam = cam; B.hero.show(!!this.view); if (!this.view) cam.position.set(p.x + sx * .1, this.y + 1.64, p.z + sz * .1); else { const far = B.feel.room(p.x, eye, p.z, -sx, -sz, 3.1); this.back = Math.min(far, damp(this.back ?? far, far, 4, dt)); cam.position.set(p.x - sx * this.back - sz * .32, eye + .42 - up * 1.6, p.z - sz * this.back + sx * .32); }
    cam.rotation.set((this.view ? -.13 : -.05) + up * .8, -a, 0, 'YXZ'); cam.fov = damp(cam.fov, 60 + Math.max(0, this.v - 2) * 1.6, 3, dt); cam.updateProjectionMatrix();
  }
}
