// Rambla de Mar (Helio Piñón and Albert Viaplana, 1994): a wooden walk across the old harbour from Columbus to the Maremàgnum quay,
// with steel waves on tall posts along it and a part that turns aside to let the yachts through.
const A = [[-31.3, -97.1], [-59.1, -51], [-51.7, -44], [-46.6, -45.4], [-40.5, -48.4], [-36.8, -51.4], [-31, -58.9], [2.3, -40], [.8, -37.3], [0, -30], [1, -25.6], [3.2, -21.3], [11.9, -13], [20.6, -8.5], [34, -4.4], [46.1, -2.4], [56.1, 1.7], [64.3, 8.2], [70.1, 15.3], [79.4, 22.5], [88, 25.9], [81.9, 4.2], [48.9, -13.8], [45.2, -15.8], [32.3, -23], [33.7, -27], [34, -29.7], [33.5, -32.5], [30.3, -38.9], [24.6, -44.3], [15, -48.7], [.8, -51.3], [-5.6, -55.9], [-15.6, -65.1], [-28.4, -67.9], [-28.3, -78.9], [-22.6, -89.6]];
const B = [[223.4, 81.1], [183.2, 56.8], [178.1, 58.3], [101.9, 15.5], [99.9, 18.1], [104.4, 35.2], [113.2, 42.3], [126.8, 51.6], [141.7, 59.4], [162.7, 64.8], [171, 68.3], [181.6, 75.8], [194.1, 91], [206.4, 102.2], [215.2, 107.8], [232.4, 113.8]], SWING = [[82.4, 4.6], [100.8, 15.2], [103.6, 31.5], [88.5, 25.6]];
export const meta = {
  id: 'rambla_de_mar', name: 'Rambla de Mar',
  about: 'Part of this wooden walk is a bridge that swings aside, so the Rambla can be cut in two for the boats of the yacht harbour.',
  kind: 'landmark', at: [41.3752, 2.1799],
};
export function build(k, detail) {
  const { THREE, box, rod, prism, put, hash, paint, skin, cyl } = k, far = detail > 0, P = { timber: [], metal: [], paint: [], glow: [], plain: [] };
  const flat = (R, y, hex) => { const g = new THREE.ShapeGeometry(new THREE.Shape(R.map(p => new THREE.Vector2(p[0], -p[1])))); g.rotateX(-Math.PI / 2); return paint(g, hex, 0, y, 0); };
  const inside = (R, x, z) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const [a, b] = R[i], [d, e] = R[j]; if (b > z !== e > z && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
  const DIR = [.875, .484], C = Math.atan2(DIR[1], DIR[0]);
  for (const [R, y] of [[A, .15], [B, .15], [SWING, .17]]) {
    P.timber.push(flat(R, y, 0x7d6a55)); P.timber.push(prism(R, -.3, y - .01, 0x54483b));
    if (!far) { const X = R.map(p => p[0] * DIR[0] + p[1] * DIR[1]), Z = R.map(p => -p[0] * DIR[1] + p[1] * DIR[0]), w = .5; for (let u = Math.min(...X); u < Math.max(...X); u += w) for (let v = Math.min(...Z); v < Math.max(...Z); v += 4.2) { const c = [u + w / 2, v + 2.1], m = [c[0] * DIR[0] - c[1] * DIR[1], c[0] * DIR[1] + c[1] * DIR[0]]; if (![[0, 0], [0, 2.1], [0, -2.1]].every(([a, b]) => inside(R, m[0] + a - b * DIR[1], m[1] + b * DIR[0]))) continue; const g = paint(new THREE.PlaneGeometry(w - .025, 4.17), [0x7f6c57, 0x78664f, 0x857159, 0x74614e, 0x7c6a56][Math.floor(hash(Math.round(u * 2), Math.round(v) + 90) * 5)]); g.rotateX(-Math.PI / 2); P.timber.push(put(g, { at: [m[0], y + .012, m[1]], rot: [0, -C, 0] })); } }
    // steel rails with wires along the edges over the water
    R.forEach((p, i) => { const q = R[(i + 1) % R.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if ((R === A && (i === 0 || i === 20 || i === 21 && 0)) || (R === B && (i === 15 || i === 3 || i === 4)) || (R === SWING && i % 2)) return; const n = Math.max(1, Math.round(l / 2.4)), e = (t, y) => [p[0] + (q[0] - p[0]) * t, y, p[1] + (q[1] - p[1]) * t]; P.metal.push(rod(e(0, 1.1), e(1, 1.1), .035, 0x8e9698, .035, 4)); if (far) return; for (const h of [.4, .63, .86]) P.metal.push(rod(e(0, h), e(1, h), .012, 0x8e9698, .012, 3)); for (let j = 0; j < n; j++) { const a = e(j / n, 0); P.metal.push(box(.06, 1.1, .06, 0x737b7e, a[0], .6, a[2])); } });
  }
  // the waves: a box beam that climbs from the deck, dips and climbs again, and stops in the air
  const WAVES = [[[-50, -48], [-30, -62], [-6, -52], [8, -43], 9.4], [[33, -29], [31, -19], [48, -10], [80, 7], 10], [[4, -23], [22, -10], [46, -4], [62, 4], 8], [[104, 21], [130, 35], [155, 49], [176, 62], 10.4], [[116, 42], [142, 57], [166, 64], [182, 74], 8.2], [[186, 62], [200, 70], [212, 77], [222, 83], 7]];
  WAVES.forEach((W, i) => { const cv = new THREE.CatmullRomCurve3(W.slice(0, 4).map(p => new THREE.Vector3(p[0], 0, p[1]))), len = cv.getLength(), n = Math.round(len / (far ? 5 : 1.5)), top = W[4], h = t => { const a = t < .42 ? Math.sin(t / .42 * Math.PI / 2) ** 1.5 : t < .68 ? .62 + .38 * (1 + Math.cos((t - .42) / .26 * Math.PI)) / 2 : .62 + .38 * Math.sin((t - .68) / .32 * Math.PI / 2); return 1 + (top - 1) * a; };
    const rows = [], o = (p, t, s, y) => [p.x - t.z * s, y, p.z + t.x * s]; for (let j = 0; j <= n; j++) { const t = j / n, p = cv.getPointAt(t), d = cv.getTangentAt(t), y = h(t); rows.push([o(p, d, -.3, y - .85), o(p, d, -.09, y - .8), o(p, d, -.09, y - .12), o(p, d, -.4, y - .1), o(p, d, -.4, y), o(p, d, .4, y), o(p, d, .4, y - .1), o(p, d, .09, y - .12), o(p, d, .09, y - .8), o(p, d, .3, y - .85)]); } P.paint.push(skin(rows, 0xaeb6b8, { closeU: true, smooth: false }));
    for (let s = 2.5, j = 0; s < len; s += 5.2, j++) { const t = s / len, p = cv.getPointAt(t), y = h(t); if (y < 1.6) continue; P.paint.push(cyl(.13, .17, y - .8, 0xb4bbbd, far ? 5 : 10, p.x, (y - .8) / 2, p.z)); if (!far) { P.metal.push(cyl(.3, .3, .05, 0x6f7779, 8, p.x, .18, p.z)); if (j % 2) P.glow.push(cyl(.09, .09, .12, 0xffe6bd, 6, p.x, .3, p.z)); } } });
  // benches, and the green light that marks the channel
  if (!far) for (const [x, z, a] of [[20, -38, .5], [10, -33, .5], [26, -28, .5], [118, 31, -.5], [136, 41, -.5], [190, 74, -.6], [205, 82, -.6], [60, 1, -.6]]) P.timber.push(put(box(3.4, .1, .8, 0x9b8367, 0, .62, 0), { at: [x, 0, z], rot: [0, a, 0] }), put(box(3, .45, .3, 0x5c5046, 0, .36, 0), { at: [x, 0, z], rot: [0, a, 0] }));
  for (const [x, z, c] of [[78, 19, 0x1c8a3a], [107, 33, 0xa52420]]) { P.paint.push(k.spire(.55, .15, 3.2, c, 4, .34)); const g = P.paint[P.paint.length - 1]; g.translate(x, 0, z); P.glow.push(cyl(.14, .14, .3, c === 0x1c8a3a ? 0x60ff90 : 0xff6050, 8, x, 3.4, z)); }
  return { parts: P };
}
