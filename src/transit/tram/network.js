const PERIOD = 600;
const LINES = {
  T1: [6, 0, 0, 0], T2: [7, 200, 1, 0], T3: [6, 80, 0, 0],
  T4: [4, 86, 0, 0], T5: [6, 24, 0, 0], T6: [5, 324, 1, 1], D31: [6, 446, 1, 0],
};
const mod = (x, n) => x - Math.floor(x / n) * n;
const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

function stop(s, id) {
  const dx = Math.sin(s.yaw), dz = -Math.cos(s.yaw);
  const platforms = s.tracks.map(([x, z, side]) => {
    const width = s.island ? Math.abs((s.tracks[0][0] - s.tracks[1][0]) * dz - (s.tracks[0][1] - s.tracks[1][1]) * dx) - 2.7 : 2.55;
    return { x, z, dx, dz, side, width, calls: [] };
  });
  return { ...s, id, platforms, calls: [], lines: [] };
}

function rail(from, to, [i, j, ...path]) {
  const a = from.platforms[i], b = to.platforms[j], points = [a];
  for (let k = 0; k < path.length; k += 2) points.push({ x: path[k], z: path[k + 1] });
  points.push(b);
  const track = [a, tangent(a, points[1])];
  const end = tangent(b, points.at(-2));
  if (gap(a, points[1]) < 19) points.splice(1, 1);
  if (gap(b, points.at(-2)) < 19) points.splice(-2, 1);
  points[0] = track[1]; points[points.length - 1] = end;
  for (let k = 1; k < points.length - 1; k++) {
    const p = points[k], left = points[k - 1], right = points[k + 1];
    const approach = gap(left, p), run = gap(right, p);
    const reach = Math.min(20, approach * .45, run * .45);
    const x = (left.x - p.x) / approach, z = (left.z - p.z) / approach;
    const u = (right.x - p.x) / run, v = (right.z - p.z) / run;
    if (x * u + z * v < -.995) { track.push(p); continue; }
    for (let i = 0; i <= 4; i++) {
      const l = reach * (1 - i / 4) ** 2, r = reach * (i / 4) ** 2;
      track.push({ x: p.x + l * x + r * u, z: p.z + l * z + r * v });
    }
  }
  track.push(end, b);
  return polyline(track);
}

function tangent(p, other) {
  const length = 17 * Math.sign(p.dx * (other.x - p.x) + p.dz * (other.z - p.z));
  return { x: p.x + length * p.dx, z: p.z + length * p.dz };
}

function polyline(points) {
  const metres = [0];
  for (let k = 1; k < points.length; k++) metres.push(metres[k - 1] + gap(points[k], points[k - 1]));
  const length = metres.at(-1);
  function point(m, out) {
    let lo = 0, hi = points.length - 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (metres[mid] < m) lo = mid; else hi = mid;
    }
    const t = (m - metres[lo]) / (metres[hi] - metres[lo]);
    out.x = points[lo].x + (points[hi].x - points[lo].x) * t;
    out.z = points[lo].z + (points[hi].z - points[lo].z) * t;
    return out;
  }
  return { a: points[0], b: points.at(-1), points, length, point };
}

function leg(edges, from, to) {
  const direct = edges.get(from.id + ':' + to.id), edge = direct || edges.get(to.id + ':' + from.id);
  const way = direct ? edge.forward : edge.reverse;
  return { from, to, edge, way, back: !direct, start: direct ? way.a : way.b, end: direct ? way.b : way.a };
}

function fit(l, end, platform) {
  const at = l[end];
  if (platform === at) return;
  const way = l.way, first = (end === 'start') !== l.back;
  const points = [platform];
  for (let m = 4; m < way.length; m += 4) {
    const p = way.point(first ? m : way.length - m, {});
    if (m < 104) {
      const t = Math.min(1, (104 - m) / 80), ease = t * t * (3 - 2 * t);
      p.x += (platform.x - at.x) * ease; p.z += (platform.z - at.z) * ease;
    }
    points.push(p);
  }
  points.push(first ? way.b : way.a);
  if (!l.edge.switches.some(s => s.a === platform && s.b === at)) {
    l.edge.switches.push({ a: platform, b: at, track: polyline(points.slice(5, 27)) });
  }
  l.way = polyline(first ? points : points.reverse());
  l[end] = platform;
}

function position(l, m, out) {
  return l.way.point(l.back ? l.way.length - m : m, out);
}

