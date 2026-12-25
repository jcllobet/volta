// Key art, PIGEON: from just behind and above the bird, wings wide, low over the roofs towards the Sagrada Familia in the last sun.
const V_ = [[[-.40, .26, -.72], [-.30, .16, 1.6], 21], [[-.30, .30, -.66], [-.36, .16, 1.6], 19], [[-.52, .22, -.55], [-.26, .13, 1.2], 20], [[-.36, .16, -.74], [-.32, .22, 1.6], 21]];
export default {
  id: 'key_pigeon', file: 'key_pigeon', beats: 2, sea: 1, time: [[0, 'gold']], sun: { az: 222, el: 10, hor: 0xc7b2b8, glow: 0xd98a5a, zen: 0x2f5fa8, pg: [.62, .8, 1.12], fog: .0003 }, take: 3, clear: false, dogs: 0, haze: .5, centre: [352, -1500],
  build: [['grade', { con: 1.6, sat: 1.3, cool: 1.5, warm: .8, bloom: .06, key: .42 }], ['birds', [{ at: [392, 82, -1462], yaw: -30, flap: .9, beat: .1 }]]],
  lead: { who: 'pigeon', sea: 1, rate: 6.6, flap: .35, watch: [[0, [-.5, 0]]], ways: [{ air: [[0, [414, 78, -1410]], [.6, [406, 78, -1426]], [1.2, [399, 78, -1442]]] }] },
  cam: { sea: 1, f: 0, close: .06, hand: 0, bank: .5, keys: [{ t: 0, on: 'lead', p: V_[0][0], look: V_[0][1], mm: V_[0][2] }] },
  cuts: V_.slice(1).map(([p, look, mm], i) => ({ t: .8 + i * .1, cam: { sea: 1, f: 0, close: .06, hand: 0, bank: .5, keys: [{ t: 0, on: 'lead', p, look, mm }] } })),
};
