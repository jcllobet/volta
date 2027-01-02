import { damp } from '../data.js';
import { H } from '../land.js';
import { roof } from '../light/rain.js';
import { KERB_Y } from '../pack.js';
import { Access } from './access.js';
import { stationMap } from './map.js';
import { showGuide } from './guide.js';
import { TAXI_SHELTERS } from './peiro.js';
import { DROP, RUN, SQUARES, WIDTH, X, Z, YAW, inHall, local, world } from './plan.js';

const use = '<kbd class="tap">E</kbd> ';
const inward = side => YAW + (side < 0 ? Math.PI : 0);

function release(S) {
  S.group.removeFromParent();
  S.group.traverse(o => { if (o.isInstancedMesh) o.dispose(); });
  S.sheet.map.dispose(); S.dispose();
}

export class Sants {
  constructor(below) {
    this.b = below; this.G = below.G; this.foot = below.foot;
    this.foot.more.push(this);
    this.access = new Access(this.G.streets, this.G.ui);
    for (const { id, name, side } of SQUARES) {
      const [x, z] = world(0, side * 74);
      this.G.gps?.add({ id: `sants-${id}`, x, z, icon: 'door', label: `Barcelona Sants · ${name}`, data: {
        address: name, text: 'Portes automàtiques · Metro L5 i L3. Bitllets de tren a les taquilles o a les màquines. AVE: control d’equipatges abans de validar.', visit: () => this.visit(side),
      } });
    }
  }
  get upstairs() { return this.foot.active && !this.foot.away && inHall(this.foot.pos); }
  get downstairs() { return !!this.platform && (this.foot.floor === this.platform.floors || this.foot.car?.lift?.S === this.platform); }
  get on() { return this.upstairs || this.downstairs; }
  get place() {
    if (this.upstairs) return { street: 'Barcelona Sants', hood: 'Vestíbul · Metro · AVE · Rodalies', cross: '', two: true };
    const { name, destination, via, pair, description } = this.platform.service, { car } = this.foot;
    const street = car?.lift ? 'Ascensor' : car ? `${name} · ${destination}` : `Barcelona Sants · Vies ${pair}`;
    const hood = car?.lift ? `Vestíbul · Vies ${pair}` : car ? `Via ${via} · Tren estacionat` : description;
    return { street, hood, cross: '', two: true };
  }
  get plan2d() {
    if (this.downstairs) return this.platform.map ??= stationMap(this.platform);
    return this.map ??= stationMap();
  }
  guide(map) { return showGuide(this, map); }
  async visit(side) {
    const { drive, walk, ui } = this.G;
    if (this.foot.away || this.foot.tied() || drive?.races.on) return ui.toast('Barcelona Sants', 'Return to the street first.', '', 2500);
    if (drive?.on) drive.leave(false);
    await walk.set(...world(0, side * 79), inward(side)); walk.glide(0);
  }
  landing(p) {
    if (!inHall(p)) return;
    return this.access.action(p)?.[0];
  }
  action() {
    const f = this.foot;
    if (!this.upstairs || f.act || f.shot || f.air || f.sat) return;
    if (this.failed && this.wanted) return ['Tornar a preparar l’andana', () => { this.failed = false; }];
    return this.access.action(f.pos, f.yaw);
  }
  hint() {
    if (this.downstairs) {
      const f = this.foot;
      if (f.car && f.car === this.platform.consist) {
        if (f.act && !f.sat) return '';
        const seat = f.sat || f.seatNear();
        if (!seat) return '';
        const place = seat.code ? ` · Cotxe ${seat.coach} · Plaça ${seat.code}` : '';
        return use + (f.sat ? 'Aixecar-se' : 'Seure') + place;
      }
      if (f.way?.car?.lift) return 'Entra a l’ascensor';
      if (f.way) return 'Entra al tren per la porta oberta';
      return '';
    }
    const action = this.action();
    if (action) return use + action[0];
    if (this.upstairs && this.access.inside && this.loading) return 'Preparant l’andana…';
    return '';
  }
  key(k) {
    if (k !== 'use') return false;
    const action = this.action();
    if (!action) return false;
    action[1](); return true;
  }
  lookDown(dt, platform) {
    const f = this.foot;
    if (f.view || f.car || f.act || f.shot || this.G.I.looking || this.G.I.back || this.G.walk.locked) return;
    const [x, z] = local(f.pos);
    if (Math.abs(x - platform.service.axis) > WIDTH) return;
    for (const { stair, zone } of platform.mouths) {
      if (f.floor ? f.floor !== platform.floors || f.floor.now !== zone : stair.arrivals) continue;
      const along = (z - stair.z) * stair.dir, forward = -stair.dir * Math.cos(f.yaw - YAW);
      const focus = Math.min(1, (along + 4) / 3, (RUN - along) / 4, (forward - .5) * 3);
      if (focus > 0) f.bike.camPitch = damp(f.bike.camPitch, -Math.atan2(DROP, RUN) * focus, 7, dt);
    }
  }
  /** The row opens onto the centre aisle. Move along it during the rise, before Foot carries the player. */
  leaveSeat(dt) {
    const f = this.foot, { len, t } = f.act;
    const from = Math.max(t, len * (1 - f.car.seatFit.step)), to = Math.min(t + dt, len);
    if (to <= from) return;
    const step = -f.at.x * (to - from) / (len - from);
    const e = f.car.matrix.elements;
    f.pace(e[0] * step, e[2] * step);
    f.keepAt();
  }
  update(dt) {
    const f = this.foot, P = this.platform;
    if (P && this.access.inside?.platforms.includes(P.service)) this.lookDown(dt, P);
    if (P && this.downstairs) {
      if (f.car && f.car === P.consist) {
        const rising = f.act?.name === 'rise';
        if (!f.act) f.at.yaw = f.yaw - f.carYaw(f.car);
        else if ((f.sat || rising) && !f.act.t && !f.shot && f.camera) f.glide();
        if (rising) this.leaveSeat(dt);
      }
      for (const tick of P.ticks) tick(dt);
      return;
    }
    if (!this.upstairs) {
      this.access.inside = this.access.screened = null;
      if (this.wanted) this.select(null);
      return;
    }
    this.access.update(dt, f.pos);
    const [x, z] = local(f.pos);
    const { inside, screened } = this.access;
    const forward = -Math.cos(f.yaw - YAW);
    const near = inside?.platforms.find(({ axis, stairs, lift }) => {
      if (Math.hypot(x - lift[0], z - lift[1]) < 4.3) return true;
      if (Math.abs(x - axis) > WIDTH + .9) return false;
      return stairs.some(stair => {
        const distance = (stair.z - z) * stair.dir;
        return !stair.arrivals && distance >= 0 && distance < 8 && (distance < 1.2 || forward * stair.dir > .5);
      });
    });
    const reader = screened && Math.abs(z - screened.tickets) < 2.35 && screened.platforms.find(q => Math.abs(x - q.axis) < 2);
    const current = inside?.platforms.includes(this.wanted) && this.wanted;
    this.select(near || reader || current || null);
    if (!P || P !== this.platform || !this.access.inside?.platforms.includes(P.service)) return;
    for (const tick of P.ticks) tick(dt);
    if (f.act || f.air || Math.abs(x - P.service.axis) > WIDTH - .23) return;
    for (const m of P.mouths) {
      const distance = (m.stair.z - z) * m.stair.dir;
      if (m.stair.arrivals || distance > .4 || distance < 0) continue;
      f.land(P.floors);
      P.floors.now = m.zone;
      this.b.told(m, true);
      break;
    }
  }
  select(service) {
    if (service !== this.wanted) {
      this.wanted = service;
      this.failed = false;
      if (this.platform) this.drop();
    }
    if (!service || this.loading || this.platform || this.failed) return;
    this.loading = this.prepare(service).catch(error => {
      console.error('Barcelona Sants', error);
      if (this.wanted === service) this.failed = true;
    }).finally(() => { this.loading = null; });
  }
  async prepare(service) {
    const { platform } = await import('./platform.js');
    if (this.wanted !== service) return;
    const P = platform(service);
    try {
      await this.b.ship(P); await this.b.ready(P.group);
      if (this.wanted !== service) return;
      this.b.add(P.group);
      this.b.lifts.add(P);
      this.b.mouths.push(...P.mouths);
      if (P.consist) this.foot.cars.add(P.consist);
      P.live = true;
      this.platform = P;
    } finally {
      if (this.platform !== P) this.dispose(P);
    }
  }
  dispose(P) {
    P.live = false;
    if (this.b.doors.shown?.S === P) this.b.doors.open(null);
    this.b.mouths = this.b.mouths.filter(m => m.S !== P);
    this.b.lifts.drop(P);
    release(P);
    const lastDraw = this.G.renderer.renderLists.get(this.b.scene, 0);
    lastDraw.init();
    lastDraw.finish();
  }
  drop() {
    const P = this.platform;
    if (P.consist) this.foot.cars.delete(P.consist);
    if (this.foot.from === P.floors) this.foot.from = null;
    this.dispose(P); this.platform = null;
  }
  async furnish() {
    const { hall } = await import('./hall.js');
    const S = hall(H(X, Z) + KERB_Y, this.b);
    try {
      await this.b.ship(S);
      await this.G.firsts.ready(S.group, this.b.street);
      this.b.street.add(S.group);
      this.hall = S;
    } catch (error) {
      release(S);
      throw error;
    }
  }
  frame(dt) {
    const p = this.G.camera.position, near = Math.abs(p.x - X) < 245 && Math.abs(p.z - Z) < 245;
    const underRoof = near && p.y < 18 && Math.hypot(p.x - X, p.z - Z) < 146;
    if (underRoof && !this.cover) {
      const mark = this.G.world.marks.find(m => m.id === 'estacio_sants');
      const base = H(mark.x, mark.z) + mark.y;
      const canopies = TAXI_SHELTERS.map(({ x, z, length, width, top, point }) => [
        [...world(x, z), base + top], world(...point(length / 2, 0)), world(...point(0, width / 2)),
      ]);
      this.cover = [roof(world, [-67, 67.5, -74.8, 74.8], base + 6.4), ...canopies];
    }
    if (this.cover) this.G.sky.rain.cover(this.cover, underRoof, 1);
    if (near && !this.furnishing) this.furnishing = this.furnish().catch(error => {
      console.error('Sants concourse', error);
      this.hallFailed = true;
    });
    if (!near && this.hallFailed) { this.furnishing = null; this.hallFailed = false; }
    if (this.hall) {
      this.hall.group.visible = near;
      if (near && this.b.mode !== 'below') {
        this.hall.showLifts(this.platform?.service ?? null);
        this.hall.slide(dt);
        this.hall.clock();
        if (this.foot.active && Math.hypot(p.x - X, p.z - Z) < 154) this.hall.travellers(dt);
      }
    }
    if (this.platform) this.platform.group.visible = this.downstairs;
  }
}
