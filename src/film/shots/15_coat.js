// Night on the Turo de la Rovira. He stops at the edge, the lit city below him, and takes the dark coat off himself: it slides from his shoulders, he flings it away, the helmet after it. Then we look at Santa Claus for as long as we like: one move without a cut, from the whole figure to his eyes, a wink, the breath in the cold air. Behind him the moon stands over the Tibidabo.
import { VIEW } from './14_carmel.js';
const EDGE = 145 * Math.PI / 180, STOP = [-746, -3549], along = s => [STOP[0] + Math.sin(EDGE) * s, STOP[1] - Math.cos(EDGE) * s]; // he looks down on the Sagrada Familia (bearing 147)
/** The moon over the Tibidabo, for this shot and the next. */
export const MOON = { az: 279, el: 10.8, r: 2.9 };
export const OVER = { along, STOP };
const OPEN = 1.7, OFF = 2.4, FRONT = 3.0, LID = 3.6; // seconds: the coat opens, leaves the shoulders (beat 4), the cut to his front, the helmet goes (beat 6)
export default {
  id: 'coat', file: '15_coat', beats: 12, time: [[0, 'wish']], sun: { az: MOON.az, el: 24 }, take: 1, traffic: 0, leaves: 0, haze: .5, lights: 1.8, clear: false, centre: STOP, cells: { reach: 3600, max: 130 }, marks: { reach: 5200 },
  build: [['grade', { con: 1.5, sat: 1.16, cool: .8, warm: .5, bloom: .08, key: .26 }], ['heaven', { low: 0x4d3b4c, band: 0x1f2a50, high: 0x070e26, k: .6, moon: { ...MOON, k: 1.15, halo: .7 }, stars: 2.2 }], ['prune', [...VIEW, [-760, -3548, 16], [-790, -3550, 26]]], ['fairLights'], ['breath', { at: [-.12, 1.60, .20], to: [-.55, .06, .8], times: [4.35, 5.45, 6.55] }]],
  lead: { who: 'hidden', undress: 1, off: OFF, lid: LID, ride: { pts: [along(-20), along(-10), along(0), along(10)], speed: [[0, 3], [1.1, 0]], start: 18.35 }, foot: [[.75, 0], [1.15, 1]], cadence: 0, wind: .22, tray: ['parcel', 'pigeon', 'cap'],
    undo: [[OPEN, 0], [OFF - .05, 1]], hands: { L: [[1.2, 'bars'], [1.6, 'lapel'], [1.75, 'lapel'], [2.3, 'wide'], [2.42, 'wide'], [2.8, 'shed'], [2.88, 'shed'], [3.12, 'fling'], [3.3, 'fling'], [4.0, 'bars']], R: [[1.2, 'bars'], [1.6, 'lapel'], [1.75, 'lapel'], [2.3, 'wide'], [2.42, 'wide'], [2.8, 'shed'], [2.95, 'shed'], [3.4, 'helmet'], [LID - .02, 'helmet'], [3.85, 'away'], [4.0, 'away'], [4.6, 'bars']] },
    eye: [[FRONT, .1], [3.7, 1]], smile: [[FRONT, .4], [4.0, .75], [5.0, 1.05]], brow: [[4.6, .25], [5.1, .7], [5.7, .3]], wink: [[5.92, 0], [6.02, 1], [6.24, 1], [6.42, 0]], laugh: [[6.4, 0], [6.7, .45], [7.2, .5]], blink: [3.95, 5.2] },
  key: { p: [[0, [3.4, 3.2, -3.4]], [FRONT - .01, [3.4, 3.2, -3.4]], [FRONT, [-1.2, 2.7, 3.6]]], at: [0, 1.4, 0], k: [[0, 22], [FRONT - .01, 30], [FRONT, 46], [4.6, 40]], c: 0xffdcb4, angle: .55, reach: 14 },
  cam: { f: 0, hand: .12, keys: [{ t: 0, on: 'lead', p: [2.0, 2.3, -7.6], look: [.4, 1.5, 6], mm: 28 }, { t: 1.2, on: 'lead', p: [1.7, 2.1, -6.2], look: [.4, 1.5, 6], mm: 28 }] },
  cuts: [{ t: 1.2, cam: { f: 5.6, hand: .12, close: .05, keys: [{ t: 0, on: 'lead', p: [1.15, 1.95, -3.7], look: [.12, 1.22, 0], mm: 38 }, { t: 1.8, on: 'lead', p: [.85, 1.9, -3.3], look: [.05, 1.2, 0], mm: 38 }] } },
    { t: FRONT, cam: { f: 4, fine: 4, hand: .15, close: .05, ends: [0, .4], keys: [{ t: 0, on: 'lead', p: [-2.35, 1.5, 3.35], look: [.02, 1.02, .1], mm: 33, focus: 4 }, { t: .9, on: 'lead', p: [-2.25, 1.5, 3.2], look: [.02, 1.04, .1], mm: 33, focus: 3.9 }, { t: 2.7, on: 'lead', p: [-1.0, 1.62, 1.5], look: [.03, 1.52, .1], mm: 37, focus: 1.7 }, { t: 4.2, on: 'lead', p: [-.86, 1.64, 1.28], look: [.02, 1.55, .1], mm: 38, focus: 1.42 }] } }],
};
