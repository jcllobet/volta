// PROTOTYPE, proposal 2a: seven parcels on a string behind the Bicing. `still opt_2a@4.8`.
import flight from './16_flight.js';
const T = 4.8;
export default { ...flight, id: 'opt_2a', file: 'opt_2a', beats: 9, cuts: [], ev: 0,
  build: [...flight.build.filter(b => b[0] !== 'trail'), ['trail', { from: 2.1, to: 5.4, rate: 1500, k: .8, size: .028, way: 1, with: [-30, 5, 12], spread: .34, seen: [3, 6] }],
    ['string', { kit: '2a', t: T, way: [[0, .735, -.90], [.10, .42, -1.45], [.46, .04, -2.15], [1.0, -.26, -2.9], [1.5, -.38, -3.7], [1.7, -.26, -4.5], [1.55, .04, -5.25], [1.3, .30, -5.75]], bulb: .17, glow: 1.5, halo: .26, big: 1.25, lit: .2, moon: [[279, 30, .45, 0xb8ccff]], lamps: [[[2.9, 2.4, -1.2], 4.5, 0xffdcb4], [[3.6, 2.2, -4.2], 4, 0xffd0a0]] }]],
  cam: { f: 0, hand: 0, close: .05, keys: [{ t: 0, on: 'lead', p: [5.2, 1.05, -.25], look: [0, .30, -2.38], mm: 23.5 }] } };
