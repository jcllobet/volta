// The game on top of the ride: tricks, points, runs, challenges, the law, the meter and the first lesson. src/main.js makes one Play and calls step() and frame().
import { Tricks } from './tricks.js'; import { Course } from './course.js'; import { Score } from './score.js'; import { Fx } from './fx.js'; import { Keys } from './keys.js'; import { Hud } from './hud.js'; import { Cards } from './cards.js'; import { Day, DAY } from './day.js'; import { poser, Own } from './poses.js';
import { REST } from './fare.js'; import { on, emit } from './bus.js'; import { Deeds } from './deeds.js'; import { Heat } from './heat.js'; import { Gaps } from './gaps.js'; import { Runs, RUNS } from './runs.js'; import { Dares, DARES } from './dares.js'; import { Lesson } from './lesson.js'; import { HATS, wear } from './hats.js'; import { GAPS } from './spots.js'; import { num } from './hud.js'; import { LIVERIES } from '../jobs.js'; import { SHORE } from '../life.js';
// colours won with dares; the ids are kept in people's saved games
for (const [id, name, body, trim, dare] of [['pigeon', 'Pigeon grey', 0x6f7d8c, 0x3f7f6a, 'pigeons'], ['saffron', 'Saffron', 0xe0a11b, 0x9c2b1e, 'paella'], ['modernista', 'Modernista', 0x1f6f78, 0xd9c08a, 'block'], ['sardana', 'Sardana', 0xf1ead8, 0xb3121d, 'long']]) if (!LIVERIES.some(l => l.id === id)) LIVERIES.push({ id, name, body, trim, why: 'Dare: ' + DARES.find(d => d.id === dare).name, got: s => !!s.play?.done?.includes(dare) });
const SPIN = { 180: 'spin1', 360: 'spin2', 540: 'spin3', 720: 'spin4' };
export class Play {
  /** o: scene ui bike streets props traffic life game sound sky camera I K touch, and mode() act(name) pause() from src/main.js */
  constructor(o) {
    Object.assign(this, o); const S = this.ui.saved; this.saved = S.play ||= { points: 0, gaps: [], runs: {}, done: [], best: 0 }; this.quiet = matchMedia('(prefers-reduced-motion: reduce)').matches; this.cost = 0; this.time = 0;
    this.hud = new Hud(this.ui.root); this.cards = new Cards(this.ui.root); this.score = new Score(); this.score.total = this.saved.points; this.day = new Day(this.sky, S); this.fx = new Fx(this.scene, this.streets); this.course = new Course(this); this.course.build();
    this.keys = new Keys({ riding: () => this.mode() === 'ride', act: k => this.press(k), pause: () => this.pause(), K: this.K, touch: this.touch, down: k => this.tricks.taps.add(k), look: (x, y) => { this.I.looking = !!(x || y); if (x || y) { this.bike.look += x * -.05; this.bike.camPitch = Math.max(-1, Math.min(1.1, this.bike.camPitch - y * .03)); } } });
    this.tricks = new Tricks({ B: this.bike, streets: this.streets, course: this.course, traffic: this.traffic, score: this.score, held: this.keys.held, fx: this.fx, calm: this.quiet }); this.tricks.shake = v => { if (!this.quiet) this.tricks.jar = Math.min(1, v / 7); this.keys.rumble(.5, .3, 90); }; this.tricks.bang = (why, v) => { this.sound.event('bump', 6 + v); this.keys.rumble(1, 1, 260); if (!this.quiet) this.tricks.jar = 1; };
    if (this.bike.hero) this.bike.hero.trick = poser(this.tricks, this.bike); this.own = new Own(this.tricks, this.bike);
    this.score.on((what, d) => { if (what === 'bank') { this.saved.points = this.score.total; this.saved.best = Math.max(this.saved.best, d.points); this.hud.end(d, true); if (d.points > 400) this.sound.ping(660 + Math.min(600, d.points / 12), .3, .05, 'triangle'); } else if (what === 'lost') this.hud.end(d, false); else if (what === 'city') { this.hud.pop(d.name, d.pts, { note: d.note }); this.saved.points = this.score.total; if (d.pts > 0) this.sound.ping(880, .12, .035, 'triangle'); } else if (what === 'special') { this.hud.pop('Special!', 0, { note: 'Press ' + (this.keys.pad ? 'LB + RB' : 'U') + ' for a special trick' }); this.sound.found(); } });
    const U = this, has = { bike: this.bike, streets: this.streets, props: this.props, traffic: this.traffic, life: this.life, game: this.game, sound: this.sound, scene: this.scene, hud: this.hud, score: this.score, tricks: this.tricks, fx: this.fx, keys: this.keys, I: this.I, saved: this.saved, tally: (k, n, m) => this.count(k, n, m), save: () => this.ui.save(), trip: () => this.game.trip, busy: () => !!(U.runs?.now || U.lesson?.on) };
    this.heat = new Heat(has); this.deeds = new Deeds({ ...has, heat: this.heat }); this.gaps = new Gaps(has); this.runs = new Runs({ ...has, camera: this.camera, busy: () => U.lesson?.on, to: (x, z, y) => this.A.to(x, z, y), result: d => { this.left = 20; this.hud.result(d, () => this.enter(), () => this.shut()); } }); this.dares = new Dares({ ...has, shore: P => Math.min(...SHORE.map(q => Math.hypot(q[0] - P.x, q[1] - P.z))), gift: g => this.gift(g) }); this.lesson = new Lesson(has);
    on('combo', d => { d.names.forEach((n, i) => { const id = d.ids[i]; this.count(SPIN[n] || (n === 'Ledge Grind' ? 'ledge' : id), 1); }); this.count('combo', d.points, true); this.count('tricks', d.n, true); }); on('wheeling', e => this.count('wheelie', e.dist, true)); let g0 = 0; on('grinding', e => { if (e.dist < g0) g0 = 0; this.count('grind', e.dist - g0); g0 = e.dist; }); on('landed', e => { if (e.top < .4) return; if (e.off === 'ramp') this.count('ramp', 1); if (e.off === 'steps') this.count('drop', 1); }); on('fall', () => { if (this.score.total) this.heat.calm = 0; });
    const fin = this.game.finish.bind(this.game); this.game.finish = () => { const id = this.game.job?.j.id, r = fin(); if (id === 'paella') { this.dares.delivered = true; } return r; }; if (this.bike.hero) { const show = this.bike.hero.show.bind(this.bike.hero); this.bike.hero.show = o => { show(o); if (this.bike.hero.cap) this.bike.hero.cap.visible = o && this.bike.hero.capOn; }; wear(this.bike.hero, this.saved.hat || ''); }
    this.hud.onfare = () => { this.sound.ping(520, .1, .05, 'square'); this.sound.ping(390, .16, .05, 'square', .1); };
  }
  /** Minutes of the city since the hire began. */
  get minutes() { return this.game.trip.t * DAY.speed / 60; }
  /** Seconds until a docked bike may leave again. */
  get rest() { const D = this.game.docked; return D ? Math.max(0, REST * 60 / DAY.speed - D.t) : 0; }
  /** Something happened that a run or a dare may be counting. */
  count(k, n, max) { this.runs?.count(k, n, max); this.dares?.count(k, n, max); }
  gift(g) { const [kind, id] = g.split(':'); if (kind === 'livery') { const L = LIVERIES.find(l => l.id === id); if (!this.ui.saved.liveries.includes(id)) this.ui.saved.liveries.push(id); this.ui.toast('New bike: ' + L.name, 'Choose it under Menu, Bike.', '', 5000); } else { (this.saved.hats ||= []).push(id); this.saved.hat = id; wear(this.bike.hero, id); this.ui.toast('New hat: ' + HATS.find(h => h[0] === id)[1], 'You are wearing it. Menu, Tricks takes it off again.', '', 5000); } }
  /** Enter: ends the lesson, starts the run one stands on, or the same run again. */
  enter() { if (this.lesson.on) return this.lesson.end(true); if (this.left > 0) { const id = this.runs.done.id; this.shut(); return this.runs.start(id); } const r = this.runs.now ? null : this.runs.at(); if (r) this.runs.start(r.id); }
  shut() { this.left = 0; this.hud.result(null); }
  /** The page Tricks of the menu. */
  page(q) {
    const el = (t, c, h, p = q) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; p.append(e); return e; }, S = this.saved; el('ul', 'stats', `<li><b>${num(this.score.total)}</b>points</li><li><b>${num(S.best)}</b>best combo</li><li><b>${S.gaps.length}/${GAPS.length}</b>gaps</li><li><b>${S.done.length}/${DARES.length}</b>dares</li>`);
    el('h3', '', 'Runs: two minutes, ten goals'); let u = el('ul', 'play-list'); for (const r of RUNS) { const m = this.runs.of(r.id), b = el('button', '', `<b>${r.name}</b><span>${r.text}</span><span>${m.done.length} of 10 goals${m.best ? `, best ${num(m.best)}` : ''}</span>`, el('li', m.done.length === 10 ? 'done' : '', '', u)); b.onclick = () => this.runs.start(r.id); }
    const row = el('div', 'row', '<span>Hat</span>'); row.style.marginTop = '20px'; for (const [id, name] of HATS) { const b = el('button', '', name, row), ok = !id || (S.hats || []).includes(id); b.disabled = !ok; b.style.opacity = ok ? 1 : .4; b.title = ok ? '' : 'Won with a dare'; b.setAttribute('aria-pressed', (S.hat || '') === id); b.onclick = () => { S.hat = id; wear(this.bike.hero, id); this.ui.save(); this.ui.open(); }; }
    const les = el('div', 'row', '<span>First lesson</span>'), b = el('button', '', 'Ride it again', les); b.onclick = () => { this.A.resume(); this.lesson.start(); };
    el('h3', '', 'Dares'); el('p', '', 'They come up by themselves in the street.'); u = el('ul', 'sights'); for (const d of DARES) el('li', S.done.includes(d.id) ? '' : 'no', `<b>${d.name}</b>${d.text}`, u); el('h3', '', 'Gaps'); u = el('ul', 'sights'); for (const g of GAPS) el('li', S.gaps.includes(g.id) ? '' : 'no', `<b>${g.name}</b>${num(g.pts)} points`, u); S.hats ||= [];
  }
  rides(dt, clock) {
    if (!this.saved.taught && !this.lesson.on && !this.lesson.seen && this.day.on) { this.lesson.seen = true; this.lesson.start(); } this.lesson.update(dt); this.gaps.update(dt); const L = this.lesson.on; this.heat.off = L; if (!L) { this.deeds.update(dt, clock); this.heat.update(dt, clock); } this.runs.update(dt); this.dares.update(dt, clock, this.where()); this.left = Math.max(0, (this.left || 0) - dt); if (this.hud.card._off === false && (!this.left || Math.abs(this.bike.v) > 4 && this.left < 17)) this.shut();
  }
  where() { this.whereAt = (this.whereAt || 0) - 1; if (this.whereAt < 0) { this.whereAt = 20; const P = this.bike.pos, [fx, fz] = this.bike.fwd(); this.W = this.streets.where(P.x, P.z, fx, fz); } return this.W; }
  /** What is written at the side, ten times a second. */
  write() {
    const H = this.hud, L = this.lesson.show(), R = this.runs.now; H.teach(this.mode() === 'foot' ? this.walk?.show() || null : L); /* on foot the lesson of the bike waits, and the walk has a short one of its own (walk.js) */ H.heat(this.heat.stars); H.timer(R ? R.t : null, R ? num(this.runs.points) + ' points' : ''); H.todo(R ? this.runs.board() : L ? null : this.dares.board()); const m = !R && !L && !this.left && this.runs.at(); if (m && !this.hinted) { this.hinted = true; this.ui.hint(`${this.keys.cap('enter')} Run: ${m.name}. Two minutes, ten goals`); } else if (!m && this.hinted) { this.hinted = false; if (/Run: /.test(this.ui.h0 || '')) this.ui.hint(''); }
  }
  /** The bell has been rung (told by src/main.js, whichever key or button it was). */
  rung() { this.lesson.up('bell'); if (!this.lesson.on) this.deeds.bell(); }
  press(k) {  if (k === 'finger') { this.tricks.finger(); emit('finger', { x: this.bike.pos.x, z: this.bike.pos.z }); } else if (k === 'enter') this.enter?.(); else this.act(k); }
  /** Before the bike moves. */
  before() { this.keys.poll(); }
  /** After the world has moved by dt. */
  step(dt, clock) {
    const t0 = performance.now(), mode = this.mode(), riding = mode === 'ride', P = this.bike.pos; this.time += dt; if (riding || mode === 'docked') this.day.update(dt); if (riding) { this.course.update(dt, P.x, P.z); this.rides?.(dt, clock); } this.fx.update(dt); this.cost = this.cost * .97 + (performance.now() - t0) * .03;
  }
  /** Once a picture: what is written on the screen. */
  frame(dt, seen) { this.cards.update(dt);
    const t0 = performance.now(), H = this.hud, S = this.score, T = this.tricks; H.riding(seen); if (seen) { H.points(S, dt); H.chain(S); H.balance(['wheelie', 'stoppie', 'grind', 'castell'].includes(T.mode), T.bal, T.mode === 'wheelie' || T.mode === 'stoppie'); this.slow = (this.slow || 0) + dt; if (this.slow > .1) { this.slow = 0; H.hire(this.minutes, this.game.trip.fines || 0, this.day.text); this.write?.(); } } this.costHud = (this.costHud || 0) * .97 + (performance.now() - t0) * .03;
  }
}
export { on, emit };
