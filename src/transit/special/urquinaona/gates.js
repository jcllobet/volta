// The gates as src/transit/card.js opens them, the glass wings that move with them, the openings to the street and where people stand and walk.
import { material, K } from './light.js'; import { Bag } from './mesh.js'; import { EDGE, HILL, SEA, UP, HALL1, HALL2 } from './plan.js'; import { SQUARE, JONQ } from './halls.js';

export function gates(k, S) {
  const { THREE } = k, B = new Bag(); B.quad([[0, .22, 0], [.31, .22, 0], [.31, 1.75, 0], [0, 1.75, 0]], [0, 0, 1], { c: 0xc3d0cd, gl: .95, y: 90 }); B.box([0, .22, -.012], [.03, 1.75, .012], { c: 0x9a9994, gl: .7, k: K.STEEL });
  const L = S.gateSets, wing = B.mesh(material({ lines: [], sky: [.42, .43, .42], ground: [.3, .3, .29], glass: true }), 'wings'), M = new THREE.Matrix4(), R = new THREE.Matrix4(), H = new THREE.Matrix4(), wings = [];
  for (const q of L) for (const s of [-1, 1]) { const m = new THREE.Mesh(wing.geometry, wing.material); m.name = 'wing'; m.matrixAutoUpdate = false; S.group.add(m); wings.push({ m, q, s, was: -1 }); }
  const set = w => { const a = w.q.g.open * 1.45; M.makeRotationY(-w.q.yaw); M.setPosition(w.q.x, w.q.y, w.q.z); R.makeRotationY(w.s < 0 ? -a : Math.PI + a); R.setPosition(w.s * .325, 0, 0); w.m.matrix.copy(H.multiplyMatrices(M, R)); w.m.matrixWorldNeedsUpdate = true; };
  wings.forEach(set); S.ticks.push(() => { for (const w of wings) if (w.was !== w.q.g.open) { w.was = w.q.g.open; set(w); } });
  // way: from the paid side to the street
  for (const { g, x, y, z, yaw } of L) { g.at = S.world(x, y, z); g.way = S.frame.yaw + (y > 6 ? 0 : JONQ.yaw - Math.PI / 2); g.fgc = false; g.station = S.id; g.line = 'L4'; }

  // ---- the two openings
  S.wells = []; for (const e of S.exits) { const sq = e.id === 'E.42401', half = sq ? 2.12 : 1.72, long = e.len - (sq ? 1.1 : 1.15), yaw = e.yaw, up = [Math.sin(yaw), -Math.cos(yaw)], foot = [e.x - up[0] * long, e.z - up[1] * long], mid = [e.x - up[0] * long / 2, e.z - up[1] * long / 2], w = S.world(mid[0], e.y, mid[1], yaw + Math.PI);
    S.wells.push({ kind: sq ? 'square' : 'corner', x: foot[0], y: e.y, z: foot[1], yaw, half, long }); S.mouths.push({ id: e.id, station: S.id, door: { x: w.x, z: w.z, yaw: w.yaw, kind: sq ? 1 : 0, id: e.id }, x: w.x, z: w.z, yaw: w.yaw, top: w.y, zone: sq ? 'square' : 'street2', S, half, open: long }); }
  // ---- where people wait, and the ways they walk
  S.parts = [1, -1].map(s => ({ zone: s > 0 ? 'p1' : 'p2', y: 0, side: s, V: { line: { id: 'L4' } } }));
  for (const s of [1, -1]) for (let i = 0; i < 11; i++) S.spots.push({ ...S.world(s * (EDGE + 1.5 + (i * 37 % 10) / 10), 0, HILL + 6 + i * (SEA - HILL - 12) / 10), side: s, part: 'L4' });
  const W = (x, y, z) => S.world(x, y, z), J = (a, b, y = HALL2) => { const [c, q] = [Math.cos(JONQ.yaw), Math.sin(JONQ.yaw)], z = SEA + 16.6; return W(JONQ.x + a * c - b * q, y, z + a * q + b * c); }, top = JONQ.len + 2.2;
  for (const s of [1, -1]) {
    S.routes.push({ door: 'E.42401', zones: [s > 0 ? 'p1' : 'p2', 'ups1', 'h-tiquets', 'square'], part: s > 0 ? 'p1' : 'p2', side: s, pts: [W(s * 4.6, 0, HILL + 3), W(s > 0 ? 4.2 : -5.2, 0, HILL - .5), W(s > 0 ? 4.2 : -5.2, UP, HILL - 10.3), W(1.8, UP, -53), W(1.6, UP, -55.8), W(-1.3, UP, -59), W(-1.4, UP, -62.6), W(.7, UP, -66.4), W(4.7, UP, -70.6), W(9.6, UP, -75.2), W(11, UP, -77.1), W(13.6, UP, -77.1), W(25.6, HALL1, -77.1), W(28.5, HALL1, -79.4), W(28.56, HALL1, -80.2), W(28.56, HALL1, -83.2), W(28.2, HALL1, -87), W(28.1, HALL1, -89.2), W(28.1, SQUARE.top, -98.7), W(28.1, SQUARE.top, -100.4)] });
    S.routes.push({ door: 'E.42411', zones: [s > 0 ? 'p1' : 'p2', 'rooms2', 'hall2', 'street2'], part: s > 0 ? 'p1' : 'p2', side: s, pts: [W(s * 4.8, 0, SEA - 2), W(s * 5.0, 0, SEA + .1), W(s * 5.0, HALL2, SEA + 8.6), W(5.2, HALL2, SEA + 9.7), J(0, -.4), J(0, -JONQ.len + .5), J(.3, -JONQ.len - 2.37), J(-.7, -JONQ.len - 2.37), J(-4.3, -JONQ.len - 2.37), J(-10.4, -top), J(-19.1, -top, JONQ.top), J(-20.8, -top, JONQ.top)] });
  }
}
