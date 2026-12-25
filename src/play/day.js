// The city's own time. One second at the screen is DAY.speed seconds of the city; the sun, the colours of the light and the meter of the hire all go by it.
import { TIMES } from '../sky.js'; import { L } from '../light/chunks.js';
export const DAY = { speed: 30 };
const ORIGIN = structuredClone(TIMES), START = { morning: 8.5, noon: 13.5, golden: 19.6, night: 22.5 };
// hour: where the sun stands (compass, height), which photograph of the sky hangs, and how the light is mixed from the four that src/sky.js knows
const PATH = [[0, 170, 40, 'night'], [5.6, 236, 24, 'night'], [6.2, 74, 3, 'golden'], [7, 82, 9, 'morning'], [8.5, 103, 20, 'morning'], [11, 138, 44, 'noon'], [13.5, 188, 56, 'noon'], [17, 254, 40, 'noon'], [18.8, 279, 21, 'golden'], [20.2, 294, 7, 'golden'], [20.9, 300, 3, 'golden'], [21.4, 104, 26, 'night'], [24, 170, 40, 'night']];
const MIX = [[0, 'night'], [5.6, 'night'], [6.2, 'golden'], [7.4, 'morning'], [9.5, 'morning'], [11.5, 'noon'], [16.8, 'noon'], [19, 'golden'], [20.8, 'golden'], [21.4, 'night'], [24, 'night']];
const lerp = (a, b, t) => a + (b - a) * t, hex = (a, b, t) => [16, 8, 0].reduce((v, s) => v | Math.round(lerp(a >> s & 255, b >> s & 255, t)) << s, 0);
const find = (T, h) => { let i = 0; while (i < T.length - 2 && h >= T[i + 1][0]) i++; return [T[i], T[i + 1], Math.min(1, Math.max(0, (h - T[i][0]) / (T[i + 1][0] - T[i][0])))]; };
function blend(a, b, t) { const o = {}; for (const k in a) { const u = a[k], v = b[k]; o[k] = ['sun', 'zen', 'hor', 'glow'].includes(k) ? hex(u, v, t) : typeof u === 'number' ? lerp(u, v, t) : k === 'look' ? blend(u, v, t) : u; } return o; }
/** Where the sun (or at night the moon) stands at this hour, and the light it gives. */
export function lightAt(h) {
  const [p, q, t] = find(PATH, h), jump = (p[3] === 'night') !== (q[3] === 'night'), key = (jump ? t < .5 : true) ? p[3] : q[3], s = jump ? (t < .5 ? p : q) : null;
  const [a, b, m] = find(MIX, h), T = blend(ORIGIN[a[1]], ORIGIN[b[1]], m); T.az = s ? s[1] : lerp(p[1], q[1], t); T.el = s ? s[2] : lerp(p[2], q[2], t); T.name = ORIGIN[key].name;
  if (jump) T.si *= Math.max(.03, Math.abs(t - .5) * 2); /* the sun goes down before the moon takes over: no shadow jumps while anything still casts one */ return [key, T];
}
export class Day {
  constructor(sky, saved) { this.sky = sky; this.saved = saved; this.key = saved.time; this.min = (START[saved.time] ?? 9) * 60; if (saved.play?.min !== undefined && lightAt(saved.play.min / 60)[0] === saved.time) this.min = saved.play.min; this.since = 9; this.full = 0; this.on = !/[?&]film/.test(location.search); }
  get hour() { return this.min / 60; }
  get text() { return `${String(Math.floor(this.hour)).padStart(2, '0')}:${String(Math.floor(this.min % 60)).padStart(2, '0')}`; }
  update(dt) {
    if (!this.on) return; if (this.saved.time !== this.key) { this.key = this.saved.time; this.min = START[this.key] * 60; this.since = this.full = 99; Object.assign(TIMES[this.key], ORIGIN[this.key]); } // chosen in the menu, or with T
    this.min = (this.min + dt * DAY.speed / 60) % 1440; this.since += dt; this.full += dt; if (this.since < .5) return; this.since = 0; const [key, T] = lightAt(this.hour), S = this.sky;
    if (key !== S.key || this.full > 20) { this.full = 0; if (key !== this.key) { Object.assign(TIMES[this.key], ORIGIN[this.key]); this.key = this.saved.time = key; } Object.assign(TIMES[key], T); S.set(key); return; }
    const az = T.az * Math.PI / 180, el = T.el * Math.PI / 180, d = S.dir.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); S.u.dir.value.copy(d); S.u.turn.value = az; if ((this.shade = (this.shade || 0) + 1) % 8 === 0) S.town?.sun(d); /* works out the shade of the whole town in 24 frames */ Object.assign(L.lSun.value, { x: d.x, y: d.y, z: d.z });
  }
}
