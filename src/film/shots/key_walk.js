// Key art, WALK: the yellow platform of Urquinaona, the red train rushing in, and Rosie about to walk on.
import metro from './12b_metro.js';
const V_ = [[3.2, [4.6, 1.25, 25.3], [3.3, 1.45, 33], 22], [3.2, [4.4, .7, 25.6], [3.4, 1.5, 33], 20], [3.3, [3.6, 1.5, 25.0], [3.4, 1.4, 33], 24], [3.1, [4.9, 1.6, 26.0], [3.2, 1.35, 33], 20], [3.2, [2.2, 1.3, 25.6], [3.3, 1.35, 30], 24], [3.3, [5.1, 1.2, 26.3], [2.5, 1.35, 31], 18]];
export default {
  ...metro, id: 'key_walk', file: 'key_walk', words: undefined, ev: -.35, play: { ...metro.play, parts: [[0, 'platform']], rosie: { at: [3.6, 0, 28], yaw: 215, step: .25, v: 1.2, wind: .8, light: [[-2.5, 1.6, 4], 3], pose: { at: [-2.5, 1.7, -6], k: .8, smile: .5 } } },
  cam: { f: 0, close: .05, hand: 0, keys: [{ t: 0, p: V_[0][1], look: V_[0][2], mm: V_[0][3] }] },
  cuts: V_.slice(1).map(([from, p, look, mm], i) => ({ t: 3.3 + i * .1, cam: { f: 0, close: .05, hand: 0, keys: [{ t: 0, p, look, mm }] } })),
};
