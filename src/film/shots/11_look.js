// The best joke: the pigeon in the tray looks about, looks up at who is riding, and stands like stone. It blinks once, to be sure. Then it leaves.
// He rides towards the Arc de Triomf and the low sun, so the feathers are rimmed with light and the arch is only a glow behind. s: metres from the arch down the promenade, o: to the right of it as seen from the arch.
const A = 139 * Math.PI / 180, at = (s, o) => [887 + Math.sin(A) * s + Math.cos(A) * o, -455 - Math.cos(A) * s + Math.sin(A) * o], FREEZE = .6, BLINK = .9, OFF = 1.2;
export default {
  id: 'look', file: '11_look', beats: 3, time: [[0, 'gold']], sun: { az: 322, el: 19 }, take: 5, near: 1, traffic: .6,
  build: [['grade', { con: 1.6, sat: 1.12, cool: 1.2, warm: .9, bloom: .06, key: .3 }], ['tray', {
    yaw: 128, yawTo: 60, side: .01, up: OFF, away: [.9, 2.6, .5], sits: [[0, 1], [OFF + .02, 1], [OFF + .021, 0]], flap: [[0, 0], [OFF, 0], [OFF + .04, 1]], rate: 8.5, fan: [[OFF, 0], [OFF + .1, .8]], brake: [[OFF, 0], [OFF + .1, .6]],
    watch: [[0, [-.55, -.18]], [.14, [-.55, -.18]], [.2, [.05, -.25]], [.33, [.05, -.25]], [.42, [.80, .34]], [OFF, [.80, .34]], [OFF + .1, [.2, .2]]], tall: [[0, 0], [.40, 0], [FREEZE, .7], [OFF - .08, .8], [OFF, .2]], bow: [[0, 0], [OFF - .12, 0], [OFF, 1], [OFF + .1, 0]], blink: [[0, 0], [BLINK, 0], [BLINK + .07, 1], [BLINK + .11, 1], [BLINK + .2, 0]] }]],
  lead: { who: 'hidden', ride: { pts: [at(150, 1), at(120, 1.5), at(90, 1.8), at(40, 1)], speed: 3.4, start: 38 }, coast: .3, tray: ['parcel'], wind: .15 },
  key: { p: [1.7, 2.3, -.9], at: [0, 1.1, .5], k: 16, c: 0xffe6cc, angle: .35, reach: 6 },
  cam: { f: 2.8, fine: 4, close: .05, hand: .25, keys: [{ t: 0, on: 'lead', p: [.70, 1.315, -.36], look: [.0, 1.222, .50], mm: 80 }, { t: 1.8, on: 'lead', p: [.67, 1.315, -.32], look: [.0, 1.232, .50], mm: 80 }] },
};
