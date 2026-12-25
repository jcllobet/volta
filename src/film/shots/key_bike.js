// Key art, BIKE: Rosie on the back wheel, straight at the lens, the Arc de Triomf and the low sun behind her.
// The arch stands across the Passeig de Lluis Companys at 887, -455; s: metres down the promenade from it (bearing 139), o: to the right.
const A = 139 * Math.PI / 180, at = (s, o) => [887 + Math.sin(A) * s + Math.cos(A) * o, -455 - Math.cos(A) * s + Math.sin(A) * o];
const V = 5.6, T = 1.5, S0 = 34, P = (who, s, o, x) => ({ who, at: at(s, o), yaw: 139 + (o > 0 ? -90 : 90), see: () => at(S0 + V * T, .5), ...x }), both = { R: 'cheer', L: 'cheer' };
const V_ = [[[.9, .45, 2.3], [.75, 1.35, 0], 20], [[-.9, .45, 2.3], [.75, 1.35, 0], 20], [[.4, .8, 2.7], [.8, 1.35, 0], 24], [[1.6, .5, 1.9], [.6, 1.35, -.3], 20], [[-1.5, .4, 1.7], [.6, 1.35, -.2], 20], [[.1, .35, 2.1], [.8, 1.4, 0], 18]];
export default {
  id: 'key_bike', file: 'key_bike', beats: 5, time: [[0, 'gold']], sun: { az: 320.5, el: 7.6 }, take: 2, empty: [[...at(45, 1), 13, 'people', 1]],
  build: [['grade', { con: 1.6, sat: 1.25, cool: 1.5, warm: .9, bloom: .07, key: .36 }], ['folk', [
    P('student_f', 38.5, 5.6, both), P('dad', 40.2, 6.1, both), P('teen', 35.6, 5.5, { R: 'cheer' }), P('tourist_man', 33.3, 6.2, { R: 'film', has: ['phone'], L: 'cheer' }), P('biker_woman', 31.8, 5.4, both),
    P('office_woman', 37.5, -4.2, both), P('tourist_woman', 35.2, -4.7, both), P('chore_man', 33.0, -4.1, { R: 'cheer' }), P('shopper_woman', 39.6, -4.9, { R: 'film', has: ['phone'] })]]],
  lead: { who: 'rosie', ride: { pts: [at(5, 1), at(20, 1), at(40, 1), at(60, 1), at(80, 1)], speed: V, start: S0 - 5 }, wheelie: 20, coast: .4, pose: { smile: 1.15, brow: .5, wide: .4, squint: .2, lens: .8 } },
  key: { p: [1.2, 1.3, 3.2], at: 1.5, k: 30, c: 0xffe2c4, angle: .5, reach: 9 },
  cam: { f: 0, close: .05, hand: 0, keys: [{ t: 0, on: 'lead', p: V_[0][0], look: V_[0][1], mm: V_[0][2] }] },
  cuts: V_.slice(1).map(([p, look, mm], i) => ({ t: (i + 1) * .1, from: T, cam: { f: 0, close: .05, hand: 0, keys: [{ t: 0, on: 'lead', p, look, mm }] } })),
};
