// Key art, WALK, the other picture: Rosie on foot on the crest of the Turo de la Rovira at blue hour, the lit city before her.
import { VIEW } from './14_carmel.js';
const Y = 108 * Math.PI / 180, on = d => [-742 + Math.sin(Y) * d, -3551 - Math.cos(Y) * d]; // along the crest, across the view
const strap = { to: [.10, .40, -.17], elbow: [.45, -1, .15], grip: { thumb: [.6, .5, .5, 0], index: [1.1, 1.35, .7, 0], middle: [1.15, 1.4, .7, 0], ring: [1.15, 1.4, .7, 0], little: [1.15, 1.4, .7, 0] } };
export default {
  id: 'key_street', file: 'key_street', beats: 4, time: [[0, 'blue']], ev: .6, stars: 0, halation: .3, grain: 0, take: 9, haze: .45, lights: 3, traffic: 0, leaves: 0, cells: { reach: 3600, max: 130 }, clear: false, centre: [-742, -3552],
  build: [['grade', { con: 1.55, sat: 1.25, cool: 1.2, warm: .7, bloom: .08, key: .42 }], ['prune', VIEW], ['lamp', { p: [-1.0, .7, 2.6], at: [0, 1.55, 0], k: 34, c: 0xffa860, angle: .26, reach: 9, shadow: true }], ['lamp', { p: [1.6, 1.1, -2.0], at: [0, 1.65, 0], k: 14, c: 0x86a8ff, angle: .22, reach: 5 }]],
  lead: { who: 'rosie', walk: { pts: [on(-12), on(-6), on(0), on(6), on(12)], speed: 1.2, start: 12 - 1.2 }, from: 99, gust: 1, sway: [.02, .03, .10], pose: { smile: .7, brow: .4, blink: 0, chest: [.05, 0, 0], at: [-6, 1.72, -3.4], k: .8, hands: { L: strap } } },
  cam: { f: 4, close: .05, hand: 0, keys: [{ t: 0, on: 'lead', p: [-1.75, 1.35, -1.75], look: [.72, 1.32, 2.15], mm: 26, focus: 2.4 }] },
};
