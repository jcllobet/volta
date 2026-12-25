// Key art, BIKE: Rosie on the back wheel, straight at the lens, the Arc de Triomf and the low sun behind her.
// The arch stands across the Passeig de Lluis Companys at 887, -455; s: metres down the promenade from it (bearing 139), o: to the right.
const A = 139 * Math.PI / 180, at = (s, o) => [887 + Math.sin(A) * s + Math.cos(A) * o, -455 - Math.cos(A) * s + Math.sin(A) * o];
const V = 5.6, T = 1.5, S0 = 34, P = (who, s, o, x) => ({ who, at: at(s, o), yaw: 139 + (o > 0 ? -90 : 90), see: () => at(S0 + V * T, .5), ...x }), both = { R: 'cheer', L: 'cheer' };
// Her own way crosses the promenade at an angle, so that the arch and the sun stand right behind her.
const YAW = 163 * Math.PI / 180, on = d => { const [x, z] = at(S0 + V * T, .5); return [x + Math.sin(YAW) * d, z - Math.cos(YAW) * d]; };
export default {
  id: 'key_bike', file: 'key_bike', beats: 5, time: [[0, 'gold']], sun: { az: 320.5, el: 7.6 }, take: 2, ev: .15, halation: .3, grain: 0, empty: [[...at(45, 1), 13, 'people', 1]],
  build: [['grade', { con: 1.72, sat: 1.36, cool: 1.5, warm: .9, bloom: .07, key: .36 }], ['sunglow', { az: 320.5, el: 7.6 }], ['lamp', { p: [-1.5, 3.2, -2.4], at: [0, 1.75, -.35], angle: .2, soft: 1, k: 90, c: 0xffa860 }], ['motes', { at: [...at(42, 0)].flatMap((v, i) => i ? [0, v] : [v]), size: [16, 1.9, 16], n: 700 }], ['folk', [
    P('student_f', 38.5, 5.6, both), P('dad', 40.2, 6.1, both), P('teen', 35.6, 5.5, { R: 'cheer' }), P('tourist_man', 33.3, 6.2, { R: 'film', has: ['phone'], L: 'cheer' }), P('biker_woman', 31.8, 5.4, both),
    P('office_woman', 37.5, -4.2, both), P('tourist_woman', 35.2, -4.7, both), P('chore_man', 33.0, -4.1, { R: 'cheer' }), P('shopper_woman', 39.6, -4.9, { R: 'film', has: ['phone'] })]]],
  lead: { who: 'rosie', ride: { pts: [on(-20), on(-10), on(0), on(10), on(20)], speed: V, start: 20 - V * T }, wheelie: 20, coast: .4, gust: 1, sway: [-.05, .05, .14], pose: { smile: 1.12, crook: 0, brow: 1, wide: .7, squint: .1, blink: 0, lens: .85, head: [.04, 0, .1] } },
  key: { p: [-1.2, 1.9, 2.8], at: 1.4, k: 26, c: 0xffe6cf, angle: .42, reach: 9 },
  cam: { f: .85, close: .05, hand: 0, keys: [{ t: 0, on: 'lead', p: [-.95, .34, 1.5], look: [.6, 1.12, 0], mm: 17.5, focus: 2.35, roll: 5 }] },
};
