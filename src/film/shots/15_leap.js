// No brakes. Down the real slope of the Turo de la Rovira, the wheel goes over the lens, the bike leaves the ground above the lit city; the coat flies off, straight into the lens, before anyone can see who wore it.
import { VIEW } from './14_carmel.js';
const A = 158 * Math.PI / 180, at = (s, y, o = 0) => [-744 + Math.sin(A) * s + Math.cos(A) * o, y, -3541 - Math.cos(A) * s + Math.sin(A) * o]; // metres down the slope from under the crest, up from the ground, to the right
export default {
  id: 'leap', file: '15_leap', beats: 5, time: [[0, 'lit']], take: 1, traffic: 0, leaves: 0, haze: .5, lights: 1.6, clear: false, centre: at(12, 0).filter((_, i) => i !== 1), cells: { reach: 3600, max: 130 },
  build: [['grade', { con: 1.6, sat: 1.18, cool: 1, warm: .5, bloom: .08, key: .27 }], ['heaven', { low: 0x6e4438, band: 0x2c3158, high: 0x0a1330, k: .6, moon: { az: 351, el: 17, r: 2.1, k: .9 }, stars: 1.4 }], ['prune', VIEW], ['trail', { from: 1.05, to: 3, rate: 1300, k: .8 }]],
  lead: { who: 'hidden', off: 2.55, veil: 1, wind: 1.1, air: [[-.4, at(-3.8, .1)], [0, at(0, .1)], [.5, at(5.3, .1)], [.95, at(10.7, .12)], [1.16, at(13.5, .85)], [1.5, at(18.2, 2.7)], [2.0, at(25.4, 6.6)], [3.1, at(42, 18)]], smile: 1, tray: ['parcel', 'pigeon'], cadence: 9 },
  key: { p: [-3.2, 3.4, -2.2], at: [0, 1.2, 0], k: [[0, 6], [1.4, 14], [2.1, 18], [2.5, 12], [2.9, 20]], c: 0xbfd0ff, angle: .7, reach: 16 },
  cam: { f: 5.6, close: .05, keys: [{ t: 0, p: at(13.2, .24, .2), look: at(1, 1.5), mm: 20 }, { t: .8, p: at(13.2, .24, .2), look: at(8.5, 1.4), mm: 20 }, { t: 1.15, p: at(13.2, .24, .2), look: at(12, 2.4), mm: 20 }] },
  cuts: [{ t: 1.2, cam: { f: 5.6, close: .05, keys: [{ t: 0, on: 'lead', p: [3.9, .7, -4.0], look: [-.3, 1.1, .8], mm: 26 }, { t: .9, on: 'lead', p: [4.3, 1.2, -3.4], look: [-.2, 1.2, .5], mm: 26 }] } },
    { t: 2.1, cam: { f: 4, close: .05, keys: [{ t: 0, on: 'lead', p: [.3, 1.5, -4.2], look: [.05, 1.35, 0], mm: 32, focus: 4 }, { t: .9, on: 'lead', p: [.3, 1.75, -3.6], look: [.1, 1.6, 0], mm: 32, focus: 1.6 }] } }],
};
