// The Sagrada Familia: straight up a bell tower of the Nativity front in raking morning light, round its tip, and there is the cross of Jesus with the sun behind it on the last beat.
// Heights are above the sea: the floor of the temple lies at 35 m, the middle of the cross at 203 m.
export default {
  id: 'sagrada', file: '03_sagrada', beats: 6, time: [[0, 'dawn']], sun: { az: 92, el: 12, amb: 1.7 }, ev: [[0, .7], [1.2, .6], [1.9, .1]], take: 2, haze: .8, sea: 1,
  build: [['grade', { con: 1.38, sat: 1.15, cool: 1.2, warm: .8, bloom: .06, key: [[0, .76], [1.4, .6], [2.2, .4]] }]],
  cam: { f: 0, hand: .1, keys: [
    { t: 0, p: [388, 40, -1897], look: [384, 84, -1864], mm: 26, roll: 4 },
    { t: .85, p: [389, 104, -1901], look: [378, 138, -1860], mm: 26 },
    { t: 1.6, p: [345, 180, -1901], look: [363, 194, -1843], mm: 30, roll: -3 },
    { t: 2.15, p: [293, 193, -1851], look: [363.8, 201, -1842.8], mm: 46, roll: 0 }], ends: [1, .1] },
};
