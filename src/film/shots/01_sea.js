// Dawn. Low and fast over the water, a gull across the lens, past the sail of the W, over the masts of the Barceloneta; then up, until the grid of the Eixample opens, and at the end the Sagrada Familia stands far off in the first sun.
const SEA = -1.7, boat = (x, z, yaw, id = 'sailing_boat', scale = 1) => [id, [x, z], yaw, { y: SEA, scale }];
export default {
  id: 'sea', file: '01_sea', beats: 10, time: [[0, 'dawn']], sun: { az: 110, el: 7 }, ev: .25, take: 3, sea: 1, haze: .6, cells: { reach: 3600, max: 150 },
  dress: [boat(2030, 2352, 300), boat(1960, 2290, 322), boat(2120, 2300, 285), boat(1905, 2195, 330), boat(2175, 2445, 310), boat(1975, 2070, 292), boat(980, 1010, 335, 'harbour_boat')],
  build: [['grade', { con: 1.62, sat: 1.16, cool: 1.2, warm: .8, bloom: .06, key: [[0, .4], [3, .46], [6, .6]] }], ['gulls', [[2114, 3.6, 2468, 268, 10, .3], [2066, 5.4, 2424, 285, 9, -.2], [1930, 13, 2170, 300, 9, .2], [1880, 18, 2130, 310, 8, 0], [1800, 24, 2020, 330, 8, .1]]]],
  cam: { f: 0, fine: 2, hand: .12, keys: [
    { t: 0, p: [2160, 2.4, 2520], look: [1720, 44, 2000], mm: 24, roll: -3 },
    { t: 1.6, p: [1858, 13, 2062], look: [1300, 56, 1640], mm: 24, roll: 5 },
    { t: 3.1, p: [905, 62, 1410], look: [560, 62, 1160], mm: 26, roll: 2 },
    { t: 4, p: [745, 78, 1290], look: [480, 60, 700], mm: 26, roll: -4 },
    { t: 6, p: [345, 330, -640], look: [372, 105, -1850], mm: 34, roll: 0 }], ends: [1, .15] },
};
