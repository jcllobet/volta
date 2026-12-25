// He comes over our heads from the Tibidabo, which lies behind us. His trail writes "Bon Nadal" and, under it, "Merry Xmas", over the whole city and the lit star of the Sagrada Familia, seen from the hill he leapt from. He rides into the star. Nothing moves but light.
/** The address, the only line under the letters. Empty: the letters stand alone. */
export const ADDRESS = 'barcelona-by-bike.jan-carbonell.workers.dev';
export const STAR = [347.4, 170.8, -1859.4]; // the glass star on the tower of Mary, above the sea
// A long lens from two kilometres away. MM / 32 is how many times farther everything hangs than it would for a lens of 32 mm; angles are given for such a lens, from the middle of the picture, and shrink by as much.
const RAD = Math.PI / 180, EYE = [-735, 262, -3520], MM = 71, K = 32 / MM, AIM = 148.1, UP = .4, seen = (az, el, d) => { const a = (AIM + az * K) * RAD, e = (UP + el * K) * RAD; d /= K; return [EYE[0] + Math.sin(a) * Math.cos(e) * d, EYE[1] + Math.sin(e) * d, EYE[2] - Math.cos(a) * Math.cos(e) * d]; };
export default {
  id: 'wish', file: '17_wish', beats: 14, sea: 1, time: [[0, 'wish']], sun: { az: 104, el: 34 }, traffic: 0, leaves: 0, haze: 1.1, lights: 2, centre: [-100, -2500], cells: { reach: 5200, max: 150 }, marks: { reach: 5200 }, clear: false,
  build: [['grade', { con: 1.5, sat: 1.16, cool: .7, warm: .5, bloom: .07, key: .24 }], ['heaven', { low: 0x4d3b4c, band: 0x1f2a50, high: 0x060c22, k: .62, stars: 2.6, seed: 8, moon: { az: AIM - 21.5 * K, el: UP + 10.6 * K, r: 1.9 * K, k: 1, halo: .9 } }], ['flare', STAR, { size: 90, k: [[0, .5], [5.84, .6], [5.98, 15], [6.6, 1.5], [8.4, .95]] }], ['trail', { from: 0, to: .62, rate: 2200, size: .045, far: 34 / K, life: .9, weight: .5 }], ['trail', { from: 4.95, to: 5.95, rate: 2600, size: .045, far: 34 / K, life: 1.1, weight: .6 }]],
  wish: { at: seen(.6, 5.2, 34), yaw: AIM, width: 18.4, size: .70, drop: 4.15, times: [[.55, 3.1], [3.45, 5.0]], rider: { from: [EYE[0] - 10, EYE[1] + 7, EYE[2] - 1], into: STAR, gone: 5.95, up: 1.0, ahead: .7, front: 1.2, soft: .2 } },
  lead: { who: 'santa', air: 'pen', along: [AIM + 90, 7], smile: 1, tray: ['parcel', 'pigeon', 'cap'], wind: 1 },
  key: { off: [-1.9, 2.8, -3], at: [0, 1.1, 0], k: 70, c: 0xffd9a0, angle: .8, reach: 14 },
  words: [{ t: 6.3, len: 2.2, hold: 1, kind: 'title', text: ADDRESS, size: .033, y: .9 }],
  cam: { f: 0, hand: 0, keys: [{ t: 0, p: EYE, look: seen(0, 0, 60), mm: MM }] },
};
