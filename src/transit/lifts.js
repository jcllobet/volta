// Lifts between the street and the halls: a steel cabin is a carrier (docs/TRANSIT.md). The world changes while its doors are shut.
import * as THREE from 'three'; import { Shape, Way } from './kit/shape.js'; import { surface } from './kit/surface.js'; import { Floors } from './floor.js'; import { signs, hang } from './kit/signs.js'; import { H } from '../land.js'; import { emit } from '../play/bus.js';
const W = .85, D = .95, TALL = 2.25, SPEED = 1.3, soft = u => u * u * (3 - 2 * u);

function landingDoor(L, parent, y, shape) {
  const mesh = new THREE.Mesh(shape.geometry(), parent.material);
  parent.add(mesh);
  (L.landings ??= []).push({ mesh, y });
}

function kioskWall(streets, a, b) {
  const owner = streets.own;
  streets.own = null;
  try { return streets.wall(...a, ...b); }
  finally { streets.own = owner; }
}

function streetDoor(streets, door, open) {
  if (!door || open === door.open) return;
  if (open) streets.removeWall(door.wall);
  else door.wall = kioskWall(streets, door.a, door.b);
  door.open = open;
}

export class Lifts {
  constructor(below) { this.b = below; this.F = below.foot; this.F.more.push(this); this.all = []; }
  /** zones lists the bottom and top rooms. A through cabin opens on the opposite side upstairs. For an inclined lift, upperWay starts at the top sill and points out of the cabin. */
  add(S) {
    for (const L of S.lifts) { if (L.car) continue; const f = S.finishes, fr = S.frame, o = L.way.at(0), yaw = o.yaw + (fr.yaw || 0), [x, z] = S.floors.out(o.x - Math.sin(o.yaw) * (W + .06), o.z + Math.cos(o.yaw) * (W + .06)); // she steps out to the cabin's right, onto the corridor
      const steel = f.add({ kind: 'metal', color: '#aab0b2', gloss: .7 }), lamp = f.add({ kind: 'glow', color: '#fff8ea', glow: 5 }), floor = f.add({ kind: 'tactile', color: '#3b3d3f', gloss: .3, size: [3, 3] }), glass = f.add({ kind: 'plain', color: '#2b3a3c', gloss: 1 }), red = f.add({ kind: 'paint', color: S.parts?.[0]?.V.line.op === 'fgc' ? '#e4572b' : '#c3141b', gloss: .5 }) /* TMB's colour, or that of FGC */, light = { box: [-W, 0, -D, W, TALL, D], tubes: [[-.4, TALL - .05, -.6, -.4, TALL - .05, .6, .8], [.4, TALL - .05, -.6, .4, TALL - .05, .6, .8]], amb: [.12, .12, .12] }, sky = { ...light, box: [-W - .1, 0, -D - .1, W + .1, 2.9, D + .1], day: { x: 0, y: 9, z: 0, w: 30, l: 30 } };
      const s = new Shape(); s.floor(-W, -D, W, D, .002, floor).ceil(-W, -D, W, D, TALL, steel); if (L.through) { s.wall([-W, D], [-W, .5], 0, TALL, steel); s.wall([-W, -.5], [-W, -D], 0, TALL, steel); s.wall([-W, .5], [-W, -.5], 2.05, TALL, steel); } else s.wall([-W, D], [-W, -D], 0, TALL, steel); s.wall([-W, -D], [W, -D], 0, TALL, steel); s.wall([W, D], [-W, D], 0, TALL, steel); s.wall([W, -D], [W, -.5], 0, TALL, steel); s.wall([W, .5], [W, D], 0, TALL, steel); s.wall([W, -.5], [W, .5], 2.05, TALL, steel); for (const q of [-.4, .4]) s.box(q - .05, TALL - .03, -.6, q + .05, TALL - .01, .6, lamp, 'Y'); if (!L.through) { s.pipe([[-W + .06, .9, .7], [-W + .06, .9, -.7]], .02, steel); s.box(-W + .01, 1.1, -.3, -W + .02, 1.95, .3, glass); }
      const leaf = new Shape(); leaf.box(-.02, .02, 0, .02, 2.05, .5, steel); const g = new THREE.Group(), mat = surface(f, light), cab = new THREE.Mesh(s.geometry(), mat), dg = leaf.geometry(), doors = [-1, 1, ...(L.through ? [-1, 1] : [])].map(() => new THREE.Mesh(dg, mat)); g.add(cab, ...doors);
      // the box in the street and the shaft's front in the corridor
      const k = new Shape(), top = L.y1 + (fr.y || 0); k.box(-W - .12, 0, -D - .12, W + .12, 2.75, -D - .04, glass); k.box(-W - .12, 0, D + .04, W + .12, 2.75, D + .12, glass); k.box(-W - .12, 0, -D - .12, -W - .04, 2.75, D + .12, glass); k.box(W + .05, 0, -D - .12, W + .12, 2.75, -.6, glass); k.box(W + .05, 0, .6, W + .12, 2.75, D + .12, glass); for (const q of [-.56, .56]) k.box(W + .03, 0, q - .04, W + .14, 2.12, q + .04, steel); k.box(W + .05, 2.08, -.6, W + .13, 2.42, .6, red); k.box(W + .05, 2.42, -.6, W + .12, 2.75, .6, glass); k.box(-W - .16, 2.75, -D - .16, W + .16, 2.85, D + .16, steel); for (const a of [-W - .1, W + .1]) for (const b of [-D - .1, D + .1]) k.rod([a, 0, b], [a, 2.75, b], .035, steel, 8); const kiosk = L.inner ? null : new THREE.Mesh(k.geometry(), surface(f, sky)); if (kiosk) { kiosk.position.set(x, top, z); kiosk.rotation.y = -(yaw - Math.PI / 2); } const y0 = L.y0; const floors = L.inner ? [[y0, L.zone], [L.y1, L.zones?.[1] ?? L.zone]] : [[y0, L.zone]]; const far = 2 * (W + .06), back = L.upperWay || L.through && new Way([[o.x - Math.sin(o.yaw) * far, o.z + Math.cos(o.yaw) * far], [o.x - Math.sin(o.yaw) * (far + 3), o.z + Math.cos(o.yaw) * (far + 3)]]), wayOf = y => back && y === L.y1 ? back : L.way; for (const [y, zone] of floors) {
        const front = new Shape();
        front.along(wayOf(y), q => { if (L.inner) { q.wall([-.5, -.01], [-1.3, -.01], y, y + 2.6, steel); q.wall([1.3, -.01], [.5, -.01], y, y + 2.6, steel); q.wall([.5, -.01], [-.5, -.01], y + 2.05, y + 2.6, steel); } q.wall([-1.3, -.005], [-.5, -.005], y, y + 2.6, steel); q.wall([.5, -.005], [1.3, -.005], y, y + 2.6, steel); q.wall([-.5, -.005], [.5, -.005], y + 2.05, y + 2.6, steel); });
        if (S.enclosedLifts) {
          const way = wayOf(y), sill = .07;
          S.floors.lay(way, -.52, -.12, .52, sill, y, y, { zone, sound: 'metal', top: 2.05 });
          front.along(way, q => {
            q.box(.58, y + .89, -.047, .73, y + 1.24, -.01, glass);
            q.box(.627, y + 1.035, -.055, .683, y + 1.091, -.047, lamp);
            q.box(-.52, y, -.12, .52, y + .012, sill, steel);
          });
        }
        const fm = new THREE.Mesh(front.geometry(), surface(f, y === L.y1 && L.upperLight || L.light));
        if (S.enclosedLifts) {
          const closed = new Shape().along(wayOf(y), q => {
            q.box(-.51, y, .008, .51, y + 2.06, .04, steel);
            q.box(-.008, y, .005, .008, y + 2.06, .008, glass);
          });
          landingDoor(L, fm, y + (fr.y || 0), closed);
        }
        S.group.add(fm); S.zones.get(zone)?.push(fm);
      }
      const fl = new Floors(); fl.flat(-W, -D, W + .02, D, 0, { sound: 'metal', top: TALL }); for (const [a, b] of [[[-W, -D], [W, -D]], [[-W, D], [W, D]], ...(L.through ? [[[-W, -D], [-W, -.5]], [[-W, .5], [-W, D]]] : [[[-W, -D], [-W, D]]]), [[W, -D], [W, -.5]], [[W, .5], [W, D]]]) fl.wall(a, b, 0, TALL); const door = { x: W, z: 0, w: 1, side: 1, open: 0 }, car = L.car = { matrix: new THREE.Matrix4(), floor: fl, seats: [], doors: [door, ...(L.through ? [{ x: -W, z: 0, w: 1, side: -1, open: 0 }] : [])], lift: L };
      if (S.enclosedLifts && kiosk) {
        const closed = new Shape();
        closed.box(W + .01, 0, -.54, W + .04, 2.1, .54, steel);
        closed.box(W + .04, 0, -.008, W + .045, 2.1, .008, glass);
        landingDoor(L, kiosk, top, closed);
      }
      if (L.upperWay) {
        const [u, v] = S.floors.out(...L.upperWay.out(0, W + .06));
        L.upper = { x: u, z: v };
      }
      Object.assign(L, { S, g, doors, kiosk, x, z, yaw: yaw - Math.PI / 2, lo: L.y0 + (fr.y || 0), hi: top, y: (L.up ? L.y1 : L.y0) + (fr.y || 0), to: L.up ? 1 : 0, wait: 0, walls: [] }); const start = L.up && L.upper || L;
      g.position.set(start.x, L.y, start.z); g.rotation.y = -L.yaw; if (kiosk) this.b.street.add(kiosk); this.b.scene.add(g); this.F.cars.add(car); this.all.push(L); for (const [y, z] of floors) { S.floors.in(z); const w = wayOf(y); S.floors.fence(w, [-1.3, 0], [-.5, 0], y, y + 3); S.floors.fence(w, [.5, 0], [1.3, 0], y, y + 3); S.floors.fence(w, [-.5, 0], [.5, 0], y, y + 3, { edge: true, screen: S.enclosedLifts }); } S.floors.in(null); if (L.inner) continue; // between two floors of one well: no box in the street
      const c = Math.cos(L.yaw), q = Math.sin(L.yaw), P = [[W + .1, -.5], [W + .1, -D - .1], [-W - .1, -D - .1], [-W - .1, D + .1], [W + .1, D + .1], [W + .1, .5]].map(([a, b]) => [x + a * c - b * q, z + a * q + b * c]), A = this.b.G.streets;
      for (let i = 1; i < P.length; i++) L.walls.push(kioskWall(A, P[i - 1], P[i]));
      if (S.enclosedLifts) {
        L.streetDoor = { a: P[0], b: P.at(-1) };
        streetDoor(A, L.streetDoor, false);
      }
    }
  }
  drop(S) {
    for (const L of this.all) if (L.S === S) {
      L.g.removeFromParent(); L.kiosk?.removeFromParent(); this.F.cars.delete(L.car);
      streetDoor(this.b.G.streets, L.streetDoor, true);
      for (const wall of L.walls) this.b.G.streets.removeWall(wall);
      L.kiosk?.traverse(o => o.geometry?.dispose()); L.kiosk?.material.dispose();
      L.g.traverse(o => o.geometry?.dispose()); L.doors[0].material.dispose();
    }
    this.all = this.all.filter(L => L.S !== S);
  }
  update(dt) {
    const F = this.F, p = F.pos; for (const L of this.all) {
      const [front, back = front] = L.car.doors, mine = F.car === L.car;
      const at = L.y === L.hi ? 1 : L.y === L.lo ? 0 : -1;
      const d = at === 1 || at === -1 && !L.to ? back : front;
      const stop = L.upper && Math.abs(F.y - L.hi) < 1.5 ? L.upper : L;
      const near = !F.car && Math.hypot(p.x - stop.x, p.z - stop.z) < 2.6;
      let here = -1;
      if (near && !F.floor && !L.inner) here = 1;
      if (near && F.floor === L.S.floors) {
        if (Math.abs(F.y - L.lo) < 1.5) here = 0;
        else if (L.inner && Math.abs(F.y - L.hi) < 1.5) here = 1;
      }
      if (here >= 0 && at !== here && L.to === at) L.to = here;
      L.wait = Math.max(0, L.wait - dt);
      const open = at === L.to && at >= 0 && (here === at || (mine && L.wait === 0 && !L.go)) ? 1 : 0; d.open = Math.max(0, Math.min(1, d.open + (open ? 1 : -1) * dt * 1.1)); if (open && d.open < .05) this.b.G.sound.ping(880, .5, .03);
      for (const o of L.car.doors) if (o !== d) o.open = Math.max(0, o.open - dt * 1.1);
      streetDoor(this.b.G.streets, L.streetDoor, at === 1 && back.open > .6);
      if (at !== L.to && front.open === 0 && back.open === 0) {
        L.go = true;
        const end = L.to ? L.hi : L.lo, start = L.to ? L.lo : L.hi;
        const distance = L.upper ? Math.hypot(L.upper.x - L.x, L.upper.z - L.z, end - start) : Math.abs(end - start);
        L.u = (L.u ?? 0) + dt / Math.max(3.2, distance / (L.inner ? 2.4 : SPEED));
        if (L.u > .9999) {
          L.y = end; L.u = 0; L.go = false; L.wait = .3;
        } else L.y = start + (end - start) * soft(L.u);
      }
      if (L.upper) {
        const t = (L.y - L.lo) / (L.hi - L.lo);
        L.g.position.x = L.x + t * (L.upper.x - L.x);
        L.g.position.z = L.z + t * (L.upper.z - L.z);
      }
      L.g.position.y = L.y; L.g.updateMatrixWorld(true); L.car.matrix.copy(L.g.matrixWorld); L.doors.forEach((m, i) => { const o = L.car.doors[i >> 1]; m.position.set(i > 1 ? -W - .01 : W + .01, 0, i % 2 ? .5 * o.open : -.5 - .5 * o.open); }); L.car.outside = !L.inner && Math.abs(L.y - L.hi) < Math.min(.4, Math.abs(L.hi - L.lo) / 2); if (mine) {
        F.from = L.car.outside ? null : L.S.floors;
        if (L.zones && F.floor === F.from && at >= 0) F.floor.now = L.zones[at];
      }
    }
  }
  /** The cabin stands in the world that is being drawn. */
  frame() {
    const street = this.b.mode === 'street', home = street ? this.b.street : this.b.scene;
    for (const L of this.all) {
      if (L.g.parent !== home) home.add(L.g);
      L.g.visible = street && !L.inner || this.F.car === L.car || this.F.floor === L.S.floors && (L.zones || [L.zone]).includes(this.F.floor.now);
      if (L.landings) for (const { mesh, y } of L.landings) mesh.visible = !L.g.visible || L.y !== y;
    }
  }
  key(k) { const L = this.F.car?.lift; if (k !== 'use' || !L || L.go) return false; L.to = L.to ? 0 : 1; L.wait = 0; emit('lift', { up: !!L.to }); return true; }
  hint() { const L = this.F.car?.lift; return L && !L.go ? !L.inner && Math.abs(L.hi - L.lo) < 1 ? `<kbd class="tap">E</kbd> ${L.to ? 'Into the station' : 'Out to the street'}` : L.inner ? `<kbd class="tap">E</kbd> ${L.inner[L.to ? 0 : 1]}` : `<kbd class="tap">E</kbd> ${L.to ? L.lo < L.hi ? 'Down to the trains' : 'Up to the trains' : L.lo < L.hi ? 'Up to the street' : 'Down to the street'}` : ''; }
}
