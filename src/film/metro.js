// The metro of the film: the yellow line at Urquinaona as the game has it, one to one, and a train of the 2100 series. A stage of its own (SETS in src/film.js): no town, no timetable; everything on it is a plain function of the shot's time.
// The stage is the station's own frame (src/transit/special/urquinaona/plan.js): x across, + the side of track 1; y above the platform; z along it, + towards the sea. The train comes out of the old tunnel at the sea end and runs towards -z.
// Of the guest one sees boots, a coat, a glove and a blurred shoulder: no shot of this page may show more.
import * as THREE from 'three';
import { U, clamp, hash, lerp } from '../data.js';
import { build } from '../transit/kit/index.js';
import { at as clockAt, hold as holdClock, real as realClock } from '../transit/clock.js';
import { shapes, Train } from '../transit/stock/index.js';
import { SEA, TRACK, RAIL, FAR, OUT } from '../transit/special/urquinaona/plan.js';
import { SIDE, turn, RELAX } from '../hero/body.js';
import { INDEX } from '../hero/rig.js';
import { walk } from '../hero/acts.js';
import { sole } from '../play/moves.js';
import { alone } from './office.js';
import { Santa } from './santa.js';
import { Hero } from '../hero.js';
import { solve, lookTo } from '../hero/acts.js';
import { STIR } from '../hero/skin.js';
import { strike } from './keyart.js';
import { Player } from './player.js';
import { gate, card } from './gate.js';
import { track, smooth } from './track.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), E = (x, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ')), RAD = Math.PI / 180;
const FLOOR = .05; // the floor of the car above the platform
const STAIR = { x: 28.12, z: -89.6, y: 9.7, rise: 3.92 / 26, deep: .3 }; // the steps from the square: foot of the lowest, height and depth of one (halls.js)
const HALL = 9.7;

// ---------- the guest on foot and seated
class Guest extends Santa {
  put() {} // where he stands is said by place()
  pose(q, t, cam) { return super.pose(q, t, cam, { P: P => Object.assign(P, this.act) }); }
  /** P: his pose in his own frame (facing -z), standing at x, y, z and turned by yaw; wind: how the coat flies */
  place(P, x, y, z, yaw, t, wind = 0) { this.act = P; this.o.wind = wind; this.root.position.set(x, y, z); this.root.quaternion.copy(E(0, -yaw, 0)); this.set({ x: 0, y: 0, z: 0, v: 0, crank: 0, steer: 0, lean: 0, pedal: 0 }, t, null); this.bike.visible = this.M.helmet.visible = false; this.root.updateMatrixWorld(true); }
}
/** Down the steps, one foot on each, T seconds a step. n: the step he is on at second 0. */
function down(t, n, T) {
  const P = walk(0, () => [0, 0, 0], .5), here = n - t / T - .9, zOf = k => -(n - k) * STAIR.deep, yOf = k => k * STAIR.rise;
  for (const s of ['L', 'R']) { const ph = s === 'L' ? 0 : 1, i = Math.floor((t / T - ph) / 2), u = t / T - ph - i * 2, a = n - ph - i * 2, w = clamp((u - 1.12) / .88, 0, 1), e = smooth(w), y = lerp(yOf(a), yOf(a - 2), smooth(clamp((w - .25) / .75, 0, 1))) + .07 * Math.sin(Math.PI * Math.min(1, w * 1.6)) * (w < .625 ? 1 : 0), heel = w > 0 ? lerp(.55, .30, e) : u < .25 ? .30 * (1 - u / .25) : .5 * smooth((u - .7) / .42);
    P['foot' + s] = { ...sole(s, (s === 'L' ? -1 : 1) * .10, y, lerp(zOf(a), zOf(a - 2), e) - .17, heel), pole: V(s === 'L' ? -.12 : .12, 0, -1) }; }
  const sway = Math.sin(t / T * Math.PI); P.hip = V(.022 * sway, yOf(here) + .90 + .012 * Math.cos(t / T * 2 * Math.PI), zOf(here) + .02); P.hips = E(-.02, .06 * sway, .03 * sway); P.chest = E(-.04, -.05 * sway, 0); P.head = E(-.3, 0, 0);
  for (const [s, m] of [['L', -1], ['R', 1]]) { const q = sway * m * .20; P['hand' + s] = { p: P.hip.clone().add(V(m * .30, -.03, -.05 - q)), q: null, pole: V(m * .35, -.1, 1), grip: RELAX, lift: 0 }; } return P;
}
/** The gloved hand that holds the card between thumb and fingers. */
const PINCH = { thumb: [.30, .28, .12, 0], index: [.62, .30, .12, 0], middle: [.70, .36, .16, 0], ring: [.95, .8, .4, 0], little: [1.05, .9, .5, 0] };
/** Soft dark where a sole meets the floor. */
function blob() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.75)'); r.addColorStop(.5, 'rgba(0,0,0,.34)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.scale.set(.24, 1, .44); return m; }

