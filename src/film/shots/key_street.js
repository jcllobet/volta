// Key art, WALK, the other picture: Rosie on foot on the crest of the Turo de la Rovira at blue hour, the lit city before her.
import { VIEW } from './14_carmel.js';
export default {
  id: 'key_street', file: 'key_street', beats: 4, time: [[0, 'blue']], ev: .9, take: 9, haze: .45, lights: 1.5, traffic: 0, leaves: 0, cells: { reach: 3600, max: 130 }, clear: false, centre: [-742, -3552],
  build: [['grade', { con: 1.5, sat: 1.2, cool: 1.1, warm: .6, bloom: .08, key: .42 }], ['prune', VIEW]],
  lead: { who: 'rosie', walk: { pts: [[-745, -3566], [-742, -3552], [-739, -3541], [-735, -3530]], speed: 1.3, start: 12 }, from: 99, wind: .6, pose: { smile: .5 } },
  key: { p: [2.6, 2.4, 1.4], at: 1.3, k: 30, c: 0xffd0a0, angle: .4, reach: 12 },
  cam: { f: 0, close: .05, hand: 0, keys: [{ t: 0, on: 'lead', p: [.6, 1.7, -2.6], look: [-.9, 1.35, 3], mm: 26 }] },
};
