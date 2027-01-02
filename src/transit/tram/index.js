import { moment, skip } from '../clock.js';
import { H } from '../../land.js';
import { roof } from '../../light/rain.js';
import { departures, tramNetwork } from './network.js';
import { stock, moveStock, HALF } from './stock.js';
import { rails, station, platformHeight } from './street.js';

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const clean = name => name.replace(/[<&]/g, '');
const label = r => r.planned ? 'Diagonal · 2031 preview' : r.id;

function trackRange(edge) {
  const points = edge.forward.points.concat(edge.reverse.points);
  const x = points.map(p => p.x), z = points.map(p => p.z);
  const left = Math.min(...x), right = Math.max(...x), top = Math.min(...z), bottom = Math.max(...z);
  return p => Math.hypot(Math.max(0, left - p.x, p.x - right), Math.max(0, top - p.z, p.z - bottom));
}

function closest(s, pos) {
  let best, error = 9;
  for (const p of s.platforms) {
    if (!p.calls.length) continue;
    const dx = pos.x - p.x, dz = pos.z - p.z;
    const offset = (dz * p.dx - dx * p.dz) * p.side, along = dx * p.dx + dz * p.dz;
    const d = Math.hypot(offset - 2, Math.max(Math.abs(along) - 16, 0));
    if (offset > .2 && d < error) { error = d; best = p; }
  }
  return best;
}

