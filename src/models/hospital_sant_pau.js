// Hospital de la Santa Creu i Sant Pau, the entrance pavilion, Lluís Domènech i Montaner 1905-10: two brick arms open to the city round a clock tower.
// Heights and outline measured in the laser scan of the ICGC (LiDAR Territorial, CC BY 4.0). y = 0 is the street at the gates; the front door lies 3.8 m higher.
const X0 = 1.9, both = l => [l, l.map(([x, z]) => [2 * X0 - x, z]).reverse()];
const WING = [[-6.1, -33.4], [-10.6, -34.6], [-24.6, -20.7], [-23.3, -19.4], [-31.1, -11.7], [-43.9, -24.7], [-36.8, -31.8], [-17.8, -50.7], [-6.1, -51.4]];
const MAIN = [[-6.1, -32.6], [9.9, -32.6], [9.9, -53.2], [-6.1, -53.2]];
export const meta = {
  id: 'hospital_sant_pau', name: 'Hospital de Sant Pau',
  about: 'Domènech turned the whole hospital 45 degrees against the Eixample grid, to catch the sun and the wind from the sea.',
  kind: 'landmark',
  at: [41.4115, 2.1743],
  covers: [...both(WING), MAIN],
  solid: [...both(WING), MAIN, [[-5.2, -33.2], [8.8, -33.2], [8.8, -27.4], [-5.2, -27.4]]],
};

const BRICK = 0x9c5a41, STONE = 0xc6b596, TILE = 0xa8523c, CREAM = 0xd8c08c, PLINTH = 0xb0a184, GOLD = 0xd0a040, IRON = 0x24262a;
const DOOR = 3.8, EAVES = 22.9, SLOPE = 25.1, TOP = 27.2, MAIN_EAVES = 27.9, RIDGE = 32.5;

