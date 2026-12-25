// Goals, the way there, and the signs on both maps. Other parts of the play need only set, clear, target, add and remove, and the events on the bus:
//   goal {name, kind, id}   arrived {name, kind, id}   goalgone {}   wantinterview {company, name}
// Without streets (new Gps()) it only keeps goals and signs, for trying out other parts.
import { emit, on } from './bus.js';
import { Blips, ICONS } from './blips.js';
import { at, onWay, wrap } from './ways.js';
import { plain } from './map-search.js';
import { landmarks } from '../world.js';
import { project } from '../city.js';
const KEY = 'barcelona-by-bike-gps', GO = '#1a7bff', WALK = '#12a5a0', THERE = { bike: 16, foot: 7 };
const el = (t, c, h, p) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; p?.append(e); return e; };
/** The looks: a plain link, so that it works with and without a bundler. */
const sheet = () => new Promise(done => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('./gps.css', import.meta.url).href; l.onload = l.onerror = done; document.head.append(l); });
export const metres = m => m < 30 ? `${Math.max(0, Math.round(m / 5) * 5)} m` : m < 950 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(m < 9950 ? 1 : 0)} km`;
export const minutes = s => s < 50 ? 'under a minute' : s < 3570 ? `${Math.round(s / 60)} min` : `${Math.floor(s / 3600)} h ${Math.round(s % 3600 / 60)} min`;
/** An arrow that comes from below and bends by so many radians. */
export const bend = a => { const q = Math.max(-2.3, Math.min(2.3, a)), x = Math.sin(q), y = -Math.cos(q), X = x * 9, Y = y * 9 + 1, l = (r, s) => `${(X - Math.sin(q + r) * s).toFixed(1)} ${(Y + Math.cos(q + r) * s).toFixed(1)}`; return `M${Math.abs(q) > 2 ? (q > 0 ? -4 : 4) : 0} 11V1L${X.toFixed(1)} ${Y.toFixed(1)}M${l(.7, 7)}L${X.toFixed(1)} ${Y.toFixed(1)}L${l(-.7, 7)}`; };

export class Gps {
  /** o: { root, streets, sp (pack of streets.json), props, ui, sound, scene, game (its errand becomes the goal), A (map and resume are taken over), camera }; only root and streets are needed for the maps. */
  constructor(o = {}) {
    Object.assign(this, o); this.blips = new Blips(); this.goal = null; this.way = null; this.done = 0; this.foot = false; this.night = false; this.off = 0; this.turnNo = 0; this.cost = 0; this.p = { x: 0, z: 0 };
    this.saved = { line: true, mode: 'obey', hide: ['shop'] }; try { Object.assign(this.saved, JSON.parse(localStorage.getItem(KEY))); } catch { /* a new player */ } if (o.root && o.streets) this.start();
  }
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.saved)); } catch { /* private window */ } }

  /** Sets the one goal of the moment. r is how near counts as there, in metres; id comes back with the event arrived. */
  set({ x, z, name = 'Goal', icon = 'goal', kind = 'place', r, id }) {
    if (!Number.isFinite(x) || !Number.isFinite(z)) throw new Error('goal without a place'); this.goal = { x, z, name, icon, kind, r, id }; this.blips.add({ id: 'goal', x, z, icon: 'goal', label: name, edge: true }); this.way = null; this.done = 0; this.route(); emit('goal', { name, kind, id });
  }
  clear() { if (!this.goal) return; this.drop(); emit('goalgone', {}); }
  drop() { this.goal = null; this.way = null; this.done = 0; this.turnNo++; this.blips.remove('goal'); this.next?.classList.add('off'); if (this.line) this.line.mesh.visible = false; }
  get target() { return this.goal; }

  /** A sign on both maps; see Blips.add. With edge it stays on the rim of the mini map when its place is outside. */
  add(b) { return this.blips.add(b); }
  remove(id) { this.blips.remove(id); }

  // ---- all that needs the city
  start() {
    this.stops = [on('onfoot', d => { this.foot = !!d.on; if (this.goal) this.route(); })];
    this.docks(); this.loading = this.load();
  }
  async load() {
    const [{ Tiles }, { MiniMap }, { BigMap }] = await Promise.all([import('./map-tiles.js'), import('./minimap.js'), import('./bigmap.js')]), [{ SIGHTS }, { HOUSES }, { project }] = await Promise.all([import('../places.js'), import('../modernista.js'), import('../city.js')]); await sheet();
    for (const [icon, L] of [['sight', SIGHTS], ['house', HOUSES]]) for (const s of L) { const [x, z] = project(s[1], s[2]); this.blips.add({ id: `${icon} ${s[0]}`, x, z, icon, label: s[0], data: { text: s[4], address: icon === 'house' ? s[3] : '' } }); }
    this.tiles = new Tiles(this.streets, this.sp); this.mini = new MiniMap(this); this.big = new BigMap(this); const old = this.ui?.where?.querySelector('.mini'), home = this.ui?.where || this.root;
    this.box = el('div', 'gps-box'); this.next = el('div', 'gps-next off', '<svg viewBox="-13 -13 26 26" aria-hidden="true"><path/></svg><div><p><b></b><small></small></p><span></span><i></i></div>', this.box); const plate = home.querySelector?.('.plate'); if (plate) this.box.append(plate); this.box.append(this.mini.el); if (old) { old.replaceWith(this.box); if (this.ui.dial) this.ui.dial = () => {}; } else home.prepend(this.box);
    this.mini.el.onclick = () => this.A?.map ? this.A.map() : this.big.show(); if (this.A?.map) this.takeMap(this.A); if (this.scene) { const { RoadLine } = await import('./road-line.js'); this.line = new RoadLine(this.scene, this.streets); } if (this.goal) this.route();
    await this.tiles.ready; await this.firms(); this.big.work?.ready(); if (this.goal) this.route();
  }
  /** M and the buttons open this map now. The game rests as it does behind its menu. */
  takeMap(A) { const back = A.resume, pause = A.pause, ui = this.ui; A.map = () => { if (this.big.on) return A.resume(); pause(); if (ui.panel.classList.contains('off')) return; ui.close(); this.big.show(); }; A.resume = () => { this.big.hide(); back(); }; }
  /** An errand of the game is a goal like any other; the errand itself knows when it is done. */
  errand() { const J = this.game?.job, k = J ? `${J.x} ${J.z}` : ''; if (k === (this.job || '')) return; this.job = k; if (J) this.set({ x: J.x, z: J.z, name: J.j.b[0], kind: 'errand' }); else if (this.goal?.kind === 'errand') this.drop(); }
  /** Tells the search what there is; once, when the big map is first opened. */
  learn() { if (this.learnt) return; this.learnt = true; this.tiles.places([...known(this.blips)]); }
  /** The companies of public/data/companies.json; without the file the map has none. */
  async firms() {
    let L; try { const r = await fetch('./data/companies.json'); L = await r.json(); } catch { return; } L = Array.isArray(L) ? L : L.companies || Object.values(L); this.companies = new Map(); const B = this.game?.bounds;
    for (const c of L) { if (c.out || !Number.isFinite(c.x) || !Number.isFinite(c.z) || B && (c.x < B[0] || c.x > B[2] || c.z < B[1] || c.z > B[3]) || this.within && !this.within(c.x, c.z)) continue; /* where nobody can ride there is no door to ring at */ this.companies.set(c.id, c); this.blips.add({ id: 'company ' + c.id, x: c.x, z: c.z, icon: c.roles?.length ? 'hiring' : 'company', kind: 'company', count: c.roles?.length || undefined, label: c.name, vague: c.precise === false, logo: c.logo ? `./data/logos/${c.logo}` : undefined, data: c }); }
  }
  /** Stations stay the same, but their bikes come and go with the streets around the rider: looked up anew each time. */
  docks() { for (const d of this.props?.docks || []) { const id = 'dock ' + d.name, b = this.blips.get(id); if (b) { b.dock = d; continue; } this.blips.add({ id, x: d.x, z: d.z, icon: 'dock', label: d.name, dock: d }).count = undefined; } }
  tally(b) { const s = b.dock?.slots; if (!s?.length || !s[0].b) return undefined; const free = s.filter(q => q.b.gone).length; return this.foot ? s.length - free : free; }
  shown(b) { return b.id === 'goal' || !this.saved.hide.includes(b.kind); }
  top(b) { return ICONS[b.icon].top; }
  get color() { return this.foot ? WALK : GO; }

  /** Asks for the way anew from where the rider is. */
  async route() {
    if (!this.tiles || !this.goal) return; const G = this.goal, no = ++this.turnNo, p = this.p, w = await this.tiles.ask('way', { from: [p.x, p.z], to: [G.x, G.z], mode: this.foot ? 'foot' : this.saved.mode, heading: this.yaw }); if (no !== this.turnNo || this.goal !== G) return; this.way = w; this.done = 0; this.far = 0; this.off = 0; this.i = 0; this.last = null; this.when = performance.now();
  }
  /** Once a frame: p and yaw of whoever is played; o: { speed, foot, night, on: the maps are in view }. */
  update(dt, p, yaw = 0, { speed = 0, foot = this.foot, night = this.ui?.saved?.time === 'night', on = true } = {}) {
    const t0 = performance.now(), G = this.goal; this.p = { x: p.x, z: p.z }; this.yaw = yaw; this.night = night; if (foot !== this.foot) { this.foot = foot; if (G) this.route(); }
    if (G && G.kind !== 'errand') if (Math.hypot(G.x - p.x, G.z - p.z) < (G.r ?? (foot ? THERE.foot : THERE.bike)) || this.way && this.way.len - this.done < 6 && Math.hypot(G.x - p.x, G.z - p.z) < 130) return this.arrive(G); // big sights have their middle far from any street
    if (this.way) { const q = onWay(this.way, p.x, p.z, this.done); this.done = q.m; this.far = Math.max(this.far, q.m); this.off = q.d > (foot ? 22 : 26) || q.m < this.far - 45 ? this.off + dt : 0; if (this.off > 1.2 && performance.now() - this.when > 2500) { this.off = 0; this.when = performance.now(); this.route(); } }
    if (!this.mini || !on) { if (this.line) this.line.mesh.visible = false; return; } this.tick = (this.tick || 0) + dt; if (this.tick > .2) { this.tick = 0; this.errand(); this.tell(); this.count = (this.count || 0) + 1; if (this.count % 12 === 0) this.docks(); for (const b of this.blips.all.values()) if (b.dock) b.count = Math.hypot(b.x - p.x, b.z - p.z) < 420 ? this.tally(b) : undefined; }
    this.mini.update(dt, p, yaw, speed, foot); if (this.line) this.line.update(dt, this.saved.line ? this.way : null, this.done, night, this.color, p); this.cost += (performance.now() - t0 - this.cost) * .02;
  }
  /** The next turn, and what is left. */
  tell() {
    const w = this.way, N = this.next, G = this.goal; N.classList.toggle('off', !w || !G); if (!w || !G) return; const o = at(w, this.done + 4), round = Math.abs(wrap(Math.atan2(o.dx, -o.dz) - this.yaw)) > 2.1 && w.len - this.done > 25, s = w.steps.find(s => s.m > this.done + 3) || w.steps.at(-1), d = s.m - this.done, left = w.len - this.done, h = w.hills.find(h => h.m + h.len > this.done + 20 && h.m < this.done + 160);
    const main = round ? 'Turn round' : metres(d), rest = round ? metres(left) : `${s.there ? '' : metres(left) + ', '}${minutes(w.seconds * left / w.len)}${this.foot ? ' on foot' : ''}`, street = s.there && !round ? G.name : (round ? this.nameAt(o) : s.name) || (s.turn > 0 ? 'turn right' : 'turn left'), hill = h ? `${Math.round(h.grade * 100)} % uphill for ${metres(h.m + h.len - Math.max(this.done, h.m))}` : '', key = [main, rest, street, hill, s.turn, s.there].join('|'); if (key === this.last) return; this.last = key;
    const P = N.querySelector('path'), t = Math.max(-2.3, Math.min(2.3, s.turn)); P.setAttribute('d', round ? 'M5 10V-2A5 5 0 0 0-5-2V8M-9.5 3.5-5 8-.5 3.5' : s.there ? ICONS.goal.d : bend(t)); P.setAttribute('transform', round || s.there ? '' : `translate(${(-Math.sin(t) * 4.5).toFixed(1)} ${(-1 - 3 * (1 - Math.cos(t))).toFixed(1)})`); N.querySelector('b').textContent = main; N.querySelector('small').textContent = rest; N.querySelector('span').textContent = street; N.querySelector('i').textContent = hill; N.classList.toggle('near', round || d < 60);
  }
  nameAt(o) { const q = this.streets.nearest(o.x, o.z, 12, 8); return q && this.streets.name[q.e] ? this.streets.names[this.streets.name[q.e] - 1] : 'the other way'; }
  /** Whoever plays interviews listens for this; the same wish made from afar comes as arrived with kind 'interview' and the company's id. */
  interview(c) { emit('wantinterview', { company: c.id, name: c.name }); }
  arrive(G) { this.drop(); if (G.kind === 'stage') return emit('arrived', { name: G.name, kind: G.kind, id: G.id }); /* only a stage of a journey: src/play/trip.js goes on from there */ this.ui?.toast?.(G.name, 'You are there.', '', 2600); [659, 880, 1319].forEach((f, i) => this.sound?.ping?.(f, .5, .06, 'triangle', i * .1)); emit('arrived', { name: G.name, kind: G.kind, id: G.id }); }
}
/** What the search knows beside streets and shops. */
function* known(blips) { for (const b of blips.all.values()) if (['sight', 'house', 'dock', 'company', 'police', 'metro', 'fgc', 'bus'].includes(b.kind)) yield { id: b.id, name: b.label, x: b.x, z: b.z, kind: b.kind, note: b.lines ? b.note : b.data?.industry ? [].concat(b.data.industry).join(', ') : '' }; const had = new Set([...blips.all.values()].map(b => plain(b.label || ''))); for (const m of landmarks()) if (!had.has(plain(m.meta.name))) { const [x, z] = project(...m.meta.at); yield { id: 'l' + m.meta.id, name: m.meta.name, x, z, kind: 'sight', note: '' }; } /* great buildings without a sign of their own */ }