function line(edges, id, stops) {
  const [count, offset, first, last] = LINES[id], cycle = count * PERIOD, planned = id === 'D31';
  const route = { id, stops, cycle, offset, planned, calls: [] };
  const sections = stops.slice(1).map((b, i) => leg(edges, stops[i], b));
  const duration = sections.map(l => 12 + l.way.length / 8.5);
  const turn = 40, dwell = 23, scale = (cycle / 2 - turn - (stops.length - 2) * dwell) / duration.reduce((s, t) => s + t, 0);
  let arrive = 0;
  for (const dir of [1, -1]) {
    const list = dir > 0 ? stops : stops.slice().reverse();
    const destination = list.at(-1);
    for (let i = 0; i + 1 < list.length; i++) {
      const l = dir > 0 ? sections[i] : leg(edges, list[i], list[i + 1]);
      if (!i) fit(l, 'start', l.from.platforms[dir > 0 ? first : last]);
      if (i === list.length - 2) fit(l, 'end', l.to.platforms[dir > 0 ? last : first]);
      const depart = arrive + (i ? dwell : turn), travel = duration[dir > 0 ? i : duration.length - i - 1] * scale;
      const p = position(l, 4, {});
      const side = l.start.side * Math.sign(l.start.dx * (p.x - l.start.x) + l.start.dz * (p.z - l.start.z)) * dir;
      const q = { ...l, route, destination, dir, arrive, depart, travel, side };
      l.from.calls.push(q); l.start.calls.push(q); route.calls.push(q);
      if (!l.from.lines.includes(id)) l.from.lines.push(id);
      arrive = depart + travel;
    }
  }
  return route;
}

/** A bidirectional tram keeps the same front and the same floor when it changes ends. */
class Tram {
  constructor(route, index) {
    this.route = route; this.start = route.offset + index * PERIOD;
    this.a = {}; this.b = {};
  }
  move(seconds) {
    const r = this.route, time = mod(seconds - this.start, r.cycle);
    let q = this.call;
    if (!q || time < q.arrive || time >= q.depart + q.travel) q = this.call = r.calls.findLast(c => c.arrive <= time);
    const t = time - q.depart;
    this.stop = t <= 0 ? q.from : null;
    this.left = t <= 0 ? -t : q.travel - t;
    this.open = Math.min(1, Math.max(0, Math.min(time - q.arrive - .6, -t - .6) / 1.4));
    const ramp = Math.min(10, q.travel / 3), speed = q.way.length / (q.travel - ramp);
    this.m = t <= 0 ? 0 : t < ramp ? speed * t * t / (2 * ramp) : t > q.travel - ramp ? q.way.length - speed * this.left * this.left / (2 * ramp) : speed * (t - ramp / 2);
    this.pose(0, this);
  }
  pose(z, out) {
    const q = this.call, m = this.m - z * q.dir;
    position(q, m, out);
    const a = position(q, m - 3 * q.dir, this.a), b = position(q, m + 3 * q.dir, this.b);
    out.yaw = Math.atan2(b.x - a.x, a.z - b.z);
    return out;
  }
}

/** Seconds to the next departure on each service, including a tram already at the platform. */
export function departures(calls, seconds) {
  return calls.map(call => ({ call, wait: mod(call.depart + call.route.offset - seconds, PERIOD) })).sort((a, b) => a.wait - b.wait);
}

export function network(data) {
  const stops = data.stops.map(stop), edges = new Map(), routes = [];
  for (const [a, b, f, r] of data.links) {
    const from = stops[a], to = stops[b];
    edges.set(a + ':' + b, { from, to, switches: [], forward: rail(from, to, f), reverse: rail(from, to, r), planned: !!(from.planned || to.planned) });
  }
  const ends = new Uint8Array(stops.length);
  for (const e of edges.values()) { ends[e.from.id]++; ends[e.to.id]++; }
  for (const s of stops) s.terminal = ends[s.id] === 1;
  for (const [id, ids] of Object.entries(data.routes)) {
    routes.push(line(edges, id, ids.map(i => stops[i])));
  }
  const fleet = () => routes.flatMap(r => Array.from({ length: r.cycle / PERIOD }, (_, i) => new Tram(r, i)));
  return { stops, edges, cars: fleet(), fleet };
}

let ready;
export function tramNetwork() {
  return ready ??= fetch('./data/transit/tram.json').then(r => {
    if (!r.ok) throw new Error(`tram network: ${r.status}`);
    return r.json();
  }).then(network);
}
