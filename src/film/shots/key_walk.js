// Key art, WALK: the yellow platform of Urquinaona, the red train rushing in, and Rosie about to walk on.
import metro from './12b_metro.js';
const TRAIN = metro.play.train.in, HALL = metro.play.parts[2][0];
export default {
  ...metro, id: 'key_walk', file: 'key_walk', cuts: undefined, words: undefined, ev: -.05,
  cam: { f: 0, close: .05, hand: 0, keys: [{ t: 0, p: [3.2, 1.35, 24.6], look: [2.0, 1.5, 46], mm: 24 }] },
};
