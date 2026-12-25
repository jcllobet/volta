// PROTOTYPE, proposal 2c: a line of presents through the whole sky, round the tower of Jesus, he at its head before the moon over the Tibidabo. `still opt_2c@1`.
const RAD = Math.PI / 180, E = [534, 140, -1673], AZ = 301, EL = 3, MM = 26, K = 1920 / 36 * MM;
/** The place seen at x, y of a picture 1920 wide, d metres away. */
const scr = (x, y, d) => { const a = AZ * RAD, e = EL * RAD, f = [Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)], r = [Math.cos(a), 0, Math.sin(a)], u = [-Math.sin(a) * Math.sin(e), Math.cos(e), Math.cos(a) * Math.sin(e)], v = f.map((c, i) => c + r[i] * (x - 960) / K + u[i] * (540 - y) / K), l = Math.hypot(...v); return v.map((c, i) => E[i] + c / l * d); };
const J = [363.8, -1842.8], ring = (deg, r, y) => [J[0] + Math.sin(deg * RAD) * r, y, J[1] - Math.cos(deg * RAD) * r]; // round the tower of Jesus, by the compass
const HIM = scr(585, 335, 19);
const h = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
export default { id: 'opt_2c', file: 'opt_2c', beats: 4, sea: 1, time: [[0, 'wish']], sun: { az: 286, el: 24 }, traffic: 0, leaves: 0, haze: .5, lights: 1.8, clear: false, centre: [300, -1900], cells: { reach: 3600, max: 150 }, marks: { reach: 5600 },
  build: [['grade', { con: 1.5, sat: 1.16, cool: .8, warm: .5, bloom: .08, key: .26 }], ['heaven', { low: 0x4d3b4c, band: 0x1f2a50, high: 0x070e26, k: .6, moon: { az: 286, el: 13.5, r: 5, k: 1.1, halo: .7 }, stars: 2.2 }], ['fairLights'],
    ['string', { kit: '2c', t: 1, world: 1, hitch: 1, eye: E, per: 26, step: .95, bulb: .3, glow: 1.5, halo: .34, fine: 5, thick: .013, lit: .22,
      way: [scr(735, 350, 22), scr(835, 385, 31), scr(950, 372, 60), scr(1075, 335, 130), ring(200, 36, 183), ring(130, 28, 181), ring(60, 25, 178), ring(-10, 25, 174), ring(-80, 26, 170), ring(-150, 28, 166), ring(-220, 31, 162), ring(-290, 35, 158), ring(-360, 41, 154), ring(-420, 49, 151), scr(1010, 560, 170), scr(800, 625, 110), scr(560, 690, 66), scr(370, 780, 38), scr(400, 890, 24), scr(640, 940, 16.5), scr(960, 905, 12), scr(1270, 800, 9.6), scr(1500, 660, 8.4)],
      fall: [[scr(1700, 575, 10), 1, 2], [scr(1800, 930, 15), 1, 1], [scr(1560, 930, 27), 1.1, 4], [scr(700, 830, 60), 1.8, 0], [scr(880, 760, 95), 2.6, 6], [scr(150, 800, 80), 2.2, 7], [scr(250, 960, 52), 1.6, 2], [scr(1010, 700, 130), 3.2, 1]],
      more: Array.from({ length: 70 }, (_, i) => { const d = 50 + 260 * h(i, 1); return [scr(780 + 1100 * h(i, 2), 560 + 480 * h(i, 3), d), [1, .66, .3], d * .012 * (.5 + h(i, 4))]; }),
      moon: [[286, 30, .5, 0xb8ccff]], amb: [.24, .21, .19], lamps: [[scr(1250, 500, 7), 7, 0xffd9ac], [scr(700, 640, 11), 9, 0xffd9ac]] }]],
  lead: { who: 'santa', smile: 1, laugh: .8, eye: .7, tray: ['parcel', 'pigeon', 'cap'], wind: .9, cadence: 7.5, air: [[0, HIM], [3, HIM]], nose: [[0, 222], [3, 222]], tilt: [[0, 13], [3, 13]], lean: 0 },
  key: { p: [-3.2, 2.8, 2.6], at: [0, 1.1, 0], k: 130, c: 0xffdcb4, angle: .6, reach: 14 },
  cam: { f: 0, hand: 0, close: .1, keys: [{ t: 0, p: E, look: scr(960, 540, 100), mm: MM }] } };
