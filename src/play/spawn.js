// Where to start: a dozen places with small pictures drawn from the game (tools/play/spawn-shots.mjs), any street or shop by its name, any point of the map, or the way one came.
import { project } from '../city.js';
import { ICONS } from './blips.js';
import { metres } from './gps.js';
/** id of the picture, name, what one sees there, latitude and longitude of the spot, and where to look: degrees from north. */
export const PLACES = [
  ['sagrada', 'Sagrada Família', 'Across the pond from the Nativity front', 41.40415, 2.17545, 245], ['gracia', 'Passeig de Gràcia', 'Gaudí and his rivals, side by side', 41.39153, 2.16569, 317], ['catedral', 'Cathedral', 'The old town begins here', 41.38445, 2.17535, 135],
  ['rambla', 'La Rambla', 'Miró underfoot, the Liceu to the right', 41.38074, 2.17349, 147], ['born', 'Passeig del Born', 'Santa Maria del Mar at its end', 41.38483, 2.18315, 235], ['platja', 'Barceloneta', 'Sand, sea and the old quarter', 41.37895, 2.19215, 60],
  ['arc', 'Arc de Triomf', 'Down the promenade to the park', 41.39221, 2.17902, 133], ['guell', 'Park Güell', 'The dragon on the steps', 41.41345, 2.15325, 330], ['espanya', 'Plaça d’Espanya', 'The towers and the palace on the hill', 41.37455, 2.14915, 150],
  ['vila', 'Plaça de la Vila de Gràcia', 'A village square with a clock tower', 41.39985, 2.15785, 330], ['turo', 'Turó de la Rovira', 'The whole city at your feet', 41.41935, 2.16175, 160], ['sarria', 'Sarrià', 'Low houses round the Carrer Major', 41.39955, 2.12135, 320],
];
const CSS = `
.spawn { position: absolute; inset: 0; pointer-events: auto; overflow: auto; background: #0b0d10c9; display: grid; justify-items: center; align-items: start; padding: 4vh 20px 30px; transition: opacity .3s, visibility .3s } .spawn > div { width: min(1080px, 100%) }
.spawn header { display: flex; align-items: center; gap: 14px; flex-wrap: wrap } .spawn h2 { margin: 0; flex: 1 1 260px; font: 700 40px/1 'Archivo Narrow', 'Arial Narrow', sans-serif }
.spawn button { background: #14161ad9; color: #fff; font-weight: 600; min-height: 44px; padding: 0 18px; border-radius: 22px } .spawn header button:hover { background: #2a2d33 }
.spawn .find { position: relative; margin: 20px 0 18px } .spawn input { width: 100%; height: 50px; box-sizing: border-box; border: 2px solid #101010; outline: 3px solid var(--paper); border-radius: 0; background: var(--paper); color: #101010; font: 600 18px/1 Cabin, sans-serif; padding: 0 16px; -webkit-user-select: text; user-select: text } .spawn input:focus-visible { outline: 3px solid #ffd23a }
.spawn .find ul { position: absolute; z-index: 2; left: 0; right: 0; top: 58px; margin: 0; padding: 0; list-style: none; background: var(--paper); color: #101010; box-shadow: 0 10px 34px #000a; max-height: 46vh; overflow: auto } .spawn .find li { padding: 10px 16px; cursor: pointer; display: flex; justify-content: space-between; gap: 16px } .spawn .find li:hover, .spawn .find li[aria-selected=true] { background: #ffd000 } .spawn .find li i { font-style: normal; color: #5d584c; white-space: nowrap }
.spawn .places { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(236px, 1fr)); gap: 14px } .spawn .places button { display: block; width: 100%; padding: 0; border-radius: 0; text-align: left; background: #14161a; overflow: hidden } .spawn .places img { display: block; width: 100%; aspect-ratio: 16 / 10; object-fit: cover; background: #2a2d33; transition: filter .2s } .spawn .places button:hover img { filter: brightness(1.12) } .spawn .places span { display: block; padding: 9px 13px 12px; font-size: 14.500px; line-height: 1.3; opacity: .82 } .spawn .places b { display: block; font-size: 18px; line-height: 1.2; padding: 10px 13px 0 } .spawn .places b + span { padding-top: 2px }
@media (max-width: 640px) { .spawn h2 { font-size: 30px } .spawn .places { grid-template-columns: 1fr 1fr } }`;
const el = (t, c, h, p) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; p?.append(e); return e; };

