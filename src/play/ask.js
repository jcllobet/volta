// The words and buttons of the walk: a card with choices (keys 1 to 4, or a click), a strip for the chase, the stamina bar and the ring that says when to jump.
const el = (t, c, h, p) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; p?.append(e); return e; };
const CSS = `
.ask { position: absolute; left: 50%; bottom: 158px; transform: translateX(-50%); width: min(580px, calc(100vw - 32px)); background: #14161aee; padding: 18px 22px 16px; pointer-events: auto; box-shadow: 0 8px 30px #0008; border-top: 5px solid var(--red) }
.ask h2 { font: 700 27px/1.05 'Archivo Narrow', 'Arial Narrow', sans-serif; text-transform: uppercase; margin: 0 0 6px } .ask p { margin: 0 0 8px; font-size: 16px } .ask ul { list-style: none; margin: 4px 0 10px; padding: 0 } .ask li { display: flex; justify-content: space-between; gap: 18px; padding: 4px 0; border-top: 1px solid #fff2 } .ask li.sum { font-weight: 700; font-size: 20px } .ask li span:last-child { font-variant-numeric: tabular-nums; white-space: nowrap }
.ask .opts { display: grid; gap: 7px; margin-top: 10px } .ask .opts button { display: flex; align-items: center; gap: 11px; text-align: left; padding: 9px 12px; background: #fff1 } .ask .opts button:hover { background: var(--paper); color: var(--ink) } .ask .opts kbd { font: 700 14px/1 Cabin, sans-serif; background: var(--paper); color: var(--ink); border-radius: 5px; padding: 6px 8px } .ask .opts small { opacity: .75; margin-left: auto; text-align: right } .ask .src { font-size: 13px; opacity: .72; margin: 8px 0 0 } .ask .src a { color: inherit } .ask .who { font-weight: 700; color: #ffd23a; margin-bottom: 2px }
.panel:not(.off) ~ .chase, .panel:not(.off) ~ .ask { visibility: hidden } /* the menu lies over the walk */
.chase { position: absolute; left: 50%; top: 158px; transform: translateX(-50%); display: flex; align-items: center; gap: 12px; background: var(--red); padding: 9px 18px 9px 13px; font-weight: 700; font-size: 18px; white-space: nowrap } .chase svg { width: 26px; height: 26px; fill: #fff } .chase small { font-weight: 500; font-size: 15px; opacity: .92 }
.wind { position: absolute; right: 26px; bottom: 122px; width: 132px; height: 8px; background: #14161a99 } .wind i { display: block; height: 100%; background: #ffd23a } .wind.low i { background: var(--red) }
.ring { position: absolute; left: 50%; top: 46%; width: 200px; height: 200px; margin: -100px } .ring b { position: absolute; left: 0; right: 0; bottom: -20px; text-align: center; font-size: 19px; text-shadow: 0 1px 6px #000 } .ring circle { fill: none; stroke: #fff; stroke-width: 5 } .ring .aim { stroke: #ffd23a; stroke-width: 13; opacity: .75 } .ring.now .aim { stroke: #37d67a; opacity: 1 }`;
export class Ask {
  constructor(root) {
    this.root = root; el('style', '', CSS, document.head); this.card = el('div', 'ask keep off', '', root); this.card.setAttribute('role', 'dialog'); this.strip = el('div', 'chase off', '<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="M0-10 8 8 0 4-8 8Z"/></svg><span></span><small></small>', root); this.windEl = el('div', 'wind off', '<i></i>', root); this.ringEl = el('div', 'ring off', '<svg viewBox="-100 -100 200 200"><circle class="aim" r="44"/><circle class="run" r="90"/></svg><b><kbd>Space</kbd> Tackle</b>', root);
    addEventListener('keydown', e => { if (!this.open || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return; const n = /^(Digit|Numpad)([1-4])$/.exec(e.code); if (n && this.pick(n[2] - 1)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  }
  get open() { return !!this.now; }
  /** o: { who, title, text, rows: [[what, price]], source: [words, link], options: [{ text, note, go }] } */
  show(o) {
    this.now = o; const c = this.card; c.innerHTML = ''; c.setAttribute('aria-label', o.title || o.who || 'Choose'); if (o.who) el('p', 'who', '', c).textContent = o.who; if (o.title) el('h2', '', '', c).textContent = o.title; if (o.text) el('p', '', '', c).textContent = o.text;
    if (o.rows) { const u = el('ul', '', '', c); o.rows.forEach(([a, b], i) => { const l = el('li', o.sum && i === o.rows.length - 1 ? 'sum' : '', '<span></span><span></span>', u); l.firstChild.textContent = a; l.lastChild.textContent = b; }); }
    const L = el('div', 'opts', '', c); o.options.forEach((q, i) => { const b = el('button', '', `<kbd>${i + 1}</kbd><span></span>`, L); b.children[1].textContent = q.text; if (q.note) el('small', '', '', b).textContent = q.note; b.onclick = () => this.pick(i); }); if (o.source) { const s = el('p', 'src', '', c); s.append('Rules and prices: '); const a = el('a', '', '', s); a.textContent = o.source[0]; a.href = o.source[1]; a.target = '_blank'; a.rel = 'noopener'; } c.classList.remove('off');
  }
  pick(i) { const q = this.now?.options[i]; if (!q) return false; this.close(); q.go?.(); return true; }
  close() { this.now = null; this.card.classList.add('off'); document.activeElement?.blur?.(); }
  chase(text, note, turn) { const s = this.strip; s.classList.toggle('off', !text); if (!text) return; s.children[0].style.transform = `rotate(${turn.toFixed(2)}rad)`; if (this.t0 !== text) s.children[1].textContent = this.t0 = text; if (this.n0 !== note) s.children[2].textContent = this.n0 = note; }
  wind(k) { this.windEl.classList.toggle('off', k === null || k > .995); if (k !== null) { this.windEl.firstChild.style.width = (k * 100).toFixed(0) + '%'; this.windEl.classList.toggle('low', k < .3); } }
  /** r: size of the closing ring, 1 at the start and 0 at the end; null hides it. */
  ring(r, good) { this.ringEl.classList.toggle('off', r === null); if (r === null) return; this.ringEl.querySelector('.run').setAttribute('r', (18 + 76 * r).toFixed(1)); this.ringEl.classList.toggle('now', good); }
}
