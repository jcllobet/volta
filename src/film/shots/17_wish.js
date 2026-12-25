// His trail writes "Bon Nadal" and, under it, "Merry Xmas", over the city and the lit star of the Sagrada Familia. He rides into the star. Nothing moves but light.
const RAD = Math.PI / 180, EYE = [-130, 74, -1035], AIM = 32.7, D = 34, seen = (az, el, d) => [EYE[0] + Math.sin(az * RAD) * Math.cos(el * RAD) * d, EYE[1] + Math.sin(el * RAD) * d, EYE[2] - Math.cos(az * RAD) * Math.cos(el * RAD) * d];
/** The address under the title: write it here, for instance 'example.org'. Empty: only the title stands. */
export const ADDRESS = '';
export const STAR = [347.4, 137.4, -1859.4]; // the glass star on the tower of Mary
export default {
  id: 'wish', file: '17_wish', beats: 14, time: [[0, 'wish']], traffic: 0, haze: .45, lights: 2, centre: [100, -1500], clear: false,
  build: [['grade', { con: 1.5, sat: 1.16, cool: .7, warm: .5, bloom: .07, key: .24 }], ['heaven', { low: 0x4d3b4c, band: 0x1f2a50, high: 0x060c22, k: .62, stars: 2.6, seed: 8, moon: { az: AIM - 21.5, el: 21, r: 1.9, k: 1, halo: .9 } }], ['flare', STAR, { size: 95, k: [[0, .5], [5.84, .6], [5.98, 15], [6.6, 1.5], [8.4, .95]] }], ['trail', { from: 4.95, to: 5.95, rate: 2600, size: .045, far: 34, life: 1.1, weight: .6 }]],
  wish: { at: seen(AIM + .6, 15.6, D), yaw: AIM, width: 18.4, size: .70, drop: 4.15, times: [[.55, 3.1], [3.45, 5.0]], rider: { from: seen(AIM - 40, 24, 30), into: STAR, gone: 5.95, up: 1.0, ahead: .7, front: 1.2, soft: .2 } },
  lead: { who: 'santa', air: 'pen', along: [AIM + 90, 7], smile: 1, tray: ['parcel', 'pigeon', 'cap'], wind: 1 },
  key: { p: [-1.5, 3, 3.5], at: [0, 1.1, 0], k: 40, c: 0xffd9a0, angle: .8, reach: 14 },
  words: [{ t: 6.3, len: 2.2, hold: 1, kind: 'title', text: 'Barcelona by bike', size: .032, under: ADDRESS, y: .915 }],
  cam: { f: 0, hand: 0, keys: [{ t: 0, p: EYE, look: seen(AIM, 10.4, 60), mm: 32 }] },
};
