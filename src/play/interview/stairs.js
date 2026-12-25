// The way up to the company's floor: a staircase for each kind of house, a lift from the sixth floor on, a hallway on the ground floor. Every storey stands at its true height and carries its true name; the film cuts from one to a higher one.
// Seen from above the stair winds round an open well: from a landing (doors, z > 0) the first flight goes up on the right to -z, the half landing with the window lies at z < 0, the second flight comes back on the left.
import { THREE, box, cyl, lathe, rbox, rod, tube, torus, ball, plate, archPts, hash, paint } from '../../kit.js'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'; import { put, Place, DRAW, THING, light, sash, rnd } from './room.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, F1 = "'Archivo Narrow', 'Arial Narrow', sans-serif";
/** Measures of every stair: risers in a flight, height and depth of a step, width of a flight, width of the well, depth of the landings. h: a storey, e: where the flights begin and end, X: middle of a flight, wall, back, front: the walls. */
export const M = { n: 10, rise: .17, run: .28, wide: 1.15, well: 1.7, land: 2.1, half: 1.25 }; Object.assign(M, { h: M.n * 2 * M.rise, e: (M.n - 1) * M.run / 2, X: (M.well + M.wide) / 2, wall: M.well / 2 + M.wide }); Object.assign(M, { back: -M.e - M.half, front: M.e + M.land }); const RAIL = .92, IN = M.well / 2 + .4;
// ---- names of floors
const ORD = n => n + ({ 1: 'r', 2: 'n', 3: 'r', 4: 't' }[n] || 'è');
/** What the plate of a company says when nobody knows: '4t 1a'. */
export const floorOf = (level, o) => o || (level ? `${ORD(level)} 1a` : 'Baixos');
/** The names of the storeys 0..level, the last one as the plate says: ['Baixos', 'Principal', '1r', '2n']. */
export function storeys(level, floor) { const top = floorOf(level, floor).replace(/\s+\d+[aª]$/, ''), k = parseInt(top, 10), off = Number.isFinite(k) && level - k > 0 && level - k < 3 ? level - k : 0; return Array.from({ length: level + 1 }, (_, i) => i === level ? top : !i ? 'Baixos' : i > off ? ORD(i - off) : i === off ? 'Principal' : 'Entresol'); }
/** Is the way up a stair, a lift or only a hallway? */
export const way = (level, house) => !level ? 'hall' : level > 5 || house === 'tower' ? 'lift' : 'stairs';
// ---- the way of the feet
/** Steps from landing n to landing n + 1, one for each foot, for Actor.climb(); `to` [x, z]: where she stops on the landing. */
export function steps(n, to = null) {
  const F = [], y0 = n * M.h, dz = .24, slope = M.rise / M.run, go = (x, y, z, rail = null) => F.push({ x, y, z, rail }), y1 = y0 + M.h / 2, yr = RAIL + dz * slope; go(IN, y0, M.e + .75); go(IN, y0, M.e + .22, [M.well / 2, y0 + yr - .1, M.e - .02]); for (let i = 1; i < M.n; i++) go(IN, y0 + i * M.rise, M.e - (i - .5) * M.run, [M.well / 2, y0 + i * M.rise + (i > 8 ? RAIL + .05 : yr), Math.max(-M.e, M.e - (i - .5) * M.run - dz)]);
  for (let i = 0; i <= 6; i++) { const a = i / 6 * PI; go(Math.cos(a) * IN, y1, -M.e - .17 - Math.sin(a) * .4, [Math.max(-M.well / 2, Math.min(M.well / 2, Math.cos(a) * M.well * .62)), y1 + RAIL + .02, -M.e - .06]); } for (let i = 1; i < M.n; i++) go(-IN, y1 + i * M.rise, -M.e + (i - .5) * M.run, [-M.well / 2, y1 + i * M.rise + (i > 8 ? RAIL : yr), Math.min(M.e, -M.e + (i - .5) * M.run + dz)]);
  const y2 = y0 + M.h; go(-IN, y2, M.e + .2, [-M.well / 2, y2 + RAIL, M.e]); if (to) walkTo(F, to); return turn(F);
}
/** Goes on over the flat from the last step to a place, and puts both feet there side by side. */
export function walkTo(F, [x, z], pace = .5) { const a = F.at(-1), d = Math.hypot(x - a.x, z - a.z), k = Math.max(1, Math.round(d / pace)); for (let i = 1; i <= k; i++) F.push({ x: a.x + (x - a.x) * i / k, y: a.y, z: a.z + (z - a.z) * i / k, rail: null }); F.push({ ...F.at(-1) }); return F; }
/** Which way she faces on each step: along the line. */
export function turn(F) { F.forEach((q, i) => { let a = F[Math.max(0, i - 1)], b = F[Math.min(F.length - 1, i + 1)]; if (Math.hypot(b.x - a.x, b.z - a.z) < .01) a = F[Math.max(0, i - 2)]; q.yaw = Math.atan2(b.x - a.x, -(b.z - a.z)); }); return F; }
