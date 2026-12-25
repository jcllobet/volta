// The light of the day. It follows the one clock of the city (src/transit/clock.js) and the true sun over Barcelona on that date. Only the meter of the hire still runs faster: one second at the screen is DAY.speed seconds of it.
import { TIMES } from '../sky.js'; import { hour, sun, sunTimes, text, go, now } from '../transit/clock.js'; import { on } from './bus.js'; import { L } from '../light/chunks.js';
export const DAY = { speed: 30 };
const ORIGIN = structuredClone(TIMES), FILM = /[?&]film/.test(globalThis.location?.search || '');
// Hours of a day in June, to which every other day is stretched (`june`).
// hour: where the sun stands (compass, height), which photograph of the sky hangs, and how the light is mixed from the four that src/sky.js knows
const PATH = [[0, 170, 40, 'night'], [5.6, 236, 24, 'night'], [6.2, 74, 3, 'golden'], [7, 82, 9, 'morning'], [8.5, 103, 20, 'morning'], [11, 138, 44, 'noon'], [13.5, 188, 56, 'noon'], [17, 254, 40, 'noon'], [18.8, 279, 21, 'golden'], [20.2, 294, 7, 'golden'], [20.9, 300, 3, 'golden'], [21.4, 104, 26, 'night'], [24, 170, 40, 'night']];
const MIX = [[0, 'night'], [5.6, 'night'], [6.2, 'golden'], [7.4, 'morning'], [9.5, 'morning'], [11.5, 'noon'], [16.8, 'noon'], [19, 'golden'], [20.8, 'golden'], [21.4, 'night'], [24, 'night']];
const lerp = (a, b, t) => a + (b - a) * t, hex = (a, b, t) => [16, 8, 0].reduce((v, s) => v | Math.round(lerp(a >> s & 255, b >> s & 255, t)) << s, 0);
const find = (T, h) => { let i = 0; while (i < T.length - 2 && h >= T[i + 1][0]) i++; return [T[i], T[i + 1], Math.min(1, Math.max(0, (h - T[i][0]) / (T[i + 1][0] - T[i][0])))]; };
function blend(a, b, t) { const o = {}; for (const k in a) { const u = a[k], v = b[k]; o[k] = ['sun', 'zen', 'hor', 'glow'].includes(k) ? hex(u, v, t) : typeof u === 'number' ? lerp(u, v, t) : k === 'look' ? blend(u, v, t) : u; } return o; }
/** The hour of a June day whose light is that of this hour today: sunrise to sunrise, noon to noon, sunset to sunset. */
function june(h) { const { rise, noon, set } = sunTimes(now().day), T = [[0, 0], [rise / 3600 - .7, 5.6], [rise / 3600, 6.2], [noon / 3600, 13.5], [set / 3600, 20.9], [set / 3600 + .5, 21.4], [24, 24]], [a, b, t] = find(T, h); return lerp(a[1], b[1], t); }
/** Where the sun (or at night the moon) stands at this hour, and the light it gives. */
export function lightAt(h, true_ = sun()) {
  h = june(h); const [p, q, t] = find(PATH, h), jump = (p[3] === 'night') !== (q[3] === 'night'), key = (jump ? t < .5 : true) ? p[3] : q[3], s = jump ? (t < .5 ? p : q) : null;
  const [a, b, m] = find(MIX, h), T = blend(ORIGIN[a[1]], ORIGIN[b[1]], m); if (key === 'night') { T.az = s ? s[1] : lerp(p[1], q[1], t); T.el = s ? s[2] : lerp(p[2], q[2], t); } else { T.az = true_.az; T.el = Math.max(3, true_.el); T.exp *= 1 + .3 * Math.max(0, 9 - T.el) / 9; /* the eye opens when only roofs are in the sun */ } T.name = ORIGIN[key].name;
  if (jump) T.si *= Math.max(.03, Math.abs(t - .5) * 2); /* the sun goes down before the moon takes over: no shadow jumps while anything still casts one */ return [key, T];
}
/** Before anything is drawn: sets the clock to the place chosen in the menu (`now` if none was) and gives the sky the light of that moment. */
export function wake(saved) { if (FILM) return; saved.clock ??= 'now'; go(saved.clock); const [key, T] = lightAt(hour()); saved.time = key; Object.assign(TIMES[key], T); }

export class Day {
  constructor(sky, saved) { this.sky = sky; this.saved = saved; this.key = saved.time; this.since = 9; this.full = false; this.lit = null; this.on = !FILM; on('clock', () => { this.since = 9; this.full = true; }); }
  get hour() { return hour(); }
  get text() { return text(); }
  /** A place on the clock: now, morning, noon, golden, night. */
  choose(place) { this.saved.clock = place; go(place); this.look(true); }
  update(dt) {
    if (!this.on) return; if (this.saved.time !== this.key) { this.key = this.saved.time; this.choose(this.key); return; } // set from outside, by a tool
    this.since += dt; if (this.since < .5) return; this.since = 0; this.look(this.full); this.full = false;
  }
  look(all) {
    if (!this.on) return; const [key, T] = lightAt(this.hour), S = this.sky, L0 = this.lit, moved = !L0 || Math.abs(L0.az - T.az) + Math.abs(L0.el - T.el) > .25, other = !L0 || Math.abs(L0.exp - T.exp) + Math.abs(L0.si - T.si) / 9 + Math.abs(L0.night - T.night) > .02;
    if (all || key !== S.key || other) { this.lit = T; if (key !== this.key) { Object.assign(TIMES[this.key], ORIGIN[this.key]); this.key = this.saved.time = key; } Object.assign(TIMES[key], T); S.set(key); if (all) S.town?.sun(S.dir); return; }
    if (!moved) return; this.lit = { ...this.lit, az: T.az, el: T.el }; const az = T.az * Math.PI / 180, el = T.el * Math.PI / 180, d = S.dir.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); S.u.dir.value.copy(d); S.u.turn.value = az; S.town?.sun(d); /* works out the shade of the whole town in 24 frames */ Object.assign(L.lSun.value, { x: d.x, y: d.y, z: d.z });
  }
}
