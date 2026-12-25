// Key art, PIGEON: from just behind and above the bird, wings wide, low over the roofs towards the Sagrada Familia in the last sun.
const AZ = 250, EL = 10, r = Math.PI / 180, SUN = [Math.sin(AZ * r) * Math.cos(EL * r), Math.sin(EL * r), -Math.cos(AZ * r) * Math.cos(EL * r)];
const way = (t, x, y, z, yaw) => ({ air: [-1, 0, 1].map(i => [t + i, [x + Math.sin(yaw * r) * 15 * i, y, z - Math.cos(yaw * r) * 15 * i]]) });
export default {
  id: 'key_pigeon', file: 'key_pigeon', beats: 2, sea: 1, time: [[0, 'afternoon']], sun: { az: AZ, el: EL, sun: 0xffa45a, si: 4.8, hor: 0xe3b9a4, glow: 0xffa468, zen: 0x2f5fa8, pg: [.55, .6, .78], eg: .8, exp: 1, fog: .00036, night: .1 }, take: 3, ev: .1, halation: .15, grain: 0, clear: false, dogs: 0, haze: .5, centre: [352, -1500],
  build: [['terraces', [['washing', 369.5, 55.5, -1514.5, 40, 1], ['tank', 362, 55.7, -1509, 40], ['washing', 397, 56.2, -1550, 40, 4], ['parasol', 402.5, 56, -1545.5, 40], ['washing', 324, 57.1, -1521, 40, 7], ['tank', 330, 57, -1517, 40], ['washing', 351, 57.9, -1580, 40, 9], ['washing', 413, 56.6, -1572, 40, 12], ['tank', 408, 56.6, -1573, 40], ['washing', 331, 57.4, -1546, 40, 15]]], ['grade', { con: 1.72, sat: 1.38, cool: 1.5, warm: .9, bloom: .06, key: .42 }], ['birds', [{ at: [388, 86, -1492], yaw: -20, flap: .9, beat: .1 }]]],
  lead: { who: 'pigeon', sea: 1, rate: 6.6, flap: .45, fan: .32, watch: [[0, [-.9, .1]]], plumes: { sun: SUN, k: 1.7, sheen: .22, tint: 0xe0e4f6 }, ways: [way(0, 396, 80, -1475, -10)] },
  cam: { sea: 1, f: 0, close: .06, hand: 0, bank: .6, keys: [{ t: 0, on: 'lead', p: [.06, .215, -.74], look: [-.58, .035, 1.6], mm: 19.5 }] },
};