export class Spawn {
  /** walk: src/play/walk.js, which knows the way she is about and the rest of the game. */
  constructor(walk) { this.w = walk; this.no = 0; el('style', '', CSS, document.head); }
  get gps() { return this.w.gps(); }
  /** back: what "Take me back" does, if there is a way she came. */
  show(back) {
    const A = this.w.A, S = this; if (this.on) return; if (this.w.mode() !== 'pause') A.pause(); if (this.w.mode() !== 'pause') return; this.w.ui.close(); this.on = true; const e = this.box = el('div', 'spawn keep off', '', this.w.ui.root), c = el('div', '', '', e), h = el('header', '', '<h2>Where to?</h2>', c); e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Choose a place in the city');
    const but = (t, f) => { const b = el('button', '', '', h); b.textContent = t; b.onclick = f; return b; }; if (back) but('Take me back the way I came', () => { S.hide(); back(); }); but('Any point on the map', () => this.map()); but('Close', () => A.resume());
    const f = el('div', 'find', '<input type="search" placeholder="An address, a shop, a sight, a station" aria-label="Search for a place" autocomplete="off" spellcheck="false"><ul role="listbox"></ul>', c), i = this.input = f.firstChild, u = this.list = f.lastChild; i.oninput = () => this.seek(); i.onkeydown = k => { k.stopPropagation(); const L = [...u.children], n = L.findIndex(q => q.ariaSelected === 'true'); if (k.key === 'Escape') i.value ? (i.value = '', this.seek()) : A.resume(); if (k.key === 'Enter') L[Math.max(0, n)]?.click(); if (/^Arrow(Up|Down)$/.test(k.key) && L.length) { k.preventDefault(); const m = (n + (k.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length; L.forEach((q, j) => { q.ariaSelected = String(j === m); }); L[m].scrollIntoView({ block: 'nearest' }); } };
    const g = el('ul', 'places', '', c); for (const [id, name, text, lat, lon, yaw] of PLACES) { const b = el('button', '', `<img src="./data/spawn/${id}.webp" alt="" width="480" height="300"><b></b><span></span>`, el('li', '', '', g)); b.children[1].textContent = name; b.children[2].textContent = text; b.onclick = () => { const [x, z] = project(lat, lon); this.go(x, z, yaw * Math.PI / 180); }; }
    this.gps?.learn?.(); if (!this.held) { this.held = true; const res = A.resume; A.resume = () => { this.hide(); res(); }; } requestAnimationFrame(() => { e.classList.remove('off'); i.focus({ preventScroll: true }); });
  }
  hide() { if (!this.on) return; this.on = false; const e = this.box; e.classList.add('off'); setTimeout(() => e.remove(), 400); }
  async seek() {
    const q = this.input.value.trim(), no = ++this.no, G = this.gps; if (!q || !G?.tiles) { this.list.innerHTML = ''; return; } const p = this.w.bike.pos, L = await G.tiles.ask('search', { text: q, x: p.x, z: p.z }); if (no !== this.no) return; this.list.innerHTML = ''; if (!L.length) { el('li', '', '', this.list).textContent = 'Nothing of that name'; return; }
    L.forEach((r, i) => { const li = el('li', '', '<span></span><i></i>', this.list); li.role = 'option'; li.ariaSelected = String(!i); li.firstChild.textContent = r.name; li.lastChild.textContent = `${ICONS[r.kind]?.name.replace(/s$/, '') || (r.kind === 'street' ? 'Street' : 'Place')}, ${metres(Math.hypot(r.x - p.x, r.z - p.z))}`; li.onclick = () => this.go(r.x, r.z); });
  }
  /** The big map, on which every place has "Start here". */
  map() { this.hide(); this.w.ui.close(); this.gps.big.show(); this.w.ui.toast('Click a place, then "Start here"', '', '', 4200); }
  /** Down there, still on foot, on the bike or in the air. Without a direction she looks along the street. */
  go(x, z, yaw) { this.hide(); const S = this.w.streets, g = S.nearest(x, z, 260, 9); if (yaw === undefined) yaw = g ? Math.atan2(g.dx, -g.dz) : 0; this.w.land(x, z, yaw, g); }
}
