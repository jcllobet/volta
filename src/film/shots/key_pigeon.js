// Key art, PIGEON: from just behind and above the bird, wings wide, over the roofs towards the Sagrada Familia in the last sun.
export default {
  id: 'key_pigeon', file: 'key_pigeon', beats: 2, sea: 1, time: [[0, 'gold']], sun: { az: 226, el: 11 }, take: 3, clear: false, dogs: 0, haze: .5, centre: [352, -1500],
  build: [['grade', { con: 1.6, sat: 1.25, cool: 1.5, warm: .9, bloom: .06, key: .42 }]],
  lead: { who: 'pigeon', sea: 1, rate: 6.6, flap: .35, ways: [{ air: [[0, [414, 86, -1420]], [.6, [401, 93, -1440]], [1.2, [394, 98, -1463]]] }] },
  cam: { sea: 1, f: 0, close: .06, hand: 0, bank: .5, keys: [{ t: 0, on: 'lead', p: [.22, .36, -1.02], look: [-.55, .24, 5], mm: 24 }] },
};
