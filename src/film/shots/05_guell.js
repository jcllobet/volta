// Park Guell: along the winding bench, a hand's breadth off the broken tiles, and all the city down to the sea behind it.
// The bench is written in metres from the park's own origin; TOP is the height of the terrace above the sea.
const TOP = 130.9 + 17.55, at = (x, z, y) => [-1415 + x, TOP + y, -2942 + z];
const who = (id, x, z, yaw, o) => ({ who: id, at: [-1415 + x, -2942 + z], sea: TOP, yaw, ...o });
export default {
  id: 'guell', file: '05_guell', beats: 4, time: [[0, 'late']], sun: { az: 258, el: 20 }, take: 7, sea: 1, haze: .8, marks: { reach: 4200 }, centre: [-1440, -2990],
  build: [['folk', [
    who('tourist_man', -30.6, -36.5, 128, { R: 'film', has: ['phone'] }), who('tourist_woman', -31.6, -35.6, 134, { L: 'point' }), who('dad', -41, -36.2, 160, {}), who('teen', -42, -35.6, 172, { R: 'film', has: ['phone'] }), who('old_woman', -46, -47, 60, { v: .7 }), who('old_man', -46.7, -46.2, 60, { v: .7 }), who('student_f', -52, -40, 100, { v: 1.1 }), who('shopper_woman', -21.4, -45.2, 126, { R: 'film', has: ['phone'] }), who('linen_woman', -18.6, -43.4, 138, { L: 'point' }), who('polo_man', -18.0, -42.6, 150, { R: 'hip' }), who('student_m', -14.2, -37.6, 118, { R: 'arm' }), who('waiter', -22.5, -52.5, 300, { v: .9, wear: { top: 0x2f6f8f, bottom: 0x2b2d33 } })]], ['grade', { con: 1.42, sat: 1.16, cool: 1.2, warm: .7, bloom: .05, key: .62 }], ['prune', [[-1427, -2988, 14], [-1412, -2968, 16], [-1395, -2985, 22], [-1400, -3010, 18]]]],
  cam: { f: 4, fine: 2, close: .04, hand: .08, keys: [
    { t: 0, p: at(-28.9, -61, 1.5), look: at(-22, -48, 1.15), mm: 24, focus: 3 },
    { t: 1.2, p: at(-28.6, -53, 1.55), look: at(-19, -42, 1.2), mm: 24, focus: 3 },
    { t: 2.4, p: at(-28.6, -46, 1.75), look: at(-10, -33.5, 1.35), mm: 28, focus: 8 }], ends: [1, .3] },
};
