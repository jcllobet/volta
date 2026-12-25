// La Rambla through the rider's eyes, in quick cuts on the beat: an old man shouts, a taxi stops a hand's breadth away, a bag thief runs before the front wheel, and all that for forty cents.
// Down the promenade, bearing 147.4, towards the sea and into the sun, over the one street that crosses it (Carrer de la Unió side, where the taxi comes from the right). s: metres down, o: to the right.
import cut from '../../../tools/score2.cut.json' with { type: 'json' };
const me = cut.shots.find(q => q.id === 'rambla'), B = cut.beat, line = me.lines[0], HORN = me.cues.horn * B, THIEF = me.cues.thief * B, DOWN = me.cues.down * B, METER = me.cues.meter * B;
const S0 = 146, r = (s, o) => [300 + .538 * (S0 + s) - .843 * o, 708 + .843 * (S0 + s) + .538 * o], cross = o => r(11.8 + .353 * o, o), up = (s, o, y) => { const [x, z] = r(s, o); return [x, y, z]; }, YAW = 147.4, PACE = [[0, 4.2], [THIEF, 4.6], [THIEF + .3, 6], [DOWN - .06, 6], [DOWN + .12, .8], [DOWN + .6, 0], [9, 0]], v = t => { const i = PACE.findLastIndex(k => k[0] <= t), [a, p] = PACE[i], [b, q] = PACE[i + 1]; return p + (q - p) * (t - a) / (b - a); };
// where the bike is at a second, so that the others can keep out of its way, or not
const SPEED = Array.from({ length: 101 }, (_, i) => [i * .05, v(i * .05)]), WAY = [0]; for (let i = 0; i < 300; i++) WAY.push(WAY[i] + v(i * .02) * .02); const bike = t => WAY[Math.min(300, Math.max(0, Math.round(t * 50)))], HIT = bike(DOWN) + 1.02;
const runs = t => t < DOWN ? HIT - 3.7 * (DOWN - t) : HIT + 1.1 * (1 - Math.exp(-(t - DOWN) * 4.5)) - .0;
const WHO = ['tourist_woman', 'office_man', 'student_f', 'dad', 'shopper_woman', 'old_man', 'student_m', 'hijab_woman', 'suit_man', 'tourist_man', 'linen_woman', 'polo_man'], strollers = Array.from({ length: 30 }, (_, i) => ({ who: WHO[i * 5 % 12], pal: i, at: r(3 + i * 1.9, -5.4 - (i * 7 % 9) * .8), yaw: i % 3 ? YAW : YAW + 180, v: .8 + (i * 3 % 5) * .12 })), kerb = Array.from({ length: 9 }, (_, i) => ({ who: WHO[(i * 7 + 3) % 12], pal: i + 4, at: r(6 + i * 4.3, 4.6 + (i % 3) * .5), yaw: i % 2 ? YAW : YAW + 180, v: .9 }));
export default {
  id: 'rambla', file: '08_rambla', beats: me.beats, time: [[0, 'late']], sun: { az: 152, el: 19 }, take: 6, traffic: .5, gap: 40, empty: [[...r(12, 0), 30, 'cars', 1]],
  build: [['grade', { con: 1.62, sat: 1.16, cool: 1.2, warm: .8, bloom: .05, key: .34 }], ['folk', [...strollers, ...kerb, { who: 'shopper_woman', at: r(HIT - 9, -3.6), yaw: YAW + 10, R: 'point', L: 'up', see: r(HIT, 0) }]], ['players', [
    { id: 'film-avi', seed: 3, at: r(7.4, -1.75), yaw: YAW + 180, lines: [line], look: [[0, up(0, .5, 1.5)], [1.2, up(5.5, .6, 1.5)]], R: [[0, 'hang'], [line.at - .28, 'fist']], L: [[0, 'hang'], [line.at + .3, 'open']], shake: [line.at, 1.9], frown: [[0, .3], [line.at, 1.1]], brow: [[0, 0], [line.at, -.5]], squint: .3, lean: [[0, .05], [line.at, .22]], blink: [.2] },
    { id: 'film-lladre', seed: 8, at: r(0, .62), yaw: YAW, v: runs, side: t => { const u = Math.min(1, Math.max(0, (t - THIEF + .1) / .75)); return -2.9 * (1 - u * u * (3 - 2 * u)); }, from: THIEF - .02, fall: DOWN + .02, look: [[0, up(60, .6, 1.4)], [THIEF + .55, up(9, 1.2, 1.5)], [THIEF + .95, up(60, .6, 1.4)]], R: [[0, 'clutch'], [DOWN, 'dive']], L: [[0, 'run'], [DOWN, 'dive']], jaw: [[DOWN - .1, .1], [DOWN + .08, .9], [DOWN + .5, .5]], brow: [[THIEF, .2], [THIEF + .6, 1]], holds: { thing: 'carrier', side: 'R', to: DOWN + .03 } }]],
    ['slip', { thing: 'carrier', from: up(HIT + .5, .5, 1.05), t: DOWN + .03, way: YAW + 25, roll: 3.2 }]],
  cues: [{ kind: 'taxi_bcn', pts: [cross(34), cross(22), cross(10), cross(0)], speed: [[0, 9], [HORN - .25, 9], [HORN + .22, 0]], start: 9.6 }],
  lead: { who: 'hidden', ride: { pts: [r(-20, .75), r(0, .75), r(60, .7)], speed: SPEED, start: 20 }, tray: ['parcel'], wind: .5 },
  words: [{ t: line.at, len: 1.5, kind: 'say', text: line.english }, { t: METER, len: .6, kind: 'meter', text: '0.40 €', big: 2.4, hold: 1 }],
  cam: { f: 0, close: .06, hand: .8, keys: [{ t: 0, on: 'bars', p: [0, 1.70, -.42], look: [-.1, .92, 4], mm: 16 }, { t: .5, on: 'bars', p: [0, 1.70, -.42], look: [-.9, 1.02, 4], mm: 17 }, { t: 1.15, on: 'bars', p: [0, 1.70, -.42], look: [-2.4, 1.22, 3.4], mm: 19 }, { t: 1.8, on: 'bars', p: [0, 1.70, -.42], look: [-3.4, 1.3, 1.9], mm: 20 }] },
  cuts: [
    { t: 3 * B, cam: { f: 0, close: .06, hand: 1.1, keys: [{ t: 0, on: 'bars', p: [0, 1.70, -.42], look: [2.7, .95, 4.4], mm: 16 }, { t: .6, on: 'bars', p: [0, 1.70, -.42], look: [1.7, .9, 3.6], mm: 16 }] } },
    { t: THIEF, cam: { f: 0, close: .06, hand: 1, keys: [{ t: 0, on: 'bars', p: [0, 1.70, -.42], look: [-.35, .92, 4], mm: 17 }, { t: 1.2, on: 'bars', p: [0, 1.68, -.38], look: [0, .74, 3], mm: 17 }] } },
    { t: DOWN, cam: { f: 4, close: .05, hand: .8, keys: [{ t: 0, p: up(HIT + .9, 2.2, .42), look: up(HIT + .1, .7, .62), mm: 24 }, { t: .6, p: up(HIT + 1.3, 2.2, .40), look: up(HIT + .7, .7, .42), mm: 24 }] } },
    { t: METER, cam: { f: 0, close: .06, hand: .4, keys: [{ t: 0, on: 'bars', p: [0, 1.70, -.42], look: [.1, .5, 2.6], mm: 17 }, { t: .6, on: 'bars', p: [0, 1.71, -.42], look: [.1, .55, 2.8], mm: 17 }] } },
  ],
};