// ---------- the tunnel seen from the seat: walls that go by, a lamp every five metres on both sides
const LAMP = 5;
function tube() {
  const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = '#0b0a0a'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 900; i++) { const v = 8 + 34 * hash(i, 3); g.fillStyle = `rgba(${v + 6},${v},${v - 4},${.10 + .25 * hash(i, 4)})`; const w = 10 + 90 * hash(i, 5), x = hash(i, 1) * W, y = hash(i, 2) * H; g.fillRect(x, y, w, 2 + 26 * hash(i, 6)); g.fillRect(x - W, y, w, 2 + 26 * hash(i, 6)); }
  for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(k * W / 4, 0, 9, H); } for (const y of [206, 226, 300, 330, 352]) { g.fillStyle = '#050505'; g.fillRect(0, y, W, 7); g.fillStyle = 'rgba(120,105,85,.35)'; g.fillRect(0, y, W, 1.5); }
  g.globalCompositeOperation = 'lighter'; for (const x of [W / 2]) { const r = g.createRadialGradient(x, 150, 4, x, 150, 330); r.addColorStop(0, 'rgba(255,214,150,.75)'); r.addColorStop(.12, 'rgba(210,150,90,.34)'); r.addColorStop(.5, 'rgba(90,60,36,.14)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H); }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = THREE.RepeatWrapping; map.repeat.set(12, 1); map.anisotropy = 8; const G = new THREE.Group(), m = new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide }), lamp = new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 7.2, 4.8) });
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(12 * LAMP, 5), m); w.rotation.y = -s * Math.PI / 2; w.position.set(s * 2.15, 1.1, 0); G.add(w); for (let i = -6; i <= 6; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(.05, .07, .62), lamp); l.position.set(s * 2.08, 1.62, i * LAMP); G.add(l); } }
  G.userData.go = metres => { G.position.z = ((metres % LAMP) + LAMP) % LAMP; }; G.userData.free = () => { map.dispose(); }; return G;
}

/** What shines in leather, eyes and cloth: a long pale hall with rows of tubes, the band of the line along its walls. */
function shine(r) {
  const S = new THREE.Scene(), box = (x, y, z, w, h, d, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), side: THREE.DoubleSide })); m.position.set(x, y, z); S.add(m); }; box(0, 0, 0, 12, 3.6, 40, [.30, .285, .25]); box(0, -1.7, 0, 12, .05, 40, [.15, .14, .125]); for (const s of [-1, 1]) { box(s * 5.9, -.9, 0, .05, 1.0, 40, [.60, .34, .01]); box(s * 3, 1.5, 0, .3, .05, 36, [8, 7.8, 7.2]); }
  const pm = new THREE.PMREMGenerator(r), rt = r.getRenderTarget(), tone = r.toneMapping; r.toneMapping = THREE.NoToneMapping; const e = pm.fromScene(S, .03, .1, 60); r.setRenderTarget(rt); r.toneMapping = tone; pm.dispose(); return e;
}