export function build(k) {
  const { THREE } = k, S = {}, col = new THREE.Color();
  // ---------- a small mesher: flat faces, seen from the side where a, b, c run against the clock
  const tri = (slot, a, b, c, hex) => {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n);
    if (l < 1e-9) return;
    const o = S[slot] ||= { p: [], n: [], c: [] }; col.set(hex);
    for (const q of [a, b, c]) { o.p.push(...q); o.n.push(n[0] / l, n[1] / l, n[2] / l); o.c.push(col.r, col.g, col.b); }
  };
  const quad = (slot, a, b, c, d, hex) => { tri(slot, a, b, c, hex); tri(slot, a, c, d, hex); };
  // ---------- outlines on the ground, always turned the same way so that walls face outwards
  const area = r => r.reduce((t, [x, z], i) => { const [X, Z] = r[(i + 1) % r.length]; return t + x * Z - X * z; }, 0);
  const turned = r => area(r) > 0 ? r.slice().reverse() : r;
  /** the outline moved outwards by d metres (inwards when negative), corners mitred */
  const grow = (r, d) => r.map(([x, z], i) => {
    const [a, b] = r[(i + r.length - 1) % r.length], [c, e] = r[(i + 1) % r.length], l = Math.hypot(x - a, z - b), m = Math.hypot(c - x, e - z);
    const n = [-(z - b) / l, (x - a) / l], o = [-(e - z) / m, (c - x) / m], s = d / (1 + n[0] * o[0] + n[1] * o[1]);
    return [x + (n[0] + o[0]) * s, z + (n[1] + o[1]) * s];
  });
  /** a band between two outlines with the same number of corners: wall, slope or level edge */
  const band = (slot, r, y, R, Y, hex) => r.forEach((p, i) => { const j = (i + 1) % r.length, q = r[j], P = R[i], Q = R[j]; quad(slot, [p[0], y, p[1]], [q[0], y, q[1]], [Q[0], Y, Q[1]], [P[0], Y, P[1]], hex); });
  const lid = (slot, r, y, hex) => { for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(r.map(p => new THREE.Vector2(...p)), [])) { const t = [a, b, c].map(i => [r[i][0], y, r[i][1]]), s = (r[b][0] - r[a][0]) * (r[c][1] - r[a][1]) - (r[b][1] - r[a][1]) * (r[c][0] - r[a][0]); tri(slot, ...(s > 0 ? [t[0], t[2], t[1]] : t), hex); } };
  const block = (slot, r, y, Y, hex) => { band(slot, r, y, r, Y, hex); lid(slot, r, Y, hex); };
  /** outline with n sides round x, z; r is the half width across the flats */
  const sides = (n, r, x, z) => turned(Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * Math.PI * 2, q = r / Math.cos(Math.PI / n); return [x + q * Math.sin(a), z + q * Math.cos(a)]; }));
  /** a course of stone that stands out by d, with a sloping top */
  const course = (r, y, h, d, hex = STONE) => { const o = grow(r, d); band('stone', r, y, o, y + h * .3, hex); band('stone', o, y + h * .3, o, y + h * .8, hex); band('stone', o, y + h * .8, r, y + h, hex); };

  // ---------- the two arms: stone foot, brick, tiled slope, the long skylight on top
  for (const w of both(WING)) {
    const r = turned(w), a = grow(r, .55), b = grow(r, -2.6), c = grow(r, -3), d = grow(r, -5);
    band('stone', grow(r, .25), -1, grow(r, .25), 6.6, PLINTH); band('stone', grow(r, .25), 6.6, r, 6.9, STONE);
    band('brick', r, 6.8, r, EAVES, BRICK); for (const y of [12.2, 18.6]) course(r, y, .35, .16);
    band('brick', r, EAVES - .9, a, EAVES - .1, BRICK); band('stone', a, EAVES - .1, a, EAVES + .1, STONE);
    band('roof', a, EAVES + .1, b, SLOPE, TILE); band('plain', b, SLOPE, b, SLOPE + .55, CREAM); band('plain', b, SLOPE + .55, d, TOP, CREAM); lid('plain', d, TOP, CREAM);
  }

  // ---------- the middle: gabled hall with the tower standing on its front
  const m = turned(MAIN), [x0, x1, z0, z1] = [-6.1, 9.9, -53.2, -32.6];
  band('stone', grow(m, .25), -1, grow(m, .25), DOOR + .9, PLINTH); band('stone', grow(m, .25), DOOR + .9, m, DOOR + 1.1, STONE);
  band('brick', m, DOOR + 1, m, MAIN_EAVES, BRICK); for (const y of [12.4, 19.2]) course(m, y, .4, .2);
  tri('brick', [x0, MAIN_EAVES, z1], [x1, MAIN_EAVES, z1], [X0, RIDGE, z1], BRICK); tri('brick', [x1, MAIN_EAVES, z0], [x0, MAIN_EAVES, z0], [X0, RIDGE, z0], BRICK);
  quad('roof', [x1 + .4, MAIN_EAVES - .1, z1 + .3], [x1 + .4, MAIN_EAVES - .1, z0 - .3], [X0, RIDGE + .12, z0 - .3], [X0, RIDGE + .12, z1 + .3], TILE);
  quad('roof', [x0 - .4, MAIN_EAVES - .1, z0 - .3], [x0 - .4, MAIN_EAVES - .1, z1 + .3], [X0, RIDGE + .12, z1 + .3], [X0, RIDGE + .12, z0 - .3], TILE);
  for (const x of [x0 + .5, x1 - .5]) for (const z of [z1 - .6, -41.6]) { block('brick', sides(4, .5, x, z), MAIN_EAVES - 1, 31, BRICK); block('plain', sides(4, .6, x, z), 31, 32.2, GOLD); block('plain', sides(4, .35, x, z), 32.2, 33, GOLD); }

  // ---------- the clock tower: brick to 38 m, four pinnacles, the stone lantern with the dials, the needle and its cross
  const tx = 2.25, tz = -37.15, shaft = sides(4, 3.45, tx, tz);
  block('brick', shaft, 26, 38, BRICK); for (const y of [33.4, 37.6]) course(shaft, y, .5, .25);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { block('stone', sides(8, .55, tx + sx * 3, tz + sz * 3), 38, 41, STONE); band('stone', sides(8, .55, tx + sx * 3, tz + sz * 3), 41, sides(8, .12, tx + sx * 3, tz + sz * 3), 41.6, STONE); }
  band('stone', sides(8, 3, tx, tz), 38, sides(8, 1.4, tx, tz), 42.4, STONE); block('stone', sides(8, 1.4, tx, tz), 42.4, 49.4, STONE); course(sides(8, 1.4, tx, tz), 49, .5, .18);
  block('stone', sides(8, .68, tx, tz), 49.4, 52.4, STONE); course(sides(8, .68, tx, tz), 52, .4, .14); band('stone', sides(8, .45, tx, tz), 52.4, sides(8, .16, tx, tz), 57.4, STONE);
  block('metal', sides(6, .05, tx, tz), 57.4, 61, IRON); block('gold', turned([[tx - .9, tz - .06], [tx + .9, tz - .06], [tx + .9, tz + .06], [tx - .9, tz + .06]]), 59.9, 60.1, GOLD); block('gold', sides(8, .32, tx, tz), 59.7, 60.3, GOLD);

  const parts = {};
  for (const slot in S) { const g = parts[slot] = new THREE.BufferGeometry(); for (const [name, key] of [['position', 'p'], ['normal', 'n'], ['color', 'c']]) g.setAttribute(name, new THREE.Float32BufferAttribute(S[slot][key], 3)); }
  return { parts };
}