export class Trams {
  constructor(below) {
    this.G = below.G; this.foot = below.foot; this.scene = below.street;
    this.views = new Map(); this.elapsed = 1; this.shift = 0; this.traffic = [];
    this.ready = tramNetwork().then(net => {
      this.net = net;
      for (const edge of net.edges.values()) edge.range = trackRange(edge);
      this.G.streets.trams = this; this.foot.more.push(this);
    }).catch(e => console.error('tram network', e));
  }
  get aboard() { return this.foot.car?.tram; }
  get time() { return moment() / 1000 + this.shift; }
  scenery(q, d, build) {
    if (d < 430 && !q.mesh) {
      q.mesh = build(q, this); this.scene.add(q.mesh);
    } else if (d > 570 && q.mesh) {
      q.mesh.removeFromParent();
      q.mesh.traverse(o => { if (o.isMesh && !o.material.map) o.geometry.dispose(); });
      q.mesh = null; q.landing = null; q.furniture = null;
    }
  }
  follow(pos) {
    this.near = null;
    for (const edge of this.net.edges.values()) this.scenery(edge, edge.range(pos), rails);
    for (const s of this.net.stops) {
      const d = distance(s, pos);
      this.scenery(s, d, station);
      if (d < 55) this.near = s;
    }
  }
  height(x, z) { return this.near && platformHeight(this.near, x, z); }
  resolve(p, walker = true) {
    const hit = this.near?.furniture?.resolve(p, .24, 0);
    return !!this.contact(p, .24, walker && this.foot.way) || !!hit;
  }
  contact(p, radius, way) {
    for (const [t, v] of this.views) {
      if (!v.car || Math.abs(t.x - p.x) + Math.abs(t.z - p.z) > 27) continue;
      if (way?.car === v.car) {
        const a = this.foot.inside(v.car, p.x, p.z, this.foot.y);
        if (way.s * a.x > 0 && Math.abs(way.door.z - a.z) < way.door.w / 2) continue;
      }
      for (const s of v.sections) {
        const [, , dx, dz] = s.box, x = p.x - s.x, z = p.z - s.z;
        const side = z * dx - x * dz, along = x * dx + z * dz;
        const across = HALF + radius - Math.abs(side), end = 3.2 + radius - Math.abs(along);
        if (across <= 0 || end <= 0) continue;
        if (end < across && Math.abs(s.offset) > 10 && along * s.offset < 0) {
          const d = Math.sign(along) * end; p.x += dx * d; p.z += dz * d;
        } else {
          const d = side < 0 ? -across : across; p.x -= dz * d; p.z += dx * d;
        }
        return t;
      }
    }
  }
  place(dt) {
    const F = this.foot, ride = this.aboard, pos = F.pos;
    if (ride && this.seconds !== undefined && Math.abs(this.time - this.seconds) > 3) this.shift += this.seconds - this.time;
    this.seconds = this.time;
    if (ride) ride.move(this.seconds);
    const origin = ride || pos;
    if ((this.elapsed += dt) > .3 || !this.focus || distance(this.focus, origin) > 15) {
      this.elapsed = 0; this.focus = { x: origin.x, z: origin.z }; this.follow(origin);
    }
    this.traffic.length = 0;
    for (const t of this.net.cars) {
      if (t !== ride) t.move(this.seconds);
      const d = distance(t, origin);
      let v = this.views.get(t);
      const far = d > (v?.car ? 90 : 68);
      if (v && (d > 380 || far !== v.far)) {
        if (v.car) F.cars.delete(v.car);
        v.root.removeFromParent(); this.views.delete(t); v = null;
      }
      if (d > 380) continue;
      if (!v) {
        v = stock(far); this.scene.add(v.root); this.views.set(t, v);
        if (v.car) { v.car.tram = t; F.cars.add(v.car); }
      }
      moveStock(v, t, t === ride ? F.at.z : 0);
      if (t === ride && t.stop) F.from = t.stop.landing ?? null;
      if (d < 125) for (const s of v.sections) {
        const box = s.box ??= [0, 0, 0, 0, 3.2, HALF];
        box[0] = s.x; box[1] = s.z; box[2] = Math.sin(s.yaw); box[3] = -Math.cos(s.yaw);
        this.traffic.push(box);
      }
    }
    const at = !F.car && (!F.floor || F.floor === this.near?.landing) && this.near ? closest(this.near, pos) : null;
    if (at !== this.at) { this.at = at; this.choice = null; }
    this.roof(ride && this.views.get(ride));
  }
  roof(view) {
    const rain = this.G.sky.rain;
    if (view) {
      this.cover = view.sections.map(s => {
        const e = s.part.rotation.y, c = Math.cos(e), b = Math.sin(e);
        return roof((x, z) => [s.x + c * x + b * z, s.z - b * x + c * z], [-HALF, HALF, -3.29, 3.29], H(s.x, s.z) + 3.05);
      });
      rain.cover(this.cover, true);
    } else if (this.cover) { rain.cover(this.cover, false); this.cover = null; }
  }
  update(dt) { if (this.net) { this.place(dt); this.fresh = true; } }
  frame(dt) { if (this.net && !this.fresh) this.place(dt); this.fresh = false; }
  next() { return this.at && departures(this.choice ? [this.choice] : this.at.calls, this.time)[0]; }
  key(k) {
    if (!this.at || this.foot.car) return false;
    const calls = this.at.calls;
    if (k === 'bell' && calls.length > 1) {
      this.choice = calls[(calls.indexOf(this.next().call) + 1) % calls.length];
      return true;
    }
    if (k !== 'time') return false;
    const next = this.next();
    if (next.wait > 31) skip(next.wait - 21);
    return true;
  }
  hint() {
    const F = this.foot, t = this.aboard;
    if (t) {
      const seat = F.sat ? 'Stand up' : F.seatNear() ? 'Sit down' : '';
      const at = t.open > .6 ? `${clean(t.stop.name)} · Doors open` : `Next: ${clean(t.call.to.name)}`;
      return `${label(t.route)} · ${at}${seat ? ` &nbsp; <kbd class="tap">E</kbd> ${seat}` : ''}`;
    }
    const next = this.next(); if (!next) return '';
    const { call, wait } = next;
    const path = `${label(call.route)} → ${clean(call.destination.name)}`;
    const cycle = this.at.calls.length > 1 ? ' &nbsp; <kbd class="tap">B</kbd> Change line' : '';
    for (const [tram] of this.views) if (tram.call === call && tram.open > .6) return `${path} · Walk in through an open door${cycle}`;
    return `${path} · ${Math.ceil(wait)} s${cycle}${wait > 31 ? ' &nbsp; <kbd class="tap">T</kbd> Skip the wait' : ''}`;
  }
}
