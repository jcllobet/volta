// Santa Maria del Pi, 1319-1391 and later: one nave, bare walls, a rose ten metres wide and a squat octagonal bell tower of 55 m.
// Measured from the laser scan of 2021-23 (ICGC, LiDAR Territorial, CC BY 4.0). Own frame: x to the right for somebody on
// Plaça del Pi, z out of the front, 0,0 on the line of the front.
import { mason } from './santa_maria_del_mar.js';
const CX = -13.55, CZ = -31.4, TURN = -127 * Math.PI / 180;
const PLOT = [[-34.3, 6.2], [-24, 7.2], [-23.9, 13.1], [-19.7, 14.3], [-19.2, 10.5], [-6.9, 2.4], [1.4, 13.5], [-2.2, 17], [-15.7, 23.8], [-11.2, 32.6], [-.3, 29.2], [5.6, 26.1], [11.1, 21], [16.5, 18.4], [19.9, 19.9], [27.6, 11.7], [37.2, 2.6], [37.1, -5.2], [34.5, -12.6], [-4.6, -42], [-6.4, -40.7], [-20.7, -22.1], [-21.2, -18.6]];

export const meta = {
  id: 'santa_maria_del_pi', name: 'Santa Maria del Pi',
  about: 'Josep Maria Jujol, who worked with Gaudí, rebuilt the great rose from old photographs after the church burned in 1936.',
  kind: 'landmark',
  at: [41.3820, 2.1739],
  covers: [PLOT],
  solid: [PLOT],
};

