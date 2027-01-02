import { T } from './timetable.js';

export class MetroPlan {
  constructor(floor, station, tunnels, y) {
    this.floor = floor;
    this.zone = floor.now;
    this.levels = station?.platformLevels;
    const level = this.level = this.levels?.at(this.zone, y);
    this.names = [];
    this.pins = [];
    const sants = station?.id === 'sants-estacio';
    const nearby = this.zone && floor.round(this.zone);
    if (sants && level === 3) {
      nearby.clear();
      for (const [zone, n] of this.levels.zones) {
        if (n !== level) continue;
        for (const z of floor.round(zone, 1)) nearby.add(z);
      }
    }
    this.pieces = floor.pieces.filter(q => !nearby || nearby.has(q.zone));
    this.pieces.sort((a, b) => Number(a.zone === this.zone) - Number(b.zone === this.zone));
    if (!station) {
      const { from, to } = tunnels.walk;
      for (const [q, end] of [[this.pieces[0], from], [this.pieces.at(-1), to]]) {
        this.pin(q.ax, q.az, T.stations.get(end.station).name);
      }
      return;
    }
    for (const lift of station.lifts || []) {
      if (!lift.car) continue;
      const zones = lift.zones || [lift.zone];
      if (!zones.some(z => floor.open(z) || nearby?.has(z))) continue;
      const upper = lift.zones && (lift.levels?.includes(level) ? level === lift.levels[1] : nearby?.has(zones[1]));
      const p = upper && lift.upper || lift;
      this.pin(p.x, p.z, 'Ascensor', '#15775e', lift.inner?.[upper ? 0 : 1]);
    }
    for (const m of station.mouths) if (floor.open(m.zone)) this.pin(m.x, m.z, 'Exit');
    if (tunnels?.below.trains.ready) for (const q of tunnels.exits(station)) {
      if (q.zone !== this.zone) continue;
      if (sants) {
        if (q.dir < 0) continue;
        const part = station.parts.find(p => p.zone === q.zone);
        const destination = part.ends[part.V.A.i === q.track ? 0 : 1];
        this.pin(q.x, q.z, `${q.line} · ${destination}`, q.line === 'L3' ? '#267134' : '#0079bc');
      } else this.pin(q.x, q.z, `${q.line} · ${T.stations.get(q.to).name}`);
    }
  }
  matches(floor, y) {
    return this.floor === floor && this.zone === floor.now && this.level === this.levels?.at(this.zone, y);
  }
  pin(x, z, text, colour = '#d4001a', destination) {
    if (!this.pins.some(p => Math.hypot(p.x - x, p.z - z) < 14)) this.names.push({ x, z: z - 6, turn: 0, text });
    this.pins.push({ x, z, text, colour, destination });
  }
  draw(g, x, z, k, cx, cy, w, h, night) {
    g.save();
    g.fillStyle = night ? '#101c27' : '#bcc8ce';
    g.fillRect(0, 0, w, h);
    g.setTransform(k, 0, 0, k, cx - x * k, cy - z * k);
    for (const q of this.pieces) {
      const [x0, z0, x1, z1] = q.box;
      if (x1 < x - cx / k || x0 > x + cx / k || z1 < z - cy / k || z0 > z + cy / k) continue;
      g.save();
      g.transform(q.ux, q.uz, -q.uz, q.ux, q.ax, q.az);
      const stairs = q.steps || q.carry, half = Math.max(q.h, 1.5);
      g.fillStyle = stairs ? '#fcc457' : q.zone !== this.zone ? (night ? '#38485b' : '#dce4e8') : (night ? '#588691' : '#fffdf5');
      g.fillRect(-.15, -half, q.l + .3, 2 * half);
      if (stairs) {
        g.fillStyle = '#945a22';
        for (let s = .4; s < q.l; s += .9) g.fillRect(s, -half, .25, 2 * half);
      }
      g.restore();
    }
    for (const p of this.pins) {
      g.fillStyle = p.colour; g.strokeStyle = '#fff'; g.lineWidth = .8;
      g.beginPath(); g.arc(p.x, p.z, 2.4, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    g.restore();
  }
}
