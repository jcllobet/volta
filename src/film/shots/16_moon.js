// The moon fills the picture and the bike goes across it. A cut on the beat, and he is there: Santa, bright and sharp. He waves, laughs from the belly, and winks. The pigeon has a cap of its own.
const MOON = { az: 14, el: 15, r: 2.05 }, RAD = Math.PI / 180, EYE = [-420, 96, 260];
/** a place `d` metres off, seen from the lookout at a bearing and a height in degrees */
const seen = (az, el, d) => [EYE[0] + Math.sin(az * RAD) * Math.cos(el * RAD) * d, EYE[1] + Math.sin(el * RAD) * d, EYE[2] - Math.cos(az * RAD) * Math.cos(el * RAD) * d], C = 2.4; // the cut to his face
export default {
  id: 'moon', file: '16_moon', beats: 8, time: [[0, 'wish']], traffic: 0, haze: .5, lights: 1.8, centre: [100, -900], clear: false,
  build: [['grade', { con: 1.5, sat: 1.14, cool: .7, warm: .5, bloom: .07, key: .24 }], ['heaven', { low: 0x4a3a4c, band: 0x1f2a50, high: 0x070e26, k: .55, moon: { ...MOON, k: 1.4, halo: .55 }, stars: 2.4 }], ['trail', { from: -1.4, to: C, rate: 1500, k: 1, size: .03 }]],
  lead: { who: 'santa', smile: [[C, .8], [C + .5, 1], [C + 1.7, .95]], laugh: [[C + .55, 0], [C + .85, 1], [C + 1.45, 1], [C + 1.75, 0]], wink: [[C + 1.86, 0], [C + 1.96, 1], [C + 2.16, 1], [C + 2.32, 0]], eye: [[0, 0], [C + .1, .2], [C + .5, 1]], wave: [[0, 0], [C + .3, 0], [C + .7, 1]], stand: 0, tray: ['parcel', 'pigeon', 'cap'], wind: .55, cadence: 7, blink: [C + .3],
    air: [[-1.5, seen(MOON.az - 6.6, MOON.el - 1.7, 62)], [0, seen(MOON.az - 2.7, MOON.el - .55, 62)], [1.5, seen(MOON.az - .1, MOON.el - .42, 60)], [2.7, seen(MOON.az + 2.4, MOON.el + .75, 56)], [4.0, seen(MOON.az + 4.6, MOON.el + 1.2, 48)], [5.4, seen(MOON.az + 6.6, MOON.el + 1.2, 38)]] },
  key: { p: [-.9, 2.7, 3.3], at: [0, 1.5, 0], k: [[0, 0], [C - .01, 0], [C, 31]], c: 0xffe6c8, angle: .5, reach: 12 },
  cam: { f: 0, keys: [{ t: 0, p: EYE, look: seen(MOON.az - .35, MOON.el, 60), mm: 268, focus: 61 }, { t: 2.4, p: EYE, look: seen(MOON.az + .5, MOON.el + .1, 60), mm: 282, focus: 60 }] },
  cuts: [{ t: C, cam: { f: 5.6, fine: 5, close: .05, hand: .25, keys: [{ t: 0, on: 'lead', p: [-1.05, 1.74, 2.75], look: [.02, 1.36, .12], mm: 38, focus: 2.75 }, { t: 2.4, on: 'lead', p: [-.62, 1.76, 2.05], look: [.07, 1.55, 0], mm: 46, focus: 1.98 }] } }],
};
