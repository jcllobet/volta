// The way from the map to an interview: the wish made on the map, leaving the bike, the street door of the company, the interview, what comes after.
//   hint(), key(name)   what E does at the door; src/play/foot.js asks both while she walks
import { on } from '../bus.js'; import { isReady } from '../../outline.js'; import { progress, dreamOpen } from './progress.js'; import { PLAYS } from './plays.js';
const SCRIPTS = new Set(PLAYS), REACH = 3, clean = s => s.replace(/[<&]/g, '');
/** Is there an interview to play at this company? */
export const plays = id => SCRIPTS.has(id);
export class Door {
  /** o: foot, streets, ui, gps() the map or null, play(id, { dream }) the interview itself */
  constructor(o) { Object.assign(this, o); this.at = null; this.inside = false; on('wantinterview', e => this.lead(e.company)); on('arrived', e => { if (e.kind === 'interview') this.lead(e.id); }); on('goal', e => { if (this.at && e.kind !== 'door' && e.kind !== 'police') this.forget(); }); on('onfoot', e => { if (e.on) this.sign(); }); }
  get firm() { return this.at && this.gps()?.companies?.get(this.at.id); }
  /** The door of a company: where the way from the nearest street meets its wall. */
  static of(S, c) { const q = S.nearest(c.x, c.z, 120, 7) || c, d = Math.hypot(c.x - q.x, c.z - q.z) || 1, ux = (c.x - q.x) / d, uz = (c.z - q.z) / d; let x = q.x, z = q.z; for (let k = 0; k < Math.min(d, 60); k += .25) { const p = { x: q.x + ux * k, z: q.z + uz * k }; if (S.resolve({ ...p }, .5)) break; x = p.x; z = p.z; } return { x, z, yaw: Math.atan2(-ux, uz) }; }
  lead(id) {
    const c = this.gps()?.companies?.get(id); if (!c || !plays(id)) return; this.at = { id, name: c.name, c, sure: isReady(c.x, c.z), ...Door.of(this.streets, c) }; const F = this.foot, d = F.dockAbout?.(F.pos.x, F.pos.z); if (F.active) return this.sign();
    this.ui.toast(`Interview at ${c.name}`, `Leave the bike first: ${d ? `dock it at ${d.name}, ${Math.round(Math.hypot(d.x - F.pos.x, d.z - F.pos.z) / 10) * 10} m away, or ` : ''}stop, press E and leave it here.`, 'Then walk to the door.', 7000); this.gps().add({ id: 'door', x: this.at.x, z: this.at.z, icon: 'company', label: c.name, edge: true });
  }
  /** On foot the map leads to the door itself. */
  sign() { if (this.at) this.gps()?.set({ x: this.at.x, z: this.at.z, name: this.at.name, icon: 'company', kind: 'door', r: REACH - .5 }); }
  forget() { this.at = null; this.gps()?.remove('door'); }
  near() { const p = this.foot.pos, A = this.at; if (A && !A.sure && isReady(A.c.x, A.c.z)) { Object.assign(A, Door.of(this.streets, A.c), { sure: true }); /* its house stands now */ if (this.foot.active) this.sign(); } return !!this.at && !this.inside && this.foot.active && Math.hypot(this.at.x - p.x, this.at.z - p.z) < REACH; }
  hint() { return this.near() ? `<kbd class="tap">E</kbd> Interview at ${clean(this.at.name)}` : ''; }
  key(k) { if (k !== 'use' || !this.near()) return false; this.enter(); return true; }
  async enter() {
    const { id, name } = this.at, dream = progress.get().chosen === id; this.inside = true; this.foot.glide(); this.ui.hint(''); const stop = e => e.stopPropagation(); document.addEventListener('keydown', stop); let r;
    try { r = await this.play(id, { dream }); } catch (e) { console.error('interview', id, e); this.ui.toast('The door stays shut', 'This interview could not be loaded. Try again in a moment.', '', 4000); return; } finally { document.removeEventListener('keydown', stop); this.inside = false; }
    if (r.hired) { this.forget(); if (dream) { const p = progress.get(); delete p.chosen; progress.set(p); } else if (dreamOpen() && !progress.get().dream) await this.dream(); } else if (!r.left) this.ui.toast('Not this time', `${name}: ring again whenever you like.`, '', 4500);
  }
  /** The last challenge: after three interviews passed she picks the startup she dreams of. */
  async dream() {
    const L = [...this.gps().companies.values()].filter(c => plays(c.id)), { chooseDream } = await import('./engine.js'), id = await chooseDream(L.map(c => ({ id: c.id, name: c.name }))); if (!id) return; const c = L.find(c => c.id === id), p = progress.get(); p.chosen = id; progress.set(p);
    this.gps().set({ x: c.x, z: c.z, name: c.name, icon: 'company', kind: 'interview', id, r: 22 }); this.ui.toast('Work for your dream startup', `${c.name} will see you. They ask more than the others.`, '', 6000);
  }
}
