// No brakes. Down the ramp at the edge of the Carmel, the wheel goes over the lens, the bike leaves the ground; the coat flies off, straight into the lens, before anyone can see who wore it.
// The hill and its slopes are joined later: until then the ramp stands in the air over the Eixample, and the rider's way is written in metres, not taken from the ground.
export default {
  id: 'leap', file: '15_leap', beats: 5, time: [[0, 'lit']], take: 1, traffic: 0, haze: .5, lights: 1.6, centre: [60, -1240], clear: false,
  build: [['grade', { con: 1.6, sat: 1.18, cool: 1, warm: .5, bloom: .08, key: .27 }], ['heaven', { low: 0x6e4438, band: 0x2c3158, high: 0x0a1330, k: .6, moon: { az: 22, el: 9, r: 2.1, k: .9 }, stars: 1.4 }], ['ramp', { from: [-6, 121.6, -1150], to: [1.6, 119.0, -1171], wide: 3 }], ['trail', { from: 1.35, to: 3, rate: 1300, k: .8 }]],
  lead: { who: 'hidden', off: 2.52, wind: 1.1, air: [[-.6, [-9.4, 122.9, -1141]], [.3, [-4.9, 121.35, -1153]], [.75, [-1.9, 120.35, -1161.4]], [1.2, [1.5, 119.75, -1170.8]], [1.5, [4.2, 120.7, -1178]], [2.0, [9.4, 123.6, -1189]], [3.1, [22, 131, -1212]]], smile: 1, tray: ['parcel', 'pigeon'], cadence: 9 },
  key: { p: [-3.2, 3.4, -2.2], at: [0, 1.2, 0], k: [[0, 6], [1.4, 14], [3, 22]], c: 0xbfd0ff, angle: .7, reach: 16 },
  cam: { f: 5.6, close: .05, keys: [{ t: 0, p: [1.75, 119.32, -1172.6], look: [-4.6, 121.9, -1154], mm: 20 }, { t: 1.0, p: [1.75, 119.32, -1172.6], look: [.6, 121.0, -1168], mm: 20 }] },
  cuts: [{ t: 1.2, cam: { f: 5.6, close: .05, keys: [{ t: 0, on: 'lead', p: [-4.6, .5, 2.2], look: [0, 1.15, -.2], mm: 26 }, { t: 1.05, on: 'lead', p: [-5.0, .9, 1.7], look: [0, 1.3, -.4], mm: 26 }] } },
    { t: 2.1, cam: { f: 4, close: .05, keys: [{ t: 0, on: 'lead', p: [.35, 1.75, -4.3], look: [.05, 1.35, 0], mm: 32, focus: 4 }, { t: .9, on: 'lead', p: [.35, 2.15, -3.9], look: [.15, 1.75, 0], mm: 32, focus: 2 }] } }],
};
