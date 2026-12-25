// The fall: from 400 metres over the Passeig de Gracia down between its roofs, to a Bicing station, and dead still at a gloved hand on the handlebar. On the fourth beat the lock clicks, the lamp turns green, and the bike rolls back out of its dock.
const B = [-555.44, -696.02], YAW = .82, on = (ahead, right = 0) => [B[0] + Math.sin(YAW) * ahead + Math.cos(YAW) * right, B[1] - Math.cos(YAW) * ahead + Math.sin(YAW) * right];
export default {
  id: 'fall', file: '07_fall', beats: 5, time: [[0, 'late']], sun: { az: 122, el: 24 }, ev: [[0, .1], [1.1, .15], [1.7, .5]], take: 8, haze: .7, free: B, lock: 2.4, cells: { reach: 1500 }, clear: false,
  build: [['grade', { con: 1.46, sat: 1.1, cool: 1.2, warm: .7, bloom: .05, key: [[0, .46], [1.5, .46], [1.9, .56]] }], ['prune', [[...on(3, 3), 9], [...on(12, 12), 11], [...on(20, 26), 12], [...on(6, -7), 6]]]],
  lead: { who: 'hidden', ride: { pts: [on(-9), on(-4), on(0), on(1)], speed: [[0, 0], [2.42, 0], [2.7, -.55], [3, -.7]], start: 9 }, tray: ['parcel', 'pigeon'], wind: .1, coast: 0 },
  key: { p: [2.2, 2.6, -1.2], at: [.2, 1, .3], k: [[0, 0], [1.4, 0], [1.8, 26]], c: 0xffd9ae, angle: .5, reach: 9 },
  cam: { f: 4, fine: 2, close: .05, log: 1, hand: .12, keys: [
    { t: 0, p: [-395, 420, -548], look: [-548, 0, -690], mm: 24, focus: 400, roll: -8 },
    { t: .95, p: [-498, 118, -640], look: [-552, 0, -693], mm: 24, focus: 120, roll: 6 },
    { t: 1.5, p: [-546, 9, -688], look: [-555, .9, -696], mm: 26, focus: 9, roll: 2 },
    { t: 1.8, on: 'lead', p: [.80, 1.62, .66], look: [.14, .96, .26], mm: 28, focus: .85, roll: 0, stop: 1 },
    { t: 3, on: 'lead', p: [.74, 1.56, .62], look: [.15, .97, .25], mm: 30, focus: .8, roll: 0 }], ends: [1, 0] },
};
