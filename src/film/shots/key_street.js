// Key art, WALK, the other picture: Rosie on foot on the crest of the Turo de la Rovira at blue hour, the lit city before her.
import { VIEW } from './14_carmel.js';
const strap = { to: [.115, .37, -.165], elbow: [.55, -1, .25], grip: { thumb: [.6, .5, .5, 0], index: [1.1, 1.35, .7, 0], middle: [1.15, 1.4, .7, 0], ring: [1.15, 1.4, .7, 0], little: [1.15, 1.4, .7, 0] } };
export default {
  id: 'key_street', file: 'key_street', beats: 4, time: [[0, 'blue']], ev: .6, halation: .3, grain: 0, take: 9, haze: .45, lights: 1.8, traffic: 0, leaves: 0, cells: { reach: 3600, max: 130 }, clear: false, centre: [-742, -3552],
  build: [['grade', { con: 1.55, sat: 1.25, cool: 1.2, warm: .7, bloom: .08, key: .42 }], ['prune', VIEW], ['lamp', { p: [-2.6, 1.9, 2.2], at: [0, 1.45, 0], k: 34, c: 0xffa860, angle: .3, reach: 9, shadow: true }]],
  lead: { who: 'rosie', walk: { pts: [[-745, -3566], [-742, -3552], [-739, -3541], [-735, -3530]], speed: .01, start: 12 }, from: 99, gust: 1, sway: [-.10, .02, .06], pose: { smile: .6, brow: .3, blink: 0, chest: [.03, .30, 0], hips: [0, .18, .03], at: [-6, 1.35, -5], k: .85, hands: { L: strap, R: strap } } },
  key: { p: [2.2, 2.6, -2.6], at: 1.3, k: 9, c: 0x9db8ff, angle: .4, reach: 12 },
  cam: { f: 1.4, close: .05, hand: 0, keys: [{ t: 0, on: 'lead', p: [.75, 1.45, -2.35], look: [-1.35, 1.42, 3], mm: 26, focus: 2.4 }] },
};
