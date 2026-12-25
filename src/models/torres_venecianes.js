// The two towers at the gate of the 1929 fair, by Ramon Reventós, after the campanile of Saint Mark in Venice: brick shafts with sunk strips on a
// base of artificial stone, a bell stage with columns, a steep pyramid. Measured from the laser scan of the ICGC (LiDAR Territorial 2021 to 2023,
// CC BY 4.0): base to 4.3 m, shaft to 32 m, cornice at 33.4 m, eaves at 40.2 m, tip at 46.7 m.
import * as M from '../monument.js';
const AT = [[-14.65, 7.5], [14.65, -7.5]], RY = -.4736, HALF = 4.7; // for the map; the shafts stand at TRUE, from the scan
const TRUE = [[-15.05, 7.56], [14.23, -7.42]];
const sq = (a, c) => [[-a, -a], [a, -a], [a, a], [-a, a]].map(([x, z]) => [+(c[0] + x * Math.cos(RY) + z * Math.sin(RY)).toFixed(2), +(c[1] - x * Math.sin(RY) + z * Math.cos(RY)).toFixed(2)]);
export const meta = {
  id: 'torres_venecianes', name: 'Torres Venecianes',
  about: 'These two copies of the bell tower of Saint Mark in Venice were the gate to the International Exposition of 1929.',
  kind: 'landmark', at: [41.37404, 2.14980], covers: AT.map(c => sq(HALF + .8, c)), solid: AT.map(c => sq(HALF + .25, c)),
};
export async function build(k, detail) {
  const m = M.mason(meta.id, detail), lamps = [[-3.4, .4, 6.4, 22], [3.4, .4, 6.4, 22], [6.4, .4, 0, 22], [-6.4, .4, 0, 22], [0, .4, -6.4, 22], [0, 35.4, 0, 9]], flood = { color: 0xffc48a, power: 1.1, lamps };
  const brick = M.stone('brick', { color: 0x9a5540, color2: 0x7c4334, mortar: 0xa8917a, vary: .3, flood }), stone = M.stone('limestone', { color: 0xcdbb98, color2: 0xb19c78, course: .55, length: 1.1, dirt: .8, flood }), roof = M.stone('ceramic', { color: 0x8d8574, color2: 0x6f6a5c, course: .32, length: .3, flood }), iron = M.stone('iron', { flood: false }), PI = Math.PI;
  const four = f => Array.from({ length: 4 }, (_, i) => M.put([f(i)].flat(6).filter(Boolean), { rot: [0, i * PI / 2, 0] })).flat(), tower = (id) => {
    const out = new Map([[brick, []], [stone, []], [roof, []], [iron, []]]), add = (mat, ...g) => out.get(mat).push(...g.flat(9).filter(Boolean));
    // base: big blocks with a plinth and a coping
    add(stone, M.prism(M.plan(10, 10), -1.5, 4.05, { blocks: 1 }), M.moulding('plinth', M.plan(10, 10), { closed: true, y: .0, out: .32, h: .55 }), M.moulding('cornice', M.plan(10, 10), { closed: true, y: 3.7, out: .5, h: .62 }), M.block(9.9, .3, 9.9).translate(0, 4.1, 0));
    add(stone, four(() => m.far ? null : [M.put(M.slab([[-1.5, 0], [1.5, 0], [1.5, 1.7], [-1.5, 1.7]], .1, { bevel: .03 }), { at: [0, 1.3, 5.08] })]));
    // shaft: core, then on every side five strips that leave four sunk panels, joined by small round arches near the top; tapering a little
    const h0 = 4.4, h1 = 31.2, w0 = 4.72, w1 = 4.52, H = h1 - h0; add(brick, M.fine(M.prism(M.plan(2 * (w0 - .32), 2 * (w0 - .32)), h0, h1 + .6, { blocks: 1 }), m.near ? 1.6 : 9));
    const pw = 1.02, xs = [-2, -1, 0, 1, 2].map(i => i * (w1 * 2 - pw) / 4), gap = (w1 * 2 - pw) / 4 - pw;
    add(brick, four(i => { const g = [], lean = Math.atan2(w0 - w1, H); if (m.far) { for (const x of xs) g.push(M.block(pw, H, .4).translate(x, 0, -.2)); } else { const ops = [-1.5, -.5, .5, 1.5].map(j => ({ kind: 'round', x: j * (pw + gap), y: .5, w: gap, h: H - 1.6, reveal: .32 })); g.push(M.wall({ w: w1 * 2 + .1, h: H, d: .32, openings: ops, ends: false })); for (const o of ops) g.push(M.put(M.voussoirs({ kind: 'round', w: gap, h: 1, n: 9, t: .24, proud: .05 }), { at: [o.x, H - 2.1, 0] })); }
      return M.put(g, { at: [0, h0, w0 - (w0 - w1) / 2], rot: [-lean, 0, 0] }); }));
    if (!m.far) { add(stone, four(i => [6.5, 11.5, 16.5, 21.5, 26.5].filter((_, j) => (i + j) % 2 === 0).map((y, j) => { const x = (j % 2 ? 1 : -1) * .5 * (pw + gap); return [M.put(M.slab([[-.32, -.2], [.32, -.2], [.32, 1.7], [-.32, 1.7]], .16, { holes: [[[-.17, 0], [-.17, 1.5], [.17, 1.5], [.17, 0]]], bevel: .02 }), { at: [x, y, w0 - .24] })]; }))); add(iron, four(i => [6.5, 11.5, 16.5, 21.5, 26.5].filter((_, j) => (i + j) % 2 === 0).map((y, j) => M.block(.4, 1.5, .04).translate((j % 2 ? 1 : -1) * .5 * (pw + gap), y, w0 - .33)))); }
    // the great cavetto below the bell stage, then its floor and balcony
    add(stone, M.prism(M.plan(9.2, 9.2), 30.9, 35.5), M.moulding('string', M.plan(9.1, 9.1), { closed: true, y: 30.85, out: .22, h: .4 }), M.moulding('cavetto', M.plan(9.2, 9.2), { closed: true, y: 31.4, out: 1.45, h: 1.75 }), M.moulding('cornice', M.plan(10.6, 10.6), { closed: true, y: 32.95, out: .75, h: .5 }), M.prism(M.plan(10.7, 10.7), 32.9, 33.42)); if (!m.far) add(stone, four(() => M.row(21, [.45, 0, 0], () => M.block(.22, .28, .24, { bevel: 0 }).translate(0, 32.62, 5.3))));
    add(stone, M.prism(M.plan(9.9, 9.9), 33.3, 35.1, { blocks: 1 }), M.moulding('string', M.plan(9.9, 9.9), { closed: true, y: 34.95, out: .2, h: .35 })); if (!m.far) add(stone, four(() => [-3.4, -1.7, 0, 1.7, 3.4].map(x => M.put(M.slab([[-.65, 0], [.65, 0], [.65, 1], [-.65, 1]], .07, { bevel: .03 }), { at: [x, 33.75, 5.0] }))));
    // bell stage: a corner pier, five small arches on paired columns, dark inside
    add(iron, M.block(6.6, 4.3, 6.6).translate(0, 35.2, 0)); add(stone, four(() => { const g = [], n = 5, a = 7.1 / n; if (m.far) { for (let i = 0; i <= n; i++) g.push(M.block(.34, 3.4, .34).translate((i - n / 2) * a, 35.3, 4.45)); g.push(M.block(9.3, 1.1, .7).translate(0, 38.6, 4.3)); } else { g.push(M.put(M.wall({ w: 7.4, h: 1.95, d: .62, openings: Array.from({ length: n }, (_, i) => ({ kind: 'round', x: (i - (n - 1) / 2) * a, y: -.001, w: a - .36, h: .55, reveal: .62 })), ends: false }), { at: [0, 37.85, 4.66] })); for (let i = 0; i < n; i++) g.push(M.put(M.voussoirs({ kind: 'round', w: a - .36, h: .55, n: 7, t: .15, proud: .04 }), { at: [(i - (n - 1) / 2) * a, 37.85, 4.66] })); for (let i = 0; i <= n; i++) for (const z of [4.52, 4.18]) g.push(M.put([M.turned([[.2, 0], [.2, .1], [.15, .16], [.13, .22], [.115, 2.2], [.15, 2.24], [.13, 2.28], [.2, 2.48]], { n: 7 }), M.block(.42, .14, .42).translate(0, 2.47, 0)], { at: [(i - n / 2) * a, 35.28, z] })); }
      g.push(M.block(1.1, 4.5, 1.1).translate(4.12, 35.2, 4.12), M.block(7, .16, .22).translate(0, 35.25, 4.72), M.block(7, .14, .26).translate(0, 35.95, 4.72), ...(m.far ? [] : M.row(16, [.44, 0, 0], () => M.block(.14, .58, .14).translate(0, 35.38, 4.72)))); return g; }));
    add(stone, M.prism(M.plan(9.2, 9.2), 39.4, 40), M.moulding('cornice', M.plan(9.3, 9.3), { closed: true, y: 39.3, out: .98, h: .92 }), M.prism(M.plan(11.1, 11.1), 40.12, 40.24)); if (!m.far) add(stone, four(() => M.row(13, [.72, 0, 0], () => M.block(.26, .26, .5, { bevel: 0 }).translate(0, 39.5, 4.85))));
    // the pyramid: courses of glazed tile, ribs on the edges, a small ball
    const a = 5.25; add(roof, four(() => { const s = [[-a, 40.24, a], [a, 40.24, a], [0, 46.5, 0]], g = new k.THREE.BufferGeometry(); g.setAttribute('position', new k.THREE.Float32BufferAttribute(s.flat(), 3)); g.setAttribute('uv', new k.THREE.Float32BufferAttribute([-a, 0, a, 0, 0, 8.2], 2)); g.computeVertexNormals(); return M.fine(M.own(g, { blocks: 1, tint: 0xffffff }), m.near ? 1.4 : 9); })); if (!m.far) add(roof, [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z]) => M.rod([[x * a, 40.3, z * a], [0, 46.55, 0]], .11, { n: 6 }))); add(stone, M.turned([[.3, 46.2], [.22, 46.45], [.28, 46.6], [.03, 46.95]], { n: 10 }));
    return out; };
  TRUE.forEach((c, i) => { for (const [mat, g] of tower(i)) m.add(mat, M.put(g, { at: [c[0], i ? .15 : 0, c[1]], rot: [0, RY, 0] })); });
  return m.done();
}
