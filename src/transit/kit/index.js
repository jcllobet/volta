// Builds a station: await build(id, below) -> S. What S is, and how a station with a file of its own joins in, stands in docs/TRANSIT.md ("A special station").
import * as THREE from 'three';
import { Shape } from './shape.js'; import { Finishes, surface, COMMON } from './surface.js'; import { Floors } from '../floor.js'; import { OWN } from '../special/list.js';

/** An empty station in its frame: x, z in game metres, y the true height of the platform, yaw the way its tracks run. In the frame -z is that way, +x its right hand, y 0 the platform. */
export function station(id, frame, facts = {}) {
  const group = new THREE.Group(); group.name = 'station ' + id; group.position.set(frame.x, frame.y, frame.z); group.rotation.y = -(frame.yaw || 0);
  const S = { id, facts, frame, group, floors: new Floors(frame), finishes: new Finishes(), mouths: [], ticks: [], readers: [], seats: [], lifts: [], spots: [], start: null, live: false,
    /** One room: fn(shape) puts the shapes in, light says how it is lit (surface.js). Its mesh is added and given back. */
    room(light, fn) { const s = new Shape(); fn(s); const m = s.mesh(S.finishes, light); m.matrixAutoUpdate = false; group.add(m); return m; },
    /** A place of the frame in the world: { x, z, y, yaw }. */
    world(x, y, z, yaw = 0) { const [X, Z] = S.floors.out(x, z); return { x: X, z: Z, y: y + (frame.y || 0), yaw: yaw + (frame.yaw || 0) }; },
    dispose() { group.traverse(o => { if (o.isMesh) { o.geometry.dispose(); for (const m of [].concat(o.material)) { if (m.map?.userData?.own) m.map.dispose(); m.dispose(); } } }); } };
  return S;
}
/** Handed to every special station. */
export const K = { THREE, Shape, Finishes, surface, COMMON, Floors, station };

export async function build(id, below) {
  if (id === 'test') return (await import('./testhall.js')).build(K, below);
  const own = OWN[id], file = own && await import(`../special/${id}.js`); let S;
  if (own === 'whole') { const facts = await fetch(`./data/transit/stations/${id}.json`).then(r => r.ok ? r.json() : {}).catch(() => ({})); S = station(id, file.frame(facts, below), facts); } else throw new Error('no plan of ' + id);
  await file?.add?.(K, S); S.start ??= S.world(0, 0, 0); return S;
}
