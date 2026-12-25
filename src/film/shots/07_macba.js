// A whole turn over the three steps of the MACBA, from below and very wide: he comes off the plinth over our heads, the turn takes one slow beat, he lands beside the lens. A skater forgets what he is holding.
// s: metres out from the front of the museum into the square (bearing 142), u: to the right as one looks at it. Heights are true ones (sea: 1): the paving lies at 12.9 by the steps and 12.8 by the lens.
const A = 142 * Math.PI / 180, ORIGIN = [-249, 441.12], at = (s, u) => [ORIGIN[0] + Math.sin(A) * s - Math.cos(A) * u, ORIGIN[1] - Math.cos(A) * s - Math.sin(A) * u], up = (s, u, y) => { const [x, z] = at(s, u); return [x, y, z]; }, PLINTH = 13.76, DROP = 1.2;
const both = { L: 'cheer', R: 'cheer' }, P = (who, s, u, yaw, x) => ({ who, at: at(s, u), yaw, see: t => at(2.5 + 7 * t, -.4), ...x });
export default {
  id: 'macba', file: '07_macba', beats: 4, sea: 1, time: [[0, 'late']], sun: { az: 206, el: 24 }, ev: .3, take: 4, clear: false, traffic: .4, empty: [[...at(10, 0), 14, 'people', 1]],
  build: [['grade', { con: 1.52, sat: 1.12, cool: 1.3, warm: .6, bloom: .04, key: .48 }], ['macba', { at: ORIGIN, bearing: 142 }],
    ['folk', [P('skater', 10.2, 3.5, 300, { has: t => t < DROP ? ['skateboard'] : [], R: t => t < DROP ? 'arm' : 'head', L: t => t < DROP + .12 ? 'hip' : 'head', lean: -.05 }), P('teen', 9.8, 5.0, 285, { ...both }), P('student_f', 10.6, 6.3, 280, { R: 'film', has: ['phone'] }), P('skater', 9.6, -4.6, 60, { pal: 1, ...both }), P('student_m', 10.4, -5.9, 70, { R: 'clap', L: 'clap' }), P('linen_woman', 9.9, -7.3, 75, { R: 'up' }), P('tourist_man', 10.8, 8.2, 280, { R: 'film', has: ['phone'] }), P('office_woman', 10.2, -9.2, 75, { L: 'arm' })]],
    ['slip', { from: (([x, z]) => [x, .74, z])(at(10.45, 3.2)), t: DROP, way: 160, roll: 1.5 }]],
  lead: { who: 'hidden', tray: ['parcel'], wind: .6, cadence: 0, sea: 1,
    air: [[-.2, up(1.2, -1, PLINTH)], [0, up(2.6, -.9, PLINTH)], [.32, up(5.6, -.7, PLINTH + .05)], [.6, up(7.5, -.5, 14.74)], [.9, up(8.7, -.4, 15.17)], [1.2, up(10, -.3, 15.01)], [1.44, up(11.8, -.2, 14.04)], [1.62, up(13.3, -.1, 12.85)], [2, up(16.4, .1, 12.79)], [2.4, up(19.4, .3, 12.74)]],
    nose: [[0, 142], [.36, 142], [.6, 190], [1.2, 430], [1.5, 502], [2.4, 502]], tilt: [[0, 0], [.2, 2], [.36, 18], [.7, 8], [1.2, -3], [1.5, 7], [1.64, 0], [2.4, 0]], lean: [[.36, 0], [.7, .16], [1.2, .14], [1.5, 0]] },
  words: [{ t: .72, len: 1.68, kind: 'combo', text: 'ELS TRES GRAONS', times: 4, at: [.25, .82], hold: 1 }, { t: .6, len: .6, kind: 'points', text: '360', at: [.72, .3] }],
  cam: { f: 0, close: .05, hand: .35, keys: [{ t: 0, p: up(12.9, 1.7, 13.01), look: up(2.8, -.9, 14.55), mm: 44 }, { t: .6, p: up(12.9, 1.7, 12.99), look: up(6, -.2, 15.29), mm: 17 }, { t: 1.3, p: up(12.9, 1.7, 12.99), look: up(6, .2, 15.0), mm: 16 }, { t: 1.95, p: up(12.9, 1.7, 12.99), look: up(8.6, 3.0, 13.62), mm: 21 }, { t: 2.4, p: up(12.9, 1.7, 12.99), look: up(8.6, 3.05, 13.58), mm: 22 }] },
};
