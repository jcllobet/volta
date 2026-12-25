// The pigeon's flight: over the roofs, between the towers of the Sagrada Familia, down a street with its own eyes, a churro out of a hand, one drop, a bald head, and Columbus.
// Each piece is a flight of its own on the story's clock (from second 0, 10, 20, 30, 40); the cuts lead from one to the next, and every one of them falls on the beat.
// The street is Consell de Cent, bearing 225, straight into the low sun. s: metres down it, o: to the right.
const st = (s, o = 0) => [-352 - .7071 * s - .7071 * o, -461 + .7071 * s - .7071 * o], up = (s, o, y) => { const [x, z] = st(s, o); return [x, y, z]; }, B = .6, HEAD = [649.69, 57.075, 1242.56];
const EATER = st(32.4, -.05), BALD = st(96, .2), SPLAT = 7 * B, SNAP = 5 * B, LAND = 9 * B, E0 = 8.4 * B;
// people on both sides of the street, out for the evening
const WHO = ['tourist_woman', 'office_man', 'student_f', 'dad', 'shopper_woman', 'old_man', 'student_m', 'hijab_woman', 'suit_man', 'office_woman'], walkers = Array.from({ length: 34 }, (_, i) => { const back = i % 3 === 0, s = 4 + i * 3.9 + (i * 7 % 5) * .6, side = i % 2 ? 1 : -1; return { who: WHO[i * 7 % 10], pal: i, at: st(s, side * (3.1 + (i * 11 % 7) * .42)), yaw: back ? 45 : 225, v: .9 + (i * 3 % 5) * .1 }; });
export default {
  id: 'pigeon', file: '12_pigeon', beats: 10, time: [[0, 'gold']], sun: { az: 226, el: 11 }, ev: [[0, .1], [1.19, .1], [1.2, .5], [1.79, .5], [1.8, .5], [2.99, .5], [3, .85], [3.59, .85], [3.6, .5], [4.19, .5], [4.2, -.45], [5.03, -.45], [5.04, 0], [6, 0]], take: 3, clear: false, centre: st(50), traffic: .5, dogs: 0, haze: .9,
  empty: [[...st(33), 5, 'people', 1], [...st(96), 7, 'people', 1]],
  build: [['grade', { con: [[0, 1.6], [2.98, 1.6], [3, 1.45], [5.03, 1.45], [5.04, 1.6]], sat: [[0, 1.16], [2.98, 1.16], [3, .92], [5.03, .92], [5.04, 1.14]], cool: 1.4, warm: [[0, .9], [2.98, .9], [3, .4], [5.03, .4], [5.04, .9]], bloom: .05, key: [[0, .4], [1.19, .4], [1.2, .62], [1.79, .62], [1.8, .4], [5.03, .4], [5.04, .52]] }], ['folk', walkers], ['prune', Array.from({ length: 16 }, (_, i) => [...st(-14 + i * 11), 9])], ['players', [
    { id: 'eng-pol', seed: 6, at: EATER, yaw: 45, look: [[0, up(28, -.6, 1.35)], [SNAP + .1, up(32, .4, 1.55)], [SNAP + .34, up(44, 1.5, 6)]], R: [[0, 'bite'], [SNAP + .02, 'empty']], L: [[0, 'hang'], [SNAP + .3, 'open']], holds: { thing: 'churros', side: 'R', to: SNAP, size: 1.5 }, brow: [[SNAP, .1], [SNAP + .12, 1.1]], smile: [[0, .4], [SNAP, .4], [SNAP + .15, 0]], squint: 0, blink: [SNAP + .16], jaw: [[0, .1], [SNAP - .02, .55], [SNAP + .12, .75], [SNAP + .6, .3]] },
    { id: 'film-calb', seed: 9, at: BALD, yaw: 225, look: [[0, up(140, 3, 2.2)], [SPLAT + .16, up(97.2, .3, 2.6)], [SPLAT + .62, up(100, 1.2, 1.5)]], R: [[0, 'hang']], L: [[0, 'hang']], smile: [[0, .75], [SPLAT, .75], [SPLAT + .1, -.2]], brow: [[0, .3], [SPLAT + .02, .3], [SPLAT + .12, 1.1]], squint: [[0, .25], [SPLAT, .3], [SPLAT + .05, 1], [SPLAT + .16, 0]], press: [[SPLAT, 0], [SPLAT + .3, .8]], blink: [SPLAT + .02], nod: [[0, -.04], [SPLAT, -.04], [SPLAT + .05, .16], [SPLAT + .2, 0]], splash: SPLAT }]],
    ['drop', { from: [...up(77.3, .2, 41.2)], to: [BALD[0], 1.86 + 26.3, BALD[1]], t0: 6 * B + .04, t1: SPLAT, size: .065 /* seen from the bird's height */ }]],
  lead: { who: 'pigeon', sea: 1, rate: 6.6, size: [[39.9, 1], [39.99, 1.55]], /* on a head of over a metre he would be a speck */ food: [[0, 0], [21.2, 0], [21.201, 1], [30.5, 1], [30.6, 0]],
    flap: [[0, .9], [.5, .9], [.8, .35], [1.2, .6], [10, .8], [10.25, .15], [10.6, .1], [20, .1], [21.1, .5], [21.3, 1], [21.8, 1], [30, .5], [30.6, .3], [40, .5], [40.12, 1], [40.34, 1], [40.42, 0]], fold: [[10, 0], [10.3, .25], [10.6, .1], [20, .5], [20.8, .3], [21.1, 0], [30, 0]], brake: [[21, 0], [21.2, .6], [21.4, 0], [40, .3], [40.12, 1], [40.3, 1], [40.4, 0]], fan: [[21, 0], [21.2, .7], [21.5, .2], [40, .4], [40.15, 1], [40.42, 0]], sits: [[40, 0], [40.36, 0], [40.361, 1]], watch: [[40.3, [0, 0]], [40.5, [0, .1]], [40.62, [-.9, .05]], [41.5, [-.9, .05]]], tall: [[40.4, 0], [40.6, 1]],
    ways: [
      { air: [[0, [414, 86, -1420]], [.6, [401, 93, -1440]], [1.2, [394, 98, -1463]]] },
      { air: [[10, [394, 101, -1812]], [10.3, [386, 104, -1829]], [10.6, [385, 107, -1847]], [10.9, [391, 110, -1862]]] },
      { ground: 1, air: [[20, up(0, -2.5, 11)], [20.45, up(12, -1.2, 5.6)], [20.9, up(24, -.4, 2.3)], [21.2, up(31.75, -.24, 1.5)], [21.42, up(35.6, .7, 2.7)], [21.8, up(44, 1.8, 5.6)]] },
      { ground: 1, air: [[30, up(76, .2, 15)], [30.6, up(86, .0, 17)]] },
      { air: [[40, [642.2, 60.4, 1252.2]], [40.16, [646.4, 58.2, 1246.4]], [40.36, HEAD], [41.5, HEAD]], nose: [[40, 32], [40.2, 40], [40.34, 96], [41.5, 96]], tilt: [[40, -8], [40.16, 34], [40.3, 22], [40.4, 0]] }] },
  words: [{ t: SPLAT + .04, len: .79, kind: 'points', text: '+250', at: [.66, .34] }, { t: LAND + .06, len: .6, kind: 'combo', text: 'COLOM SOBRE COLOM', at: [.62, .17], hold: 1 }],
  cam: { sea: 1, f: 0, close: .06, hand: .3, bank: .8, keys: [{ t: 0, on: 'lead', p: [.22, .36, -1.02], look: [-.25, .14, 5], mm: 24 }, { t: 1.2, on: 'lead', p: [-.1, .27, -.92], look: [0, .1, 5], mm: 24 }] },
  cuts: [
    { t: 2 * B, from: 10, cam: { sea: 1, f: 0, close: .06, hand: .4, bank: 1.1, keys: [{ t: 0, on: 'lead', p: [.3, .12, -1.0], look: [-.1, 1.75, 5], mm: 18 }, { t: .6, on: 'lead', p: [-.2, .06, -.85], look: [.1, 1.9, 5], mm: 18 }] } },
    { t: 3 * B, from: 20, cam: { f: 0, close: .012, hand: .5, bank: .9, keys: [{ t: 0, on: 'bars', p: [0, .05, .02], look: [0, .02, 3], mm: 17 }, { t: 1.2, on: 'bars', p: [0, .05, .02], look: [0, .04, 3], mm: 17 }] } },
    { t: 5 * B, from: 21.2, cam: { f: 2.8, fine: 2, close: .05, hand: .6, keys: [{ t: 0, p: up(30.5, 1.15, 1.42), look: up(32.3, .02, 1.56), mm: 33 }, { t: .6, p: up(30.4, 1.15, 1.42), look: up(32.5, .1, 1.66), mm: 33 }] } },
    { t: 6 * B, from: 30, cam: { f: 0, close: .05, hand: .3, keys: [{ t: 0, on: 'lead', p: [.62, .95, -.50], look: [.30, -4, 3.7], mm: 28 }, { t: .6, on: 'lead', p: [.50, .85, -.35], look: [.20, -4, 3.0], mm: 30 }] } },
    { t: 7 * B, cam: { f: 2.8, fine: 2, close: .05, hand: .5, keys: [{ t: 0, p: up(97.75, .55, 1.52), look: up(96, .12, 1.66), mm: 42 }, { t: .84, p: up(97.6, .5, 1.52), look: up(96, .12, 1.68), mm: 42 }] } },
    { t: E0, from: 40, cam: { sea: 1, f: 8, close: .05, hand: .3, keys: [{ t: 0, p: [643.4, 57.25, 1248.6], look: [650.25, 56.55, 1242.6], mm: 50 }, { t: .96, p: [643.8, 57.25, 1248.1], look: [650.2, 56.6, 1242.6], mm: 50 }] } },
  ],
};
