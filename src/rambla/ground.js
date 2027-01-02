import * as THREE from 'three';
import { cutGeometry } from '../land.js';
import { KERB_Y } from '../pack.js';
import { breaks, section, sections, world, offset, station, level, LANE, SQUARES } from './plan.js';

function split(points, distance, line) {
  const inside = [], outside = [];
  let a = points.at(-1), da = distance(a);
  for (const b of points) {
    const db = distance(b);
    if ((!line || b !== points[0]) && (da < 0 && db > 0 || da > 0 && db < 0)) {
      const p = a.map((v, k) => v + (b[k] - v) * da / (da - db));
      inside.push(p); outside.push(p);
    }
    if (db <= 0) inside.push(b);
    if (db >= 0) outside.push(b);
    a = b; da = db;
  }
  return [inside, outside];
}

function bounds(points) {
  const x = points.map(p => p[0]), z = points.map(p => p[1]);
  return { left: Math.min(...x), right: Math.max(...x), top: Math.min(...z), bottom: Math.max(...z) };
}
const meets = (a, b) => a.right >= b.left && a.left <= b.right && a.bottom >= b.top && a.top <= b.bottom;
const along = p => station(p[0], p[1]);
const across = p => offset(p[0], p[1]);
const cuts = sections.slice(1).map((b, i) => {
  const a = sections[i], edge = (p, key) => a[key] + (b[key] - a[key]) * (along(p) - a.s) / (b.s - a.s);
  const planes = [p => a.s - along(p), p => along(p) - b.s, p => edge(p, 'west') - across(p), p => across(p) - edge(p, 'east')];
  return { ...bounds([a, b].flatMap(q => [world(q.s, q.east), world(q.s, q.west)])), planes };
});

function outside(points, areas, line = false) {
  const box = bounds(points), min = line ? 2 : 3;
  let pieces = [points];
  for (const area of areas) {
    if (!meets(box, area)) continue;
    const next = [];
    for (const part of pieces) {
      let rest = part;
      const keep = [];
      for (const plane of area.planes) {
        const [inside, away] = split(rest, plane, line);
        if (away.length >= min) keep.push(away);
        rest = inside;
        if (rest.length < min) break;
      }
      if (rest.length < min) next.push(part); else next.push(...keep);
    }
    pieces = next;
  }
  return pieces;
}

const fan = (idx, start, n) => {
  for (let k = 2; k < n; k++) idx.push(start, start + k - 1, start + k);
};

export function ramblaTile(x, z, size) {
  const tile = { left: x, right: x + size, top: z, bottom: z + size }, areas = cuts.filter(box => meets(box, tile));
  if (!areas.length) return null;
  const clip = [p => x - p[0], p => p[0] - x - size, p => z - p[1], p => p[1] - z - size];
  function within(poly, line = false) {
    for (const plane of clip) {
      poly = split(poly, plane, line)[0];
      if (poly.length < (line ? 2 : 3)) return [];
    }
    return poly;
  }
  function trim(P, N, I) {
    const pos = Array.from(P), nor = Array.from(N), idx = [];
    const corner = i => [P[3 * i] + x, P[3 * i + 2] + z, P[3 * i + 1], N[3 * i], N[3 * i + 1], N[3 * i + 2]];
    for (let j = 0; j < I.length; j += 3) {
      const a = I[j], b = I[j + 1], c = I[j + 2], poly = [corner(a), corner(b), corner(c)];
      for (const part of outside(poly, areas)) {
        if (part === poly) { idx.push(a, b, c); continue; }
        fan(idx, pos.length / 3, part.length);
        for (const [u, v, h, nx, ny, nz] of part) { pos.push(u - x, h, v - z); nor.push(nx, ny, nz); }
      }
    }
    return [new Float32Array(pos), new Float32Array(nor), idx];
  }
  function kerbs(lines) {
    const out = [];
    for (const l of lines) {
      let chain;
      for (let i = 2; i < l.length; i += 2) {
        const segment = [[l[i - 2], l[i - 1]], [l[i], l[i + 1]]];
        for (const [a, b] of outside(segment, areas, true)) {
          if (!chain || chain.at(-2) !== a[0] || chain.at(-1) !== a[1]) { chain = [...a]; out.push(chain); }
          chain.push(...b);
        }
      }
    }
    return out;
  }
  function lay(mat, lines) {
    const P = [], U = [], I = [];
    const add = quad => {
      const poly = within(quad);
      fan(I, P.length / 3, poly.length);
      for (const [px, pz, y, s, t, u, plaza] of poly) { P.push(px, y, pz); U.push(s, t, u, plaza); }
    };
    for (let i = 1; i < breaks.length; i++) {
      const a = section(breaks[i - 1]), b = section(breaks[i]);
      if (!meets(tile, bounds([a, b].flatMap(q => [world(q.s, q.east), world(q.s, q.west)])))) continue;
      const mid = (a.s + b.s) / 2, plaza = SQUARES.some(([lo, hi]) => mid > lo && mid < hi) ? 1 : level(mid) === 1 ? 2 : 0;
      for (const side of [-1, 1]) {
        const row = q => {
          const { s, centre, half } = q, rise = level(s);
          const point = (u, y = KERB_Y) => {
            const t = side * (half + u);
            return [...world(s, centre + t), y, s, t, u, plaza];
          };
          const reach = side * ((side > 0 ? q.east : q.west) - centre) - half;
          return [point(-half), point(0), point(0, rise * KERB_Y), point(LANE, .04 + .08 * rise), point(LANE), point(reach), point(reach, -.06)];
        };
        const A = row(a), B = row(b);
        for (const k of [0, 2, 4, 5]) add(side > 0 ? [A[k], B[k], B[k + 1], A[k + 1]] : [A[k], A[k + 1], B[k + 1], B[k]]);
        if (level(mid) < 1) for (const k of [1, 4]) {
          const edge = (k === 1) === (side > 0) ? [A[k], B[k]] : [B[k], A[k]];
          const [p, q] = within(edge, true);
          if (p && Math.hypot(q[0] - p[0], q[1] - p[1]) > .001) lines.push([p[0], p[1], q[0], q[1]]);
        }
        for (const end of [A, B]) if (end[0][3] === breaks[0] || end[0][3] === breaks.at(-1)) {
          const low = p => [p[0], p[1], -.06, ...p.slice(3)];
          for (const k of [0, 2, 4]) add([end[k], end[k + 1], low(end[k + 1]), low(end[k])]);
        }
      }
    }
    if (!I.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('aRambla', new THREE.Float32BufferAttribute(U, 4));
    const N = new Float32Array(P.length);
    for (let i = 1; i < N.length; i += 3) N[i] = 1;
    g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(I);
    const mesh = new THREE.Mesh(cutGeometry(g), mat);
    mesh.receiveShadow = true;
    return mesh;
  }
  return { trim, kerbs, lay };
}
