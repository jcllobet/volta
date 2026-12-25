// The trains that run in December 2026, a page of facts for each. Metres; heights above the rail; z along the car, its front at -z.
// Measures: ca.wikipedia.org (material rodant del metro de Barcelona, Sèrie 112, 113, 114, 115, 213 de FGC) and trenscat.cat; what is only read off photographs is marked "seen".
const RED = 0xd01f26, WHITE = 0xe9e9e6, COAL = 0x24272b, BLACK = 0x101214;
/** Side of the car from the sill up to the middle of the roof: [half width, height] */
const curved = (w, top) => [[w - .055, .98], [w - .012, 1.35], [w, 1.75], [w, 2.2], [w - .03, 2.7], [w - .085, 3.12], [w - .15, 3.28], [w - .33, top - .1], [w - .72, top - .02], [0, top]];
const upright = (w, top) => [[w - .03, .98], [w, 1.12], [w, 2], [w - .004, 2.6], [w - .035, 3.16], [w - .1, 3.27], [w - .36, top - .06], [w - .8, top - .01], [0, top]];

export const SERIES = {
  9000: {
    id: '9000', op: 'tmb', lines: ['L2', 'L4', 'L9N', 'L9S', 'L10N', 'L10S'], maker: 'Alstom, 2006', cars: ['cab', 'mid', 'mid', 'mid', 'cab'], pitch: { cab: 17.65, mid: 16.95 }, gap: .62, w: 1.355, floor: 1.1, top: 3.56, profile: curved(1.355, 3.56),
    door: { wide: 1.3, high: 1.96, at: { cab: [-5.05, -.95, 3.15, 7.2], mid: [-6.35, -2.1, 2.1, 6.35] }, color: RED, pane: [.36, 1.72, 2.86], text: true }, window: { y: [1.93, 2.92], frame: .17, color: BLACK, at: 'bays', wide: 2.18, r: .07 },
    white: WHITE, roof: 0x8f1b20, band: { y: [3.12, 3.3], color: RED }, sill: COAL, front: 'slope', cab: 2.42, panto: true, motor: 'chopped-high',
    room: { wall: 0xe6e6e1, floor: 0x59646b, seat: 0x2b58a6, seats: 'long', strip: [.8, .15] }, power: 1,
  },
  2100: {
    id: '2100', op: 'tmb', lines: ['L4'], maker: 'CAF, Alstom, 1995; rebuilt 2019-2021', cars: ['cab', 'mid', 'mid', 'mid', 'cab'], pitch: { cab: 17.4, mid: 16.7 }, gap: .66, w: 1.355, floor: 1.1, top: 3.48, profile: upright(1.355, 3.48),
    door: { wide: 1.3, high: 1.92, at: { cab: [-3.05, .55, 3.75, 7.0], mid: [-6.3, -2.1, 2.1, 6.3] }, color: RED, pane: [.27, 1.86, 2.8], text: true }, window: { y: [1.92, 2.8], frame: .035, color: 0x1a1c1e, at: 'bays', wide: 1.32, r: .09, extra: { cab: [[-4.98, 1.02]] } },
    white: 0xe4e4e0, roof: 0x3a3d40, band: { y: [3.08, 3.2], color: RED }, sill: 0x2b2d30, front: 'flat', cab: 1.95, cabDoor: [-7.62, .62], panto: true, motor: 'gto',
    room: { wall: 0xe4e3dc, floor: 0x5a6066, seat: 0x2b58a6, seats: 'long', strip: [.78, .14] }, power: 1,
  },
};
/** Which series serves a line; more than one: how often each is met. */
export const ON = { L4: [['9000', .6], ['2100', .4]], L2: [['9000', 1]], L9N: [['9000', 1]], L9S: [['9000', 1]], L10N: [['9000', 1]], L10S: [['9000', 1]] };
/** The series of one trip, the same on every computer. */
export function seriesOf(line, id = '') { const L = ON[line] || ON.L4; let h = 2166136261; for (const c of String(id)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); let k = (h >>> 0) / 4294967296; for (const [s, p] of L) if ((k -= p) < 0) return s; return L[0][0]; }
/** Middle of each car behind the front of the train, and the whole length. */
export function train(F) { const at = []; let m = 0; for (const c of F.cars) { at.push(m + F.pitch[c] / 2); m += F.pitch[c]; } return { at, length: m - F.gap }; }
export const body = (F, c) => F.pitch[c] - F.gap;
