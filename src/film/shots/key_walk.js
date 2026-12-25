// Key art, WALK: the yellow platform of Urquinaona, the red train rushing in, and Rosie about to walk on.
import metro from './12b_metro.js';
const strap = { to: [.10, .40, -.17], elbow: [.45, -1, .15], grip: { thumb: [.6, .5, .5, 0], index: [1.1, 1.35, .7, 0], middle: [1.15, 1.4, .7, 0], ring: [1.15, 1.4, .7, 0], little: [1.15, 1.4, .7, 0] } };
const { train } = metro.play;
export default {
  ...metro, id: 'key_walk', file: 'key_walk', words: undefined, ev: -1.15, halation: .4, grain: 0, look: { con: 1.7, sat: 1.35, cool: 1.0, warm: .5, bloom: .09, key: .34 },
  play: { ...metro.play, parts: [[0, 'platform']], train: { ...train, lamps: 190 }, dim: [.10, .17, .36], rosie: { at: [4.05, 0, 28.1], yaw: 196, step: .3, v: 1.2, wind: 1, sway: [-.05, .03, .12], light: [[-2.2, .6, 4], 11, 0xffd9a0], pose: { at: [-2.6, 1.5, -6], k: .8, smile: .6, brow: .4, blink: 0, hands: { L: strap } } } },
  cam: { f: 1.6, close: .05, hand: 0, keys: [{ t: 0, p: [4.1, 1.35, 26.0], look: [4.82, 1.42, 30], mm: 24, focus: 2.3 }] }, cuts: undefined,
};