/** S.play: { others: people who wait on the platforms, train: { in, v, stop }, parts: [[t, 'steps' | 'gate' | 'platform' | 'doors' | 'ride' | 'leave'], ...], tap, open, shut, steps, neta, iaia }: seconds of the shot. */
export async function metro(L, S) {
  const back = alone(), keep = [U.uNight, U.uWet, U.uDay].map(u => [u, u.value]), q = S.play; U.uNight.value = U.uWet.value = 0; U.uDay.value = 1; holdClock(); clockAt('20261223', 18.4 * 3600);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(1.5, 1.12, .74); // the last sun over the square, at the top of the steps
  const below = { G: {}, foot: { pos: { x: 0, z: 0 } } }, [St, Off, stock, neta, iaia, ...others] = await Promise.all([build('urquinaona', below), build('maragall', below), shapes('2100'), new Player({ id: 'film-neta', y: FLOOR, sit: .455, seed: 5, ...q.neta }).load(), new Player({ id: 'film-iaia', y: FLOOR, sit: .475, seed: 9, ...q.iaia }).load(), ...(q.others || []).map((o, i) => new Player({ y: 0, seed: 11 + i * 3, ...o }).load())]);
  St.group.position.set(0, 0, 0); St.group.rotation.set(0, 0, 0); scene.add(St.group); for (const z of [FAR, OUT]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(60, 9), new THREE.MeshBasicMaterial({ color: 0, side: THREE.DoubleSide })); m.position.set(z < 0 ? -20 : 0, -.6, z); St.group.add(m); } St.group.updateMatrixWorld(true);
  const stop = Off.parts.find(p => p.V?.line?.id === 'L4'), far = new THREE.Group(); { const A = stop.V.A; far.rotation.y = A.yaw; far.position.copy(V(-A.x, -A.y, -A.z).applyAxisAngle(V(0, 1, 0), A.yaw)).add(V(TRACK, 0, 0)); far.add(Off.group); scene.add(far); far.updateMatrixWorld(true); for (const [k, L] of Off.zones) for (const o of L) o.visible = k === stop.zone; } // where he gets off: Maragall, further up the line, one of the few without a wall between its tracks, laid so that its track is the one the train stands on
  const rooms = z => { if (rooms.now === z) return; rooms.now = z; const near = St.floors.round(z, 3); for (const [k, L] of St.zones) for (const o of L) o.visible = near.has(k); };
  rooms('h-tiquets'); const own = St.gateSets[q.gate.at], machine = gate(L.renderer, scene, [own.x - .46, own.y, own.z - .95], St.group.children.filter(o => o.name === 'wing').slice(q.gate.at * 2, q.gate.at * 2 + 2)); scene.add(machine.G);
  // the train, and the car the scene plays in: its middle is the origin of `car`
  const T = new Train(stock, { id: 'L4', name: 'L4', color: '#f7c100', text: '#111' }), mid = T.info.at[2], car = new THREE.Group(), way = tube(); scene.add(T.group, car, ...others.map(o => o.face)); T.detail(true); car.position.set(TRACK, 0, q.train.stop + mid); car.add(neta.face, iaia.face, way); car.updateMatrixWorld(true); for (const p of [neta, iaia]) { p.eye = p.face.eyes(); const thin = p.face.d.parts.find(k => k[0] === 'skin')[1].attributes.thin; for (let i = 0; i < thin.count; i++) thin.array[i] *= q.pitch ? q.pitch.thin : .15; } /* under the tubes of a train thin lids would glow red */
  T.tell({ stops: ['Jaume I', 'Urquinaona', 'Passeig de Gràcia', 'Girona', 'Verdaguer', 'Joanic', 'Alfons X', 'Guinardó', 'Maragall', 'Llucmajor', 'Via Júlia', 'Trinitat Nova'], i: 1, at: true, to: 'Trinitat Nova', number: '416', clock: '18:24', side: 1 });
  const front = t => { const u = t - q.train.in, v = q.train.v, far = SEA - q.train.stop, a = v * v / 2 / far, e = v / a; return u < 0 ? SEA - v * u : u > e ? q.train.stop : SEA - v * u + a * u * u / 2; };
  const guest = new Guest(); await guest.load(scene); guest.role({ who: 'hidden', wind: 0, tray: [], cuff: q.cuff ?? 0 }); const shoes = [blob(), blob()]; scene.add(...shoes);
  const rosie = q.rosie ? await new Hero(scene).load('film') : null; /* the key art: she stands in his place */ const ticket = card(), hand = guest.body.bones[INDEX.handR]; hand.add(ticket); { const H = SIDE.R; ticket.position.copy(H.pt(...q.gate.held)).sub(H.pt(0, 0, 0)); ticket.quaternion.copy(turn(V(1, 0, 0), V(0, 1, 0), H.d, H.n.clone().negate())); }
  // light for people and cloth: the station's own shaders do not need it
  const env = shine(L.renderer); scene.environment = env.texture; scene.environmentIntensity = .75; neta.face.traverse(o => { if (o.material?.name === 'faceEye') { o.material.envMap = env.texture; o.material.envMapIntensity = 1.4; } }); /* the lamps of the car stand in her eyes */ const sky = new THREE.HemisphereLight(0xfff4e2, 0x6d6252, .6), key = new THREE.DirectionalLight(0xfff2dc, 1.6), sh = key.shadow; key.castShadow = true; sh.mapSize.set(2048, 2048); sh.camera.left = sh.camera.bottom = -2.2; sh.camera.right = sh.camera.top = 2.2; sh.camera.near = .5; sh.camera.far = 14; sh.bias = -.0005; sh.normalBias = .012; sh.camera.updateProjectionMatrix(); const sweep = [0, 1].map(() => new THREE.PointLight(0xffc98a, 0, 7, 1.6)); scene.add(sky, key, key.target, ...sweep);
  const lamps = St.group.children.flatMap(o => o.isMesh && o.material.uniforms?.uHall?.value === 1 ? [o.material.uniforms] : []), SLOT = 4, lent = lamps.map(u => ['uA', 'uB', 'uC'].map(k => u[k].value[SLOT].clone())); if (q.dim) for (const u of lamps) for (const v of u.uC.value) { v.x *= q.dim[0]; v.y *= q.dim[1]; v.z *= q.dim[2]; } lent.forEach((l, i) => l[2].copy(lamps[i].uC.value[SLOT])); /* dim: [r, g, b], the lamps of the hall turned down for a picture */ let last = null; // all ten lines of the hall are taken: the one over the white wall at the mountain end, sixty metres behind the lens, is lent to the train
  const part = t => { let k = q.parts[0]; for (const p of q.parts) if (t >= p[0] - 1e-6) k = p; return k; }, aim = (x, y, z, from, k, c = 0xfff2dc) => { key.target.position.set(x, y, z); key.position.set(x + from[0], y + from[1], z + from[2]); key.intensity = k; key.color.set(c); };
  /** The lamps of the train on tiles, floor and rails, as one more short line of light in the hall's own shader. */
  const beam = (z, k) => lamps.forEach((u, i) => { const n = SLOT; if (!k) { ['uA', 'uB', 'uC'].forEach((c, j) => u[c].value[n].copy(lent[i][j])); return; } u.uA.value[n].set(TRACK - .85, RAIL + 1.35, z - .5, .10); u.uB.value[n].set(TRACK + .85, RAIL + 1.35, z - .5, 0); u.uC.value[n].set(.95 * k, .98 * k, k, 0); });
  const seen = t => { shoes.forEach((b, i) => { const P = guest.act?.[i ? 'footR' : 'footL'], y = P ? P.p.y - .096 : 9; b.visible = guest.root.visible && y < .3; if (!b.visible) return; const p = P.p.clone().applyQuaternion(guest.root.quaternion).add(guest.root.position); b.position.set(p.x, q.ground?.(part(t)[1], p) ?? guest.root.position.y + .004, p.z); b.rotation.y = guest.root.rotation.y; b.material.opacity = clamp(1 - y * 5, 0, 1); }); };
  const spot = n => Array.isArray(n) ? V(...n) : n === 'girl' ? neta.eye : n === 'him' ? guest.body.bones[INDEX.head].getWorldPosition(V()).add(V(-.10, .09, 0)) : V(...q.spots[n]); // his eyes: a hand's breadth before and above the joint of his head
  const pitch = q.pitch ? (await import('./pitch.js')).girl({ scene, car, neta, iaia, key, sky, sweep, way, spot, guest, T, env, L }, q.pitch) : null; /* a mock-up for the client's choice */
  return { scene, front, train: T, dispose() { back(); for (const [u, v] of keep) u.value = v; holdClock(false); realClock(); for (const p of [neta, iaia, ...others]) { for (const c of [...p.face.children]) if (!c.material) c.removeFromParent(); p.face.dispose(); } T.dispose(); St.dispose(); Off.dispose(); env.dispose(); way.userData.free(); machine.free(); scene.clear(); },
    arrange(t, cam) {
      const [t0, name] = part(t), u = t - t0, dt = last === null ? 0 : clamp(t - last, 0, .1); last = t; const inside = name === 'ride' || name === 'leave', hall = name === 'steps' ? 'square' : name === 'gate' ? 'h-tiquets' : 'p1';
      rooms(hall); St.group.visible = !inside; way.visible = name === 'ride'; far.visible = name === 'leave'; neta.face.visible = iaia.face.visible = inside || name === 'doors'; T.group.visible = !/steps|gate/.test(name); machine.G.visible = ticket.visible = name === 'gate'; for (const l of sweep) l.intensity = 0; beam(0, 0); sky.intensity = inside ? .55 : .6; scene.environmentIntensity = inside ? .5 : .75;
      for (const g of St.gateSets) g.g.open = 0; { const g = St.gateSets[q.gate.at].g; g.open = name === 'gate' ? smooth((t - q.tap - .08) / .667) : 0; } for (const f of St.ticks) f(dt);
      const f = name === 'platform' ? front(t) : q.train.stop, open = name === 'doors' ? smooth((t - q.open) / .42) : name === 'leave' ? 1 - smooth((t - q.shut) / .40) : 0; T.set((b, o) => { o.x = TRACK; o.y = RAIL; o.z = f + b; }, { open, side: 1, lamp: name === 'leave' ? (t * 5 % 1 < .55 ? 1 : 0) : 0, below: 1, air: b => name === 'ride' ? 0 : 1 - smooth((f + b - SEA + 1) / 5), beat: 1 });
      guest.root.visible = true;
      if (name === 'steps') { guest.place(down(t, q.steps.n, q.steps.T), STAIR.x, STAIR.y, STAIR.z - (q.steps.n - .5) * STAIR.deep, Math.PI, t, .22); aim(STAIR.x, STAIR.y + 1, STAIR.z - 1.6, [-1.8, 5, -5], 11, 0xffc78c); }
      if (name === 'gate') { const G = q.gate, k = smooth((t - t0 + .12) / (q.tap - t0 + .08)), up = smooth((t - q.tap - .30) / .5), H = SIDE.R, P = walk(0, () => [0, 0, 0], .5), mix = (a, b) => V(...a).lerp(V(...b), k); P.handR = { p: mix(G.from, G.hand).add(V(0, .06 * up, .09 * up)), q: turn(H.d, H.n, mix(...G.fingers).normalize(), mix(...G.palm)), pole: V(.6, -.7, .5), grip: PINCH, lift: 0 }; guest.place(P, G.x, HALL, G.z, Math.PI, t, .05); const on = t >= q.tap; machine.set(on, on ? 1 + 1.6 * Math.exp(-(t - q.tap) * 9) : 1); aim(G.x - .4, HALL + 1.05, G.z + .6, G.light, G.k, 0xffe0b4); }
      if (name === 'platform') { const wind = smooth((t - q.wind) / .5); beam(f, q.train.lamps * smooth((u + .2) / .9)); guest.place(walk(0, () => [0, 0, 0], .5), ...q.wait, t, wind * 1.1); aim(q.wait[0], .8, q.wait[2], [1.2, 5, -.8], 1.8); }
      if (name === 'doors') { const w = q.enter, a = Math.max(0, t - w.at); guest.place(walk(a + w.from, s => [0, -Math.min(s, 3) * w.v, 0], w.T), w.x, FLOOR * smooth((t - w.at) / .3), w.z, -Math.PI / 2, t, .15); aim(w.x - .6, .8, w.z, [1.6, 5, .6], 2.0); }
      if (rosie) { const R = q.rosie, r = rosie.root; rosie.show(name === 'platform'); guest.root.visible = false; for (const b of shoes) b.visible = false; r.position.set(R.at[0], 0, R.at[2]); r.rotation.set(0, -R.yaw * RAD, 0); r.updateMatrixWorld(true); rosie.wind(t, 11 * (R.wind ?? .6)); if (R.sway) STIR.uSway.value.set(...R.sway); solve(rosie.body, strike(walk(R.step ?? 0, a => [0, -a * (R.v ?? 0), 0], .52, { face: {} }), R.pose || {}, r.worldToLocal(cam.position.clone()), lookTo)); aim(R.at[0], 1.1, R.at[2], ...(R.light || [[1.2, 5, -.8], 1.8])); }
      for (const o of others) if (o.face.visible = /platform|doors/.test(name)) o.set(t, spot);
      if (name === 'ride') { way.userData.go(q.speed * u); const G = q.seat, P = walk(0, () => [0, 0, 0], .5), sway = .006 * Math.sin(t * 7.3) + .004 * Math.sin(t * 11.9); P.hip = V(sway, .575, .10); P.hips = E(0, 0, 0); P.chest = E(-.04, 0, sway); P.head = E(-.10, 0, 0); for (const [s, m] of [['L', -1], ['R', 1]]) { P['foot' + s] = { p: V(m * .15, .096, -.36), q: E(0, -m * .12, 0), toe: 0, pole: V(m * .25, .4, -1) }; P['hand' + s] = { p: V(m * .16, .70, -.30), q: turn(SIDE[s].d, SIDE[s].n, V(-m * .35, -.2, -.9).normalize(), V(-m * .1, -1, 0)), pole: V(m * .8, -.6, .5), grip: RELAX, lift: 0 }; } guest.place(P, car.position.x + G[0], FLOOR, car.position.z + G[1], -Math.PI / 2, t, 0);
        aim(car.position.x - .75, 1.0, car.position.z - .1, [1.5, 1.35, 1.15], 1.85, 0xfff0da); sweep.forEach((l, i) => { const z = ((q.speed * u + i * LAMP) % (2 * LAMP)) - LAMP; l.position.set(car.position.x + 1.25, 1.62, car.position.z + z); l.intensity = 24 * Math.exp(-z * z / 2.0); }); }
      if (name === 'leave') { guest.place(walk(u + .1, a => [0, -a * 1.35, 0], .5), ...q.off, t, .2); aim(car.position.x - .6, 1.0, car.position.z, [1.9, 1.3, .4], 1.5, 0xfffaf0); }
      if (inside) { if (!pitch) neta.set(t, spot); iaia.set(t, spot); pitch?.(t, cam); }
      if (!rosie) seen(t); if (L.film.eye.cam(t).alone) { guest.root.visible = false; for (const b of shoes) b.visible = false; }
    } };
}
