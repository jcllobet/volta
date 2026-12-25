// Casa Batllo: from the pavement on the other side of the Passeig de Gracia, and on the beat the lens jumps to the dragon's back.
const at = (out, right, y) => [-421 + .7295 * out - .684 * right, y, -521 - .684 * out - .7295 * right]; // metres out of the front, to the right along it, up
export default {
  id: 'batllo', file: '03_batllo', beats: 3, time: [[0, 'late']], sun: { az: 86, el: 22 }, take: 4, haze: .7,
  build: [['grade', { con: 1.55, sat: 1.1, cool: 1.2, warm: .8, bloom: .05, key: .36 }], ['prune', [[...at(12, 0, 0).filter((_, i) => i !== 1), 15], [...at(26, 3, 0).filter((_, i) => i !== 1), 13]]]],
  cam: { f: 0, fine: 2, hand: .35, snap: [[.12, 84, .3]], keys: [{ t: 0, p: at(41, 8, 1.7), look: at(0, 0, 13), mm: 22 }, { t: .12, p: at(41, 8, 1.7), look: at(0, 0, 13), mm: 22 }, { t: .42, p: at(41, 8, 1.7), look: at(-2, -1, 25.6), mm: 22 }, { t: .56, p: at(40.9, 7.9, 1.7), look: at(-2, -1, 25.7), mm: 22 }, { t: 1.8, p: at(39.6, 6.5, 1.75), look: at(-2, 0, 26.2), mm: 23 }] },
};