export function build(k, detail) {
  const far = detail > 0, m = mason(k, far), { THREE, box, plate, put, paint, prism } = k, PI = Math.PI, { arch, ring, foil, shift, sweep, course, cornice, belt, walls, pinnacle, saint } = m;
  const S0 = 0xa99b84, S1 = 0xb5a890, S2 = 0x988a74, DOOR = 0x3b2a1c, IRON = 0x1b1c1d, CLAY = 0xa8775a;
  const B = m.site('pi', { ledges: [5.6, 13.4, 28.2, 39.9, 54.6], cells: .36, most: 4.5, stone: { course: .33, block: .66, soot: 1.4 }, light: 'kP.z > -1.5 ? .1 + .32 * exp(-y * .055) + .14 * smoothstep(12., 21., y) * smoothstep(29., 21., y) : .04 + .08 * exp(-y * .1) + .2 * smoothstep(38., 46., y)' });
  const { add } = B, C0 = -.85, TX = 22, TZ = -47.3;

  // ---------- the front: a wall like a cliff
  const RY = 20.4, R = 4.75;
  add('stone', plate([[-10, 13.4], [8.3, 13.4], [8.3, 28.4], [-10, 28.4]], 1, S0, [ring(R, far ? 20 : 56, C0, RY)]), [0, 0, -.45]);
  add('stone', plate([[-14.6, -.8], [13, -.8], [13, 13.6], [-14.6, 13.6]], .9, S0, [shift(arch(5, 10.5, 3.9, 10, 0), C0, .01)]), [0, 0, -.45]);
  add('stone', [course(18.4, cornice(.5, .42), S1, C0, 27.9, .05), box(18.4, .5, .55, S0, C0, 28.6, -.2), box(18.6, .14, .75, S1, C0, 28.88, -.2)]);
  // turrets at both corners
  for (const x of [-11.75, 10.2]) { const o = r => ring(r, 8, 0, 0, PI / 8).reverse(), T = [walls(o(2.35), -1, 28.5, S0), belt(o(2.35), cornice(.6, .32), S1, 28.1), belt(o(2.4), [[0, .1], [.62, .1], [.75, -.1], [.8, -2]], S1, 28.6), belt(o(2.35), cornice(.34, .16), S1, 13.3), belt(o(2.35), [[0, .22], [1.1, .22], [1.35, 0]], S1, -.2)]; add('stone', T, [x, 0, -1.05]); if (!far) for (const y of [8, 17.5, 23]) add('timber', box(.18, 1.1, .05, 0x14100c), [x, y, 1.1]); }
  // the great rose: twelve arms from the hub, twenty-four lights, a ring of quatrefoils
  { const rim = far ? 24 : 72; add('stone', sweep(ring(R, rim, C0, RY), far ? [[-.2, -.5], [0, .3], [.6, .3], [.75, 0]] : [[-.5, -.9], [-.48, -.62], [-.34, -.56], [-.3, -.38], [-.18, -.32], [-.14, -.14], [-.02, -.06], [.02, .12], [.12, .2], [.26, .14], [.32, .3], [.5, .4], [.66, .32], [.74, .12], [.8, 0]], S1, true), [0, 0, .05]);
    add('glass', paint(new THREE.CircleGeometry(R - .2, far ? 24 : 56), 0x20262c, C0, RY, -.98));
    if (!far) { const pol = (a, r) => [C0 + Math.cos(a) * r, RY + Math.sin(a) * r], N = 12, H = [foil(.5, 6, C0, RY, PI / 2, 4)], bar = .07;
      const light = (a, r0, r1, half, tip) => { const w0 = Math.max(.02, r0 * half - bar), w1 = r1 * half - bar, o = [], P = (r, w) => { const [x, y] = pol(a, r); return [x - Math.sin(a) * w, y + Math.cos(a) * w]; }; o.push(P(r0, -w0), P(r1, -w1)); for (let i = 1; i < 7; i++) { const t = i / 7 * PI, q = Math.cos(t); o.push(P(r1 + Math.sin(t) * tip, -w1 * Math.sign(q) * Math.abs(q) ** .8)); } o.push(P(r1, w1), P(r0, w0)); return o; };
      const ringOf = (r, t, z = -.62) => add('stone', paint(new THREE.TorusGeometry(r, t, 6, 72), S1, C0, RY, z));
      for (let i = 0; i < N; i++) { const a = PI / 2 + i / N * 2 * PI, h = PI / N; H.push(light(a, .82, 1.95, h, .32), foil(.15, 3, ...pol(a + h, 2.22), a + h, 3)); for (const s of [-.5, .5]) H.push(light(a + s * h, 2.52, 3.22, h / 2, .24)); for (const s of [-.5, .5]) H.push(foil(.36, 4, ...pol(a + s * h, 3.88), a + s * h, 4)); }
      for (let i = 0; i < 24; i++) H.push(ring(.075, 5, ...pol(PI / 2 + i / 24 * 2 * PI, 3.6)));
      add('stone', plate(ring(R - .42, 72, C0, RY), .24, S1, H), [0, 0, -.74]); ringOf(.66, .08); ringOf(2.42, .07); ringOf(R - .46, .1);
      for (let i = 0; i < N; i++) { const a = PI / 2 + (i + .5) / N * 2 * PI, [x0, y0] = pol(a, .72), [x1, y1] = pol(a, 2.4); add('stone', [k.rod([x0, y0, -.62], [x1, y1, -.62], .055, S1, .055, 6), m.leaf(.12, S1, ...pol(a, 2.0), -.58)]); for (const s of [0, .5]) { const b = a + s * 2 * PI / N, [x2, y2] = pol(b, 2.46), [x3, y3] = pol(b, 3.4); add('stone', k.rod([x2, y2, -.62], [x3, y3, -.62], .045, S1, .045, 5)); } } } }

  // ---------- the portal in its frame of blind arches, under a gable that reaches the cornice
  { const Z = .5, W = 8.4; add('stone', plate([[C0 - W, -.8], [C0 + W, -.8], [C0 + W, 13.2], [C0 - W, 13.2]], .5, S0, [shift(arch(5, 10.6, 3.95, 10, 0), C0, .01)]), [0, 0, Z - .25]);
    add('stone', [course(W * 2 + .5, cornice(.62, .4), S1, C0, 12.95, Z), course(W * 2 + .3, [[0, 0], [.6, .2], [1.1, .2], [1.3, 0]], S1, C0, -.2, Z)]); for (const s of [-1, 1]) add('stone', course(5.4, cornice(.36, .26), S1, C0 + s * 5.75, 5.3, Z));
    if (!far) for (const s of [-1, 1]) { const n = 5, w = 5.3 / n; for (let i = 0; i < n; i++) { const x = C0 + s * (3.35 + w * (i + .5)); add('stone', [put(plate([[-w / 2, 0], [w / 2, 0], [w / 2, 4], [-w / 2, 4]], .14, S1, [arch(w - .22, 3.5, .8, 6, .05)]), { at: [x, 1.25, Z + .07] }), put(plate([[-w / 2, 0], [w / 2, 0], [w / 2, 1.5], [-w / 2, 1.5]], .14, S1, [foil(.42, 4, 0, .75, PI / 4)]), { at: [x, 11.4, Z + .07] })]); if (i) add('stone', m.shaft(.055, 3.3, S1, x - s * w / 2, 1.25, Z + .17)); // coats of arms in the frieze: the pine tree of the parish and the bars of the city
          add('stone', put(plate([[-.2, .24], [-.2, -.02], [0, -.26], [.2, -.02], [.2, .24]], .1, S2, [], .02), { at: [x, 12.15, Z + .07] })); } }
    for (let i = 0; i < (far ? 2 : 7); i++) { const w = 5 - i * .27, z = Z - .02 - i * .24, rise = 3.9 - i * .17; add('stone', sweep(shift(arch(w, 6.55 + rise, rise, far ? 4 : 12, .7), C0, 0), i % 2 ? [[-.135, -.26], [-.12, -.12], [-.05, -.04], [0, -.1]] : [[-.135, -.26], [-.13, -.12], [-.1, -.02], [-.04, .03], [.02, .01], [.05, -.08]], i % 2 ? S0 : S1), [0, 0, z]); if (!far) for (const s of [-1, 1]) add('stone', [box(.2, .32, .28, S1, C0 + s * (w / 2 - .06), 6.42, z - .07), m.leaf(.1, S1, C0 + s * (w / 2 - .1), 6.42, z + .09), box(.22, .3, .28, S1, C0 + s * (w / 2 - .05), .7, z - .07)]); }
    add('stone', sweep(shift(arch(5.15, 10.6, 3.98, 12, 6.2), C0, 0), [[0, 0], [.02, .2], [.14, .32], [.3, .3], [.36, .1], [.4, 0]], S1), [0, 0, Z]);
    // tympanum: the Virgin with her child under a canopy
    const dz = -1.12, w = 3.4; add('stone', box(6.4, 11.6, .2, S2, C0, 5.2, dz - .25)); /* closes the wall behind the door */ add('stone', plate(shift(arch(w + .3, 9.3, 3.2, 9, 5.5), C0, 0), .2, S0), [0, 0, dz]); add('stone', [box(w + .1, .55, .42, S1, C0, 5.35, dz + .14), course(w, cornice(.26, .26), S1, C0, 5.42, dz + .34)]);
    if (!far) { for (const x of [-1, 0, 1]) add('stone', put(sweep(arch(.84, x ? 1.7 : 2.7, .75, 6, 0), m.roll(.1, .12), S1), { at: [C0 + x * .98, 5.75, dz + .1] })); add('stone', saint(1.75, S1, { veil: true, holds: 'child', seed: 1 }), [C0, 5.85, dz + .34]); for (const s of [-1, 1]) add('stone', saint(1.05, S1, { holds: 'none', seed: 3 + s, turn: -s * .7 }), [C0 + s * .98, 5.8, dz + .32]); }
    const d = m.door(w - .1, 5.05, .01, DOOR, IRON, { bands: 6 }); add('timber', far ? box(w, 5.05, .1, DOOR, 0, 2.55, 0) : d.wood, [C0, .1, dz + .1]); add('paint', d.iron, [C0, .1, dz + .1]);
    // gable with crockets, laid on the frame
    if (!far) { const a = Math.atan2(5.2, 3.5); for (const s of [-1, 1]) { add('stone', put(box(6.4, .2, .34, S1), { at: [C0 + s * 1.75, 10.35, Z + .15], rot: [0, 0, -s * a] })); for (let i = 0; i < 6; i++) { const f = (i + .6) / 6.4; add('stone', put(m.crocket(.2, S1, s > 0 ? PI / 2 - a : PI / 2 + a), { at: [C0 + s * (3.5 * (1 - f) + .06), 7.8 + 5.2 * f, Z + .2] })); } } add('stone', [m.leaf(.26, S1, C0, 13.25, Z + .3), m.leaf(.17, S1, C0, 13.55, Z + .3)]); }
    for (let i = 0; i < 3; i++) add('smooth', box(5.6 - i * .5, .17, 1.9 - i * .5, 0x857c6e, C0, -.03 + i * .16, Z + (1.9 - i * .5) / 2 - .25)); for (const s of [-1, 1]) if (!far) { const l = m.lantern(IRON); add('paint', l.iron, [C0 + s * 7.7, 4.3, Z]); add('glow', l.glow, [C0 + s * 7.7, 4.3, Z]); } }

  // ---------- chapels below, tall windows between the piers above
  const Z8 = [-.9, -6.7, -12.8, -18.7, -24.5, -30.5, -36.3, -42.3, -48.2], NL = -10, NR = 8.3, CL = -14.6, CR = 13, tall = { y: 15.6, w: 2.1, h: 9.6, rise: 1.9, lights: 2, hood: .2, hex: S1, x: 0 };
  const apse = [[NR, -48.2], [6.1, -53.8], [2.7, -56.7], [-4.8, -56.7], [-8, -53.8], [NL, -48.2]], low = [[CR, -48.2], [19.4, -50], [19.4, -57.9], [8.5, -58.4], [2.8, -59.4], [-4.9, -59.4], [-10.6, -55.4], [CL, -48.2]];
  for (let i = 0; i < 8; i++) { const a = Z8[i], b = Z8[i + 1], L = a - b, door = i === 6;
    B.face([NR, a], [NR, b], 12.5, 28.3, S0, i < 1 ? [] : [tall]); B.face([NL, b], [NL, a], 12.5, 28.3, S0, [tall]); B.face([CR, a], [CR, b], -1, 13, S0); const wall = B.face([CL, b], [CL, a], -1, 12.9, S0, door ? [{ x: 0, y: -.98, w: 3, h: 6.18, rise: 1.5, bare: true }] : i ? [{ x: 0, y: 6.4, w: 1.1, h: 4.2, rise: .95, lights: 1, hood: .18, hex: S1 }] : []);
    if (door) { for (let j = 0; j < (far ? 1 : 5); j++) add('stone', sweep(arch(3 + .8 - j * .32, 5.2 + .4 - j * .16, 1.9 - j * .16, 10, 0), j % 2 ? m.roll(.15, .16) : [[-.02, 0], [0, .1], [.14, .1], [.16, 0]], S1), [CL + .05 - Math.max(0, .3 - j * .12), 0, (a + b) / 2], -PI / 2); const d = m.door(2.5, 4.9, 1.25, DOOR, IRON); add('timber', d.wood, [CL + .45, 0, (a + b) / 2], -PI / 2); add('paint', d.iron, [CL + .45, 0, (a + b) / 2], -PI / 2); }
    for (const [x, s] of [[NL, -1], [NR, 1]]) { if (!i) break; const z = a; add('stone', plate([[0, 12.8], [4.55, 12.8], [4.55, 23.6], [2.4, 26.6], [0, 26.8]].map(([u, y]) => [u * s, y]).sort((p, q) => 0), 1.5, S0).applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0, z))); add('stone', [put(box(3.75, .16, 1.7, S1), { at: [x + s * 3.5, 25.15, z], rot: [0, 0, -s * Math.atan2(3, 2.15)] }), box(2.4, .16, 1.7, S1, x + s * 1.2, 26.8, z), course(1.7, cornice(.3, .22), S1).rotateY(s * PI / 2).translate(x + s * 4.55, 23.3, z)]); if (!far) add('stone', put(k.body([{ at: [0, 0, 0], r: .16 }, { at: [0, .05, .4], r: .13 }, { at: [0, .16, .7], r: .16 }, { at: [0, .08, .95], r: .07 }], S2, 6), { at: [x + s * 4.5, 23.8, z], rot: [0, s * PI / 2, 0] })); } }
  for (const [x, s] of [[NL, -1], [NR, 1]]) { add('stone', plate([[0, 12.8], [4.55, 12.8], [4.55, 23.6], [2.4, 26.6], [0, 26.8]].map(([u, y]) => [u * s, y]), 1.5, S0).translate(x, 0, Z8[8])); }
  { const L = [[CL, -48.2], [CL, -.9]]; add('stone', [belt(L, cornice(.4, .34), S1, 12.6, false), belt(L, cornice(.3, .24), S1, 5.4, false), belt(low, cornice(.4, .34), S1, 11.35, false)]); add('smooth', [prism([[CL, -.9], [NL, -.9], [NL, -49], [CL, -49]], 12.7, 12.95, S2), prism([[NR, -.9], [CR, -.9], [CR, -49], [NR, -49]], 12.7, 12.95, S2), prism([...low].reverse(), 11.4, 11.6, S2)]); }
  for (let i = 0; i < low.length - 1; i++) B.face(low[i], low[i + 1], -1, 11.6, S0, i === 1 ? [] : i > 2 ? [{ x: 0, y: 5.8, w: 1.1, h: 4.2, rise: .95, lights: 1, hood: .18, hex: S1 }] : []);
  for (let i = 0; i < apse.length - 1; i++) { B.face(apse[i], apse[i + 1], 11.3, 28.3, S0, [{ ...tall, w: 1.9, rise: 1.7 }]); if (i) { const p = apse[i], a = Math.atan2(p[0] - C0, p[1] + 49); add('stone', put([plate([[-.1, 11.3], [2.3, 11.3], [2.3, 23.6], [.9, 26.6], [-.1, 26.8]], 1.3, S0)], { rot: [0, a - PI / 2, 0], at: [p[0], 0, p[1]] })); } }
  { const top = [[NL, -.9], [NL, -.8], [NR, -.8], ...apse]; add('stone', [belt([...apse.slice().reverse()].reverse(), cornice(.45, .34), S1, 27.7, false), belt([[NR, -.9], [NR, -48.2]], cornice(.45, .34), S1, 27.7, false), belt([[NL, -48.2], [NL, -.9]], cornice(.45, .34), S1, 27.7, false), belt(top.slice(1), [[0, .06], [.62, .06], [.62, -.4], [-.9, -.4]], S0, 28.15)]);
    // clay roof that swells over every vault
    const zs = [], n = far ? 2 : 6; for (let i = 0; i < 8; i++) for (let j = 0; j < n; j++) zs.push([Z8[i] + (Z8[i + 1] - Z8[i]) * j / n, Math.abs(j / n - .5) * 2]); zs.push([-48.2, 1]); const X = far ? [-9.7, -1, 8] : [-9.7, -7.4, -5, -2.8, -.9, 1.2, 3.4, 5.7, 8]; add('tiles', k.skin(zs.map(([z, v]) => X.map(x => { const e = Math.min(1, Math.abs(x + .85) / 8.8); return [x, 28.55 - .55 * e - .95 * e * v * v, z]; })), CLAY, { smooth: false })); const T = []; for (let i = 0; i < 5; i++) T.push(apse[i][0], 27.7, apse[i][1], apse[i + 1][0], 27.7, apse[i + 1][1], C0, 28.5, -48.2); add('tiles', m.soup(T, CLAY)); }
  // two stair turrets on the side of the square
  for (const [z, h] of [[-24.6, 30.9], [-35.9, 32]]) { const o = r => ring(r, 8, 0, 0, PI / 8).reverse(); add('stone', [walls(o(1.45), 24, h - .6, S0), belt(o(1.45), cornice(.36, .2), S1, h - .8), k.spire(1.55, h - .5, h + .3, S1, 8, .2)], [-11.7, 0, z]); }

  // ---------- the bell tower: eight sides with a pier at every corner, a string course at 40 m, one tall opening to a side
  { const A0 = -7 * PI / 180, r = 6.55, o = q => ring(q, 8, 0, 0, A0).reverse(), P = o(r).map(([x, z]) => [x + TX, z + TZ]), open = { x: 0, y: 42.6, w: 1.75, h: 9.3, rise: 1.5, bare: true };
    for (let i = 0; i < 8; i++) { const f = B.face(P[i], P[(i + 1) % 8], -1, 54.8, S0, [open, ...(far ? [] : [{ x: 0, y: 24 + i % 3 * 3, w: .3, h: 1.5, rise: .01, bare: true }, { x: 0, y: 33 + i % 2 * 2, w: .3, h: 1.5, rise: .01, bare: true }])], .9); if (far) continue;
      const w = (d, z) => sweep(arch(1.75 - d, 9.3 - d / 2, 1.5 - d / 2, 9, .02), m.roll(.16, .14), S1).translate(0, 42.6, z); add('stone', [w(0, 0), w(.22, -.2), w(.44, -.4), course(2.5, [[-.24, 0], [-.18, .18], [.04, 0]], S1, 0, 42.6, 0), box(1.5, .12, .7, S1, 0, 47.2, -.5)], f.at, f.ry); }
    add('smooth', put(paint(new THREE.CylinderGeometry(4.6, 4.6, 14, 8), 0x2a251f), { at: [TX, 47, TZ] }));
    add('stone', [belt(P, cornice(.7, .42), S1, 39.9), belt(P, cornice(.36, .26), S1, 13), belt(P, [[0, .3], [2.2, .3], [2.6, 0]], S0, -.6), belt(P, cornice(.55, .48), S1, 54.35), belt(P, [[0, .2], [.85, .2], [.9, -.35], [0, -.4]], S0, 54.75), prism(P.slice().reverse(), 54.6, 54.85, S2)]);
    P.forEach(([x, z], i) => { const a = Math.atan2(x - TX, z - TZ), q = [[-.62, -.5], [-.62, .55], [.62, .55], [.62, -.5]]; add('stone', [walls(q, -1, 54.4, S0), belt(q, cornice(.7, .3), S1, 39.9), belt(q, cornice(.55, .3), S1, 54.35), box(1.25, .95, 1.05, S0, 0, 55.2, .02), ...(far ? [] : [box(1.45, .14, 1.25, S1, 0, 55.7, .02), box(1.36, .6, 1.2, S1, 0, 27, 0)])], [x, 0, z], a); });
    add('smooth', [box(3.4, 1.2, 3, S1, TX + .6, 55.4, TZ + .3)]); add('tiles', k.roof(3.7, 3.3, .5, CLAY, 'hip', 56).translate(TX + .6, 0, TZ + .3)); add('paint', [k.rod([TX + .6, 56.4, TZ + .3], [TX + .6, 58.4, TZ + .3], .04, IRON, .02, 5), box(.7, .05, .05, IRON, TX + .6, 57.8, TZ + .3)]); if (!far) for (const x of [-1.2, 1.2]) add('metal', k.lathe([[.75, 0], [.72, .12], [.58, .35], [.45, .85], [.28, 1.15], [.1, 1.25]], 0x5b6450, 16), [TX + x * 2.4, 44.6, TZ + 3.9]); }

  // ---------- chapel of the Holy Blood, rectory and sacristies on the south side: low rooms under clay roofs
  { const slab = (P, h, roof = h + .1) => { for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(L / 3.6), street = P === rect && i === 0 || P === blood && i === 0; B.face(a, b, -1, h, S0, street && !far ? Array.from({ length: n }, (_, j) => { const x = (j - (n - 1) / 2) * L / n; return [[1.1, 2, 1.2], [1.05, 1.9, 5.2]].map(([w, H, y]) => ({ x, y, w, h: H, rise: .01, lights: 1, hood: .14, foils: 0, orders: 1, hex: S1 })); }).flat() : []); } add('stone', belt(P, cornice(.36, .34), S1, h - .3)); add('tiles', prism(P.slice().reverse(), h, roof, CLAY)); };
    const blood = [[13, -1.4], [22.6, -3.2], [22.6, -14.2], [13, -14.2]], rect = [[22.6, -3.2], [42.3, -6.3], [37.1, -14.9], [22.6, -14.2]]; slab(blood, 16.2, 16.3); slab(rect, 9.6); add('tiles', m.soup([22.4, 9.7, -2.9, 42.6, 9.7, -6, 40, 12.1, -10.6, 22.4, 9.7, -2.9, 40, 12.1, -10.6, 22.4, 12.1, -9.2, 22.4, 12.1, -9.2, 40, 12.1, -10.6, 37.1, 11, -14.9, 22.4, 12.1, -9.2, 37.1, 11, -14.9, 22.4, 11, -14.2], CLAY)); add('stone', m.soup([42.3, 9.6, -6.3, 37.1, 9.6, -14.9, 40, 12.1, -10.6, 37.1, 9.6, -14.9, 37.1, 11, -14.9, 40, 12.1, -10.6], S0)); add('tiles', m.soup([13, 18.4, -1.1, 23, 16.2, -2.9, 23, 16.2, -14.5, 13, 18.4, -1.1, 23, 16.2, -14.5, 13, 18.4, -14.5], CLAY)); add('stone', [m.soup([13, 16, -1.38, 22.6, 16, -3.18, 13, 18.3, -1.38], S0), m.soup([22.6, 16, -14.22, 13, 16, -14.22, 13, 18.3, -14.22], S0)]);
    add('stone', [box(4.7, 9, 5.2, S0, 10.65, 17, -3.6), box(4.7, 8.2, 5.6, S0, 10.65, 16.8, -9.8)]); add('tiles', [box(4.9, .16, 5.4, CLAY, 10.65, 21.5, -3.6), box(4.9, .16, 5.6, CLAY, 10.65, 21, -9.8)]);
    const s1 = [[13, -14.2], [23, -14.2], [23, -25.7], [13, -25.7]], s2 = [[13, -25.7], [22.4, -25.7], [22.4, -40.4], [13, -48.2]]; slab(s1, 11.2); slab(s2, 9); }
  return { parts: {}, joints: { church: { at: [CX, 0, CZ], rot: [0, TURN, 0], ...B.done() } } };
}
