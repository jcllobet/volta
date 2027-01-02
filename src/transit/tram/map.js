import { SANS } from '../../type.js';
import { moment } from '../clock.js';
import { departures, tramNetwork } from './network.js';

const color = planned => planned ? '#b96712' : '#007c70';
const line = route => route.planned ? '2031 preview' : route.id;
const fold = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, ' ').trim();
const seconds = () => window.LDN?.below?.trams?.time ?? moment() / 1000;

function tag(stop) {
  const lines = stop.lines.filter(id => id !== 'D31').join(' · ');
  const preview = stop.lines.includes('D31');
  const note = [lines, preview && 'Diagonal · 2031 preview'].filter(Boolean).join(' · ');
  const name = stop.name, label = stop.planned ? `${name} · 2031` : name;
  const p = stop.platforms.find(q => q.calls.length), offset = 2.2 * p.side;
  return {
    kind: 'place', name: label, label, note, found: true, tram: stop,
    x: p.x - p.dz * offset + p.dx * 12, z: p.z + p.dx * offset + p.dz * 12,
    terms: fold(`${name} ${note} tram ${stop.planned ? 'projecte' : ''}`),
  };
}

export class TramMap {
  constructor(live) {
    this.live = live; this.map = live.map;
    this.ready = tramNetwork().then(net => {
      this.net = net; this.cars = net.fleet(); this.tags = net.stops.map(tag); this.map.dirty = true;
    }).catch(e => console.error('tram map', e));
  }
  get visible() { return this.net && this.live.trams && !this.map.work.on && !this.live.whole; }
  search(text) {
    const q = fold(text), words = q.split(' ');
    if (!this.tags || q.length < 2) return [];
    return this.tags.filter(t => words.every(w => t.terms.includes(w)))
      .sort((a, b) => Number(b.terms.startsWith(q)) - Number(a.terms.startsWith(q)) || Math.hypot(a.x - this.map.x, a.z - this.map.z) - Math.hypot(b.x - this.map.x, b.z - this.map.z)).slice(0, 6);
  }
  info(tag, add, but) {
    const s = tag.tram;
    const times = add('p', '', 'Simulated departures');
    const next = () => {
      const calls = departures(s.calls, seconds());
      times.textContent = 'Simulated · ' + calls.slice(0, 3).map(({ call, wait }) => `${line(call.route)} → ${call.destination.name} (${wait < 30 ? 'now' : Math.ceil(wait / 60) + ' min'})`).join(' · ');
    };
    next(); this.refresh = next;
    add('p', 'small', 'On foot, walk through an open door. B changes the line at a shared platform. T skips the wait.');
    if (s.lines.includes('D31')) add('p', 'small', 'The dashed section is planned. The through tram is a preview, not an announced service.');
    if (!s.outside) {
      for (const station of this.live.stationsNear(s)) {
        but(`Nearby: ${station.label} · ${station.lines.join(' ')}`, () => {
          this.map.glide(station.x, station.z, 1.6); this.map.pick(station);
        });
      }
      return;
    }
    add('p', 'small', 'Beyond the street map. Take a tram here. You can cross to the return platform.');
    const start = s.calls[0].route.stops.find(p => !p.outside);
    if (start) but(`Board at ${start.name}`, () => {
      this.map.glide(start.x, start.z, 1.6); this.map.pick(this.tags[start.id]);
    }, true);
  }
  tracks(g, w, h, d, night) {
    if (!this.visible) return;
    const m = this.map, k = m.k, width = Math.min(5, 2.2 + k * 2.4);
    g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.lineCap = g.lineJoin = 'round';
    for (const edge of this.net.edges.values()) {
      const points = edge.forward.points;
      g.beginPath();
      for (const p of points) g.lineTo((p.x - m.x) * k + w / 2, (p.z - m.z) * k + h / 2);
      g.strokeStyle = night ? '#0f1522' : '#fff'; g.lineWidth = width + 2.2; g.stroke();
      if (edge.planned) g.setLineDash([6, 6]);
      g.strokeStyle = color(edge.planned); g.lineWidth = width; g.stroke();
      if (edge.planned) g.setLineDash([]);
    }
    g.restore();
  }
  stops(g, w, h, d, night) {
    this.hits = [];
    if (!this.visible) return;
    const m = this.map, k = m.k;
    g.save(); g.setTransform(d, 0, 0, d, 0, 0);
    g.font = `700 12px ${SANS}`; g.textAlign = 'left'; g.textBaseline = 'middle';
    const paper = night ? '#111c2c' : '#fff';
    for (const t of this.tags) {
      const s = t.tram, x = (s.x - m.x) * k + w / 2, y = (s.z - m.z) * k + h / 2;
      if (x < -40 || x > w + 40 || y < -30 || y > h + 30) continue;
      const r = k < .14 ? 2.3 : k < .42 ? 3.8 : 5;
      this.hits.push([t, x, y]);
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
      g.fillStyle = paper; g.fill(); g.strokeStyle = color(s.planned); g.lineWidth = 2; g.stroke();
      const width = g.measureText(t.label).width;
      if (t !== m.hover && t !== m.chosen && (k < (s.planned ? .16 : .36) || !this.live.words.take((x + 9 + width / 2) * d, y * d, (width + 4) * d, 16 * d))) continue;
      g.lineWidth = 3.8; g.strokeStyle = paper; g.strokeText(t.label, x + 9, y);
      g.fillStyle = night ? '#f2f7fc' : '#12383b'; g.fillText(t.label, x + 9, y);
    }
    g.restore();
  }
  vehicles(g, w, h, d) {
    const m = this.map, k = m.k, time = seconds();
    if (this.refresh && Math.floor(time) !== this.last) { this.last = Math.floor(time); this.refresh(); }
    if (!this.visible || k < .18) return;
    for (const t of this.cars) {
      t.move(time);
      const x = (t.x - m.x) * k + w / 2, y = (t.z - m.z) * k + h / 2;
      if (x < -50 || x > w + 50 || y < -50 || y > h + 50) continue;
      g.save(); g.setTransform(d, 0, 0, d, x, y);
      const half = Math.max(6, 16 * k);
      g.rotate(t.yaw); g.fillStyle = color(t.route.planned); g.strokeStyle = '#fff'; g.lineWidth = 1.5;
      g.beginPath(); g.roundRect(-3.7, -half, 7.4, half * 2, 3); g.fill(); g.stroke();
      if (k > .5) {
        g.rotate(-t.yaw); g.fillStyle = color(t.route.planned);
        const name = t.route.planned ? '2031' : t.route.id, r = t.route.planned ? 18 : 12;
        g.beginPath(); g.roundRect(-r, -25, r * 2, 16, 4); g.fill(); g.stroke();
        g.fillStyle = '#fff'; g.font = `bold 11px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, 0, -17);
      }
      g.restore();
    }
  }
  hit(x, y) {
    if (this.visible) return this.hits?.find(([, u, v]) => Math.hypot(x - u, y - v) < 9)?.[0];
  }
}
