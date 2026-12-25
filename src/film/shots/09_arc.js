// Out of the Arc de Triomf on the back wheel, the whole arch behind him and the low sun in its gate. People on both sides throw up their arms; nobody sees a face.
// The arch stands across the Passeig de Lluis Companys at 887, -455; the promenade runs down to the park, bearing 139. s: metres down the promenade from the arch, o: to the right of it.
const A = 139 * Math.PI / 180, at = (s, o) => [887 + Math.sin(A) * s + Math.cos(A) * o, -455 - Math.cos(A) * s + Math.sin(A) * o], up = (s, o, y) => { const [x, z] = at(s, o); return [x, y, z]; };
const V = 5.6, S0 = 38, P = (who, s, o, x) => ({ who, at: at(s, o), yaw: 139 + (o > 1.4 ? -90 : 90), see: t => at(S0 + V * t, 2.2), ...x }), both = { R: 'cheer', L: 'cheer' };
export default {
  id: 'arc', file: '09_arc', beats: 4, time: [[0, 'gold']], sun: { az: 320.5, el: 7.6 }, take: 2, empty: [[...at(48, 1), 13, 'people', 1]],
  build: [['grade', { con: 1.72, sat: 1.14, cool: 1.4, warm: .9, bloom: .05, key: .32 }], ['folk', [
    P('student_f', 42.5, 5.6, both), P('dad', 44.2, 6.1, both), P('teen', 45.6, 5.5, { R: 'cheer' }), P('tourist_man', 47.3, 6.2, { R: 'film', has: ['phone'], L: 'cheer' }), P('biker_woman', 48.8, 5.7, both), P('old_man', 50.6, 6.3, { R: 'clap', L: 'clap' }), P('student_m', 52.0, 5.9, both),
    P('office_woman', 41.5, -2.7, both), P('tourist_woman', 43.2, -3.2, both), P('chore_man', 44.9, -2.8, { R: 'cheer' }), P('shopper_woman', 46.6, -3.4, { R: 'film', has: ['phone'] }), P('student_f', 48.3, -2.9, { ...both, pal: 2 }), P('dad', 50.1, -3.5, { ...both, pal: 2 }), P('hijab_woman', 51.8, -3.1, { R: 'wave' })]]],
  lead: { who: 'hidden', ride: { pts: [at(10, 1), at(25, 3.6), at(38, 4.1), at(48, 3.2), at(56, 1.6), at(75, -3)], speed: V, start: S0 - 4 }, wheelie: [[0, 8], [.4, 22], [1.1, 27], [1.8, 24], [2.4, 20]], coast: .4, tray: ['parcel'], wind: .7 },
  words: [{ t: 1.2, len: 1.2, kind: 'combo', text: 'CAVALLET', times: 2, at: [.2, .84] }],
  cam: { f: 0, hand: .35, keys: [{ t: 0, p: up(47.5, 2.6, .5), look: up(0, .6, 15.6), mm: 19 }, { t: 2.4, p: up(57.5, 2.7, .5), look: up(0, -.6, 14.2), mm: 21 }] },
};
