// PROTOTYPE, proposal 2b: the Caga Tio leads the string, the moon and the Tibidabo behind. `still opt_2b@1`.
const RAD = Math.PI / 180, NOSE = 207, P0 = [-705, 300, -3330], V = [Math.sin(NOSE * RAD) * 20, 3, -Math.cos(NOSE * RAD) * 20], at = t => P0.map((c, i) => c + V[i] * (t - 1));
export default { id: 'opt_2b', file: 'opt_2b', beats: 4, sea: 1, time: [[0, 'wish']], sun: { az: 314, el: 26 }, traffic: 0, leaves: 0, haze: .5, lights: 1.8, clear: false, centre: [-746, -3549], cells: { reach: 3600, max: 150 }, marks: { reach: 5200 },
  build: [['grade', { con: 1.5, sat: 1.16, cool: .8, warm: .5, bloom: .08, key: .26 }], ['heaven', { low: 0x4d3b4c, band: 0x1f2a50, high: 0x070e26, k: .6, moon: { az: 314, el: 17, r: 6, k: 1.1, halo: .7 }, stars: 2.2 }], ['fairLights'],
    ['trail', { from: -1.2, to: 2, rate: 420, k: .7, size: .028, with: V.map(v => v * .8), spread: .34 }],
    ['string', { kit: '2b', t: 1, way: [[0, .735, -.90], [-.04, .56, -1.35], [-.14, .30, -2.0], [-.28, .10, -2.8], [-.38, .02, -3.6], [-.42, .06, -4.4], [-.46, .20, -5.2], [-.5, .40, -6.0], [-.52, .62, -6.7]], bulb: .17, glow: 1.5, halo: .26, big: 1.25, lit: .17, moon: [[314, 30, .7, 0xb8ccff]], lamps: [[[-3.2, 1.8, -1.6], 5, 0xffdcb4], [[-3.4, 1.8, -4.2], 5, 0xffd6ac], [[-2.4, 1.6, -6.4], 4, 0xffe0bc]] }]],
  lead: { who: 'santa', smile: 1, laugh: 1, eye: 1, tray: ['parcel', 'pigeon', 'cap'], wind: .9, cadence: 7.5, air: [[0, at(0)], [2, at(2)]], nose: [[0, NOSE], [2, NOSE]], tilt: [[0, 11], [2, 11]], lean: -.12 },
  key: { p: [-2.6, 2.6, 2.4], at: [0, 1.2, 0], k: 44, c: 0xffdcb4, angle: .6, reach: 14 },
  cam: { f: 0, hand: 0, close: .05, keys: [{ t: 0, on: 'lead', p: [-4.95, .62, -.92], look: [0, .66, -2.42], mm: 22 }] } };
