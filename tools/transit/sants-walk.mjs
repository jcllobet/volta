import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { open } from '../chrome.mjs';
import { serve } from '../serve.mjs';
import { watchLoads } from './sants-loads.mjs';
import { ISLANDS, X, Z, YAW } from '../../src/sants/plan.js';
import { TAXI_POSTS } from '../../src/sants/peiro.js';

const [file, out] = process.argv.slice(2);
if (!file || !out) throw Error('Usage: node tools/transit/sants-walk.mjs route.json evidence-dir');
const { start, steps, repeat = 1, stepFree = false, startWay = 'walk' } = JSON.parse(fs.readFileSync(file, 'utf8'));
if (!['walk', 'bike', 'car'].includes(startWay)) throw Error('Expected startWay: walk, bike or car');
const origin = { X, Z, YAW, islands: ISLANDS.length };
if (!Number.isSafeInteger(repeat) || repeat < 1) throw Error('Expected repeat to be a positive integer');
if (!Array.isArray(start) || start.length !== 3 || !start.every(Number.isFinite) || !Array.isArray(steps) || !steps.length) throw Error('Expected start: [x,z,yaw] and non-empty steps');
fs.mkdirSync(out, { recursive: true });

async function record(page) {
  const session = await page.context().newCDPSession(page);
  const dir = fs.mkdtempSync(path.resolve(out, 'frames-'));
  const frames = [];
  session.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    session.send('Page.screencastFrameAck', { sessionId });
    const t = metadata.timestamp;
    if (t - frames.at(-1) < 1 / 28) return;
    fs.writeFileSync(path.join(dir, `${frames.length}.jpg`), Buffer.from(data, 'base64'));
    frames.push(t);
  });
  await session.send('Page.startScreencast', { format: 'jpeg', quality: 86, maxWidth: 1280, maxHeight: 720 });
  return async () => {
    await session.send('Page.stopScreencast');
    await session.detach();
    if (frames.length < 2) throw Error(`Not enough frames in ${dir}`);
    const manifest = frames.map((t, i) => `file ${i}.jpg\nduration ${(frames[i + 1] ?? t + 1 / 24) - t}`).join('\n');
    fs.writeFileSync(path.join(dir, 'frames.txt'), manifest);
    execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-f', 'concat', '-i', path.join(dir, 'frames.txt'), '-vf', 'fps=24', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-movflags', '+faststart', path.resolve(out, 'recorregut.mp4')]);
    fs.rmSync(dir, { recursive: true });
  };
}

function resources() {
  const { sants } = window.LDN.below;
  const seen = new Set(), estimates = [];
  for (const station of [sants.hall, sants.platform]) {
    if (!station?.sheet) continue;
    const sheet = station.sheet;
    const group = { id: station.id, finishes: station.finishes.n, signs: sheet.had.size, signHeight: sheet.y + sheet.row, verticesAndIndices: 0, textures: [], instances: 0, unknownBuffers: 0 };
    const add = attribute => {
      const a = attribute?.data || attribute;
      if (!a || seen.has(a)) return;
      seen.add(a);
      if (a.array?.byteLength) group.verticesAndIndices += a.array.byteLength;
      else group.unknownBuffers++;
    };
    const visit = o => {
      if (!o.geometry || seen.has(o)) return;
      seen.add(o);
      for (const attribute of Object.values(o.geometry.attributes)) add(attribute);
      add(o.geometry.index);
      if (o.instanceMatrix) { add(o.instanceMatrix); add(o.instanceColor); group.instances += o.count; }
      for (const m of [].concat(o.material)) {
        const map = m.uniforms?.map?.value ?? m.map;
        if (!map?.userData.own || seen.has(map)) continue;
        seen.add(map);
        const { width, height } = map.image;
        let bytes = 0;
        for (let w = width, h = height; ; w = Math.max(1, w >> 1), h = Math.max(1, h >> 1)) {
          bytes += 4 * w * h;
          if (!map.generateMipmaps || w === 1 && h === 1) break;
        }
        group.textures.push({ width, height, rgba8Bytes: bytes });
      }
    };
    station.group.traverse(visit);
    for (const zone of station.zones.values()) for (const mesh of zone) visit(mesh);
    for (const lift of station.lifts) { lift.g?.traverse(visit); lift.kiosk?.traverse(visit); }
    estimates.push(group);
  }
  return estimates;
}

function monitor({ X, Z, YAW }) {
  const G = window.LDN, { motion } = G.finish, { info } = G.renderer;
  const c = Math.cos(YAW), s = Math.sin(YAW), frames = [], loads = [];
  const raf = window.requestAnimationFrame.bind(window);
  const tasks = [], audio = [], buffers = new WeakMap();
  const prepare = G.world.prepare;
  G.world.prepare = function(root) {
    if (Math.hypot(root.position.x - X, root.position.z - Z) < 30) {
      const seen = new Set(), stats = { bytes: 0, missing: 0 };
      root.traverse(o => {
        if (!o.geometry) return;
        for (const a of [...Object.values(o.geometry.attributes), o.geometry.index]) {
          const b = a?.data ?? a;
          if (!b || seen.has(b)) continue;
          seen.add(b);
          if (b.array) stats.bytes += b.array.byteLength;
          else stats.missing++;
        }
      });
      buffers.set(root, stats);
    }
    return prepare.call(this, root);
  };
  const landmark = G.world.marks.find(m => m.id === 'estacio_sants');
  if (PerformanceObserver.supportedEntryTypes.includes('longtask')) {
    new PerformanceObserver(list => {
      for (const { startTime, duration } of list.getEntries()) tasks.push({ ms: Math.round(startTime), duration });
    }).observe({ type: 'longtask' });
  }
  for (const name of ['start', 'open']) {
    const original = G.sound[name];
    if (!original) continue;
    G.sound[name] = function(...args) {
      this[name] = original;
      const ms = performance.now();
      try { return original.apply(this, args); }
      finally { audio.push({ name, ms: Math.round(ms), duration: +(performance.now() - ms).toFixed(2) }); }
    };
  }
  let last, lastStation;
  window.requestAnimationFrame = f => raf(t => {
    const before = motion.frame, start = performance.now();
    f(t);
    if (motion.frame === before || t === last) return;
    const end = performance.now(), { platform, loading, hall, furnishing } = G.below.sants;
    const station = platform?.id ?? (loading ? 'loading' : hall ? 'hall' : furnishing ? 'furnishing' : 'outside');
    if (station !== lastStation) loads.push({ ms: Math.round(end), station });
    lastStation = station;
    if (landmark.near && !window.santsProfile.landmark) window.santsProfile.landmark = buffers.get(landmark.near);
    const dx = G.foot.pos.x - X, dz = G.foot.pos.z - Z;
    if (last !== undefined) frames.push([Math.round(end), +(t - last).toFixed(2), +(end - start).toFixed(2), +(c * dx + s * dz).toFixed(1), +(c * dz - s * dx).toFixed(1), info.render.calls, info.render.triangles, info.memory.geometries, info.memory.textures, +!!G.cells.busy, +!!G.world.busy, G.waiting.size]);
    last = t;
  });
  window.santsProfile = { columns: ['endMs', 'dt', 'js', 'x', 'z', 'calls', 'triangles', 'geometries', 'textures', 'cellsBusy', 'worldBusy', 'pending'], frames, loads, tasks, audio, inputs: [] };
}

async function standAfterLooking(page, step) {
  const { width, height } = page.viewportSize();
  const x = width / 2, y = height / 2;
  try {
    await page.mouse.click(x, y);
    await page.waitForFunction(() => LDN.walk.locked, null, { timeout: 3000 });
    const before = await page.evaluate(() => LDN.walk.head);
    await page.mouse.move(x + step.turn, y);
    await page.waitForFunction(({ before, sign }) => (LDN.walk.head - before) * sign > .1, { before, sign: Math.sign(step.turn) }, { timeout: 3000 });
    return await page.evaluate(drive, { step, beforeTurn: before, origin });
  } finally {
    await page.evaluate(() => document.exitPointerLock());
    await page.waitForFunction(() => !LDN.walk.locked, null, { timeout: 3000 });
  }
}

async function drive({ start, startWay, step, beforeTurn, quality, when, rain, seed, origin: { X, Z, YAW, islands } }) {
  const G = window.LDN, F = G.foot, c = Math.cos(YAW), s = Math.sin(YAW);
  const local = ({ x, z } = F.pos) => ({ x: c * (x - X) + s * (z - Z), z: c * (z - Z) - s * (x - X) });
  const round = v => +v.toFixed(3);
  const aboard = () => G.drive.on || !F.active;
  const height = () => aboard() ? G.bike.y : F.y;
  let lastFrame, previous = local(), metres = 0, sample = -1, sampleY, before, previousStation, previousStop;
  const intervals = [], trace = [], obstructions = new Set(), liftSupport = {};
  const kerbs = step?.crosswalk ? [] : undefined, path = step?.pastPost ? [] : undefined;
  const sill = step?.jamb || step?.sprint ? [] : undefined;
  const leavingSeat = step?.key === 'e' && F.car && F.car === G.below.sants.platform?.consist && F.sat;
  const rise = leavingSeat ? { from: round(leavingSeat.x), row: round(leavingSeat.z), samples: [] } : undefined;
  if (step?.turn) {
    if (!rise || F.view || !G.walk.locked) throw Error('Look from a railway seat in first person');
    rise.turn = { before: beforeTurn, heading: G.walk.head, drift: 0 };
  }
  const target = step?.parked && !F.away && G.streets.parking?.stood.near(F.pos.x, F.pos.z, 7).find(q => {
    const { x, z } = local(q);
    return !q.gone && Math.hypot(x - step.blocked[0], z - step.blocked[1]) < .1;
  });
  const contact = target ? { key: target.key, clearance: Infinity, frames: 0, recovery: 0 } : undefined;
  const doors = lift => ({
    height: round(lift.y), at: lift.y === lift.hi ? 'top' : lift.y === lift.lo ? 'bottom' : 'moving',
    open: lift.car.doors.map(d => round(d.open)), closedLandings: lift.landings?.map(q => q.mesh.visible),
  });
  const portalState = ({ x, z, open, walls }) => ({ x, z, open: open == null ? null : round(open), walls: walls.length });
  const passage = (point, doors) => {
    const door = doors?.find(({ x, z, half }) => Math.abs(point.x - x) <= half && Math.abs(point.z - z) <= .75);
    if (door) return portalState(door);
  };
  const frame = async () => {
    const now = await new Promise(resolve => requestAnimationFrame(resolve));
    const pos = local();
    if (!start) metres += Math.hypot(pos.x - previous.x, pos.z - previous.z);
    previous = pos;
    const zone = aboard() ? G.walk.way : F.car?.lift ? 'lift' : F.car ? 'train' : F.floor?.now || 'street';
    const { hall, platform, loading, furnishing, wanted } = G.below.sants;
    const station = platform?.id ?? (loading ? 'loading' : hall ? 'hall' : furnishing ? 'furnishing' : 'outside');
    if (path) path.push([pos.x, pos.z]);
    if (rise) {
      if (!F.car || F.car !== platform?.consist) throw Error('Left the train while standing up');
      const a = F.at, q = { x: a.x, z: a.z };
      F.car.floor.resolve(q, .22, a.y);
      if (F.car.floor.height(a.x, a.z, a.y) == null || Math.hypot(a.x - q.x, a.z - q.z) > .0001 || Math.abs(a.z - leavingSeat.z) > .0001) throw Error(`Outside the seat row at ${a.x},${a.z}`);
      rise.samples.push(round(a.x));
      if (rise.turn) {
        if (!G.walk.locked) throw Error('Lost pointer lock while standing up');
        rise.turn.drift = Math.max(rise.turn.drift, Math.abs(G.walk.head - rise.turn.heading));
      }
    }
    if (sill) {
      const a = F.at;
      const ground = F.car ? F.car.floor.height(a.x, a.z, a.y) : F.floor?.height(F.pos.x, F.pos.z, F.y);
      sill.push({ x: round(pos.x), z: round(pos.z), zone, speed: round(F.v), supported: ground != null });
    }
    if (contact) {
      const [x, z, dx, dz, length, width] = target.box[0], a = F.pos.x - x, b = F.pos.z - z;
      const distance = Math.max(Math.abs(a * dx + b * dz) - length, Math.abs(b * dx - a * dz) - width);
      contact.clearance = Math.min(contact.clearance, round(distance));
      contact.frames++;
      if (G.walk.thin > 0) contact.recovery++;
    }
    if (kerbs) {
      const ground = round(F.ground());
      if (kerbs.at(-1)?.ground !== ground) kerbs.push({ x: round(pos.x), z: round(pos.z), ground, feet: round(F.y) });
    }
    const piece = !F.car && F.floor?.piece(F.pos.x, F.pos.z, F.y);
    if (F.car?.lift?.S.enclosedLifts) {
      const a = F.at;
      if (F.car.floor.height(a.x, a.z, a.y) == null) throw Error(`Missing cabin floor at ${a.x},${a.z}`);
      liftSupport.cabin = (liftSupport.cabin ?? 0) + 1;
    } else if (!F.car && F.floor) {
      for (const L of G.below.lifts.all) {
        if (L.S.floors !== F.floor || !L.S.enclosedLifts) continue;
        const top = L.inner && Math.abs(F.y - L.hi) < .15;
        const stop = top && L.upper || L, level = top ? L.hi : L.lo;
        if (Math.abs(F.y - level) > .15 || Math.hypot(F.pos.x - stop.x, F.pos.z - stop.z) > 1.25) continue;
        const expected = top ? L.zones[1] : L.zone;
        if (zone !== expected || !piece || Math.abs(F.floor.at - level) > .005) throw Error(`Missing lift landing ${expected} at ${pos.x},${pos.z},${F.y}: ${zone}, ${piece && F.floor.at}`);
        liftSupport[expected] = (liftSupport[expected] ?? 0) + 1;
      }
    }
    if (piece?.steps || piece?.carry || F.act?.name === 'stairs') obstructions.add(`${zone}: ${piece?.carry ? 'escalator' : 'stairs'}`);
    const run = F.car?.train?.run, stop = run?.stop?.station;
    if (zone !== before || station !== previousStation || stop !== previousStop || metres >= sample + 1 || Math.abs(height() - sampleY) >= 1) {
      const portal = zone === 'street' ? passage(pos, hall?.entrances) : undefined;
      const speed = aboard() ? round(G.drive.on ? G.drive.body.speed : G.bike.v) : undefined;
      trace.push({ ms: Math.round(performance.now() - t), x: round(pos.x), z: round(pos.z), y: round(height()), zone, speed, station, requested: loading ? wanted?.pair : undefined, portal, lift: F.car?.lift?.S.id, cabin: F.car?.lift && doors(F.car.lift), line: run?.line.id, stop });
      sample = metres; sampleY = height(); before = zone; previousStation = station; previousStop = stop;
    }
    if (lastFrame !== undefined) intervals.push(Math.round((now - lastFrame) * 100) / 100);
    lastFrame = now;
  };
  const wait = async ms => { const end = performance.now() + ms; while (performance.now() < end) await frame(); };
  const held = new Set(), key = (code, down) => {
    if (held.has(code) === down) return;
    if (down) held.add(code); else held.delete(code);
    const profile = window.santsProfile, ms = profile && performance.now();
    document.body.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true, cancelable: true }));
    if (profile) profile.inputs.push({ code, down, ms: Math.round(ms), duration: +(performance.now() - ms).toFixed(2) });
  };
  const t = performance.now();
  let stuck = false, crossing, barrier, tap;
  const approach = async (x, z) => {
    const way = G.walk.way;
    if (!['bike', 'car'].includes(way)) throw Error(`Not in a road vehicle: ${way}`);
    const speed = () => way === 'car' ? G.drive.body.speed : Math.abs(G.bike.v);
    let braking = false;
    try {
      for (;;) {
        const p = local(), distance = Math.hypot(x - p.x, z - p.z), v = speed();
        if (G.walk.way !== way || performance.now() - t > 18000) throw Error(`Failed to approach by ${way} at ${p.x},${p.z}`);
        if (distance < .25 + v * v / 14) braking = true;
        if (braking && v < .12) break;
        key('KeyW', !braking && v < 4.5);
        key('KeyS', braking);
        await frame();
      }
    } finally { for (const code of held) key(code, false); }
    await wait(500);
  };
  const walk = async (x, z, run = true) => {
    if (aboard()) throw Error(`Cannot walk while in ${G.walk.way} mode`);
    const from = local(), span = Math.hypot(x - from.x, z - from.z);
    let last = performance.now(), best = Infinity;
    try {
      for (;;) {
        const p = local(), dx = x - p.x, dz = z - p.z, dist = Math.hypot(dx, dz);
        if (dist < .23 + Math.max(F.v, 0) * .135) break;
        if (best - dist >= .04) { best = dist; last = performance.now(); }
        else if (performance.now() - last >= 3300) { stuck = true; break; }
        const ahead = Math.max(0, dist - 12) / span;
        const turn = YAW + Math.atan2(dx - (x - from.x) * ahead, (z - from.z) * ahead - dz) - F.yaw;
        const angle = Math.atan2(Math.sin(turn), Math.cos(turn)), lead = angle - F.turning * .30;
        key('KeyA', lead < -.047); key('KeyD', lead > .047);
        key('KeyW', Math.abs(angle) < (dist > 2 ? .58 : .3));
        key('ShiftLeft', run && dist > 3 && Math.abs(angle) < .42);
        await frame();
      }
    } finally { for (const code of held) key(code, false); }
    await wait(545);
  };
  const throughDoor = async () => {
    const { trains } = G.below, ride = trains.ride, platform = ride.beside();
    const board = Boolean(step.board);
    if (board && platform?.line.id !== step.board) return `Not beside ${step.board}`;
    if (!board && !ride.run) return 'Not aboard a metro train';
    const station = board ? platform.S.id : step.alight;
    while (performance.now() - t < 150000) {
      await frame();
      const train = board ? [...trains.views.values()].find(v => v.run.pattern.way === platform.q.i && v.run.stop?.station === station) : F.car?.train;
      if (!board && !train) return 'Lost the train before alighting';
      if (!train || train.run.stop?.station !== station) continue;
      if (board && train.run.leaves - trains.clock.s < 8) continue;
      let best;
      for (const car of board ? train.carriers : [F.car]) {
        const p = F.inside(car, F.pos.x, F.pos.z, F.y);
        for (const d of car.doors) {
          if (d.open < .85 || board && p.x * d.side <= 0) continue;
          const distance = Math.hypot(p.x - d.x, p.z - d.z);
          if (!best || distance < best.distance) best = { car, d, distance };
        }
      }
      if (!best) continue;
      const { car, d, distance } = best, e = car.matrix.elements;
      crossing = { station, line: train.run.line.id, run: train.run.id, coach: car.i, door: d.z, side: d.side, distance: round(distance), open: round(d.open) };
      const approach = async dx => {
        const x = d.x + dx * d.side;
        const pos = local({ x: e[0] * x + e[8] * d.z + e[12], z: e[2] * x + e[10] * d.z + e[14] });
        await walk(pos.x, pos.z, false);
      };
      if (board) await approach(1.05);
      if (stuck || d.open < .65) return 'Cannot reach the open door';
      await approach(board ? -.94 : 1.4);
      if (board ? F.car !== car : F.car || F.floor !== ride.station(station)?.floors) return `Did not cross the metro door at ${station}`;
      return;
    }
    return `No open metro door at ${station} within 150 s`;
  };
  let doorError;
  if (start) {
    if (quality) G.ui.setQuality(quality);
    const [x, z, yaw] = start;
    G.play.lesson.end?.(true); G.play.saved.taught = G.play.saved.strolled = true; G.A.when(when);
    if (rain) { G.ui.saved.rain = 1; G.A.weather(); }
    if (seed) G.traffic.k = seed;
    const at = [X + c * x - s * z, Z + s * x + c * z, YAW + yaw];
    if (startWay === 'walk') await G.walk.set(...at);
    else await G.A.to(...at);
    G.fly = null;
    await wait(545);
    if (startWay === 'car') {
      key('KeyN', true); await frame(); key('KeyN', false);
      await wait(1100);
    }
    if (G.walk.way !== startWay) throw Error(`Expected ${startWay} at start, got ${G.walk.way}`);
  } else if (step.approach) {
    await approach(...step.approach);
  } else if (Array.isArray(step)) {
    await walk(...step);
  } else if (step.crosswalk || step.pastPost) {
    const [x, z] = step.crosswalk || step.pastPost;
    await walk(x, z, false);
  } else if (step.blocked) {
    const [targetX, targetZ, limitX, limitZ] = step.blocked;
    await walk(targetX, targetZ, !!step.sprint);
    const p = local();
    barrier = { stopped: stuck, deviation: round(Math.hypot(p.x - limitX, p.z - limitZ)), contact, sill };
    stuck = false;
  } else if (step.board || step.alight) {
    doorError = await throughDoor();
  } else {
    const card = G.below.card;
    const queue = (step.expect === 'Tap your card' || step.key === 'e') && card.gate();
    const reader = queue?.outside && queue.g;
    if (reader) {
      while (reader.want || reader.open || card.busy) {
        if (performance.now() - t > 8000) throw Error(`Reader ${reader.id} did not clear`);
        await frame();
      }
      if (card.gate()?.g !== reader || !card.hint()) throw Error(`Lost reader ${reader.id}`);
    }
    if (step.key) {
      const code = step.key === 'Escape' ? step.key : 'Key' + step.key.toUpperCase();
      key(code, true);
      try { await frame(); } finally { key(code, false); }
      if (reader) {
        if (!card.busy || F.act?.name !== 'tap') throw Error(`Player did not tap at ${reader.id}`);
        tap = { id: reader.id, waitMs: Math.round(performance.now() - t) };
      }
    }
    if (step.wait) await wait(step.wait);
    if (tap && step.wait >= 600 && !reader.open) throw Error(`Reader ${reader.id} stayed closed after tap`);
  }
  const { x, z } = local(), place = G.below.place, action = F.act?.name ?? null;
  const state = aboard() ? G.walk.way : F.sat || action === 'sit' ? 'sit' : F.car?.lift ? 'lift' : F.car?.v ? 'bus' : F.car ? 'train' : F.floor ? 'floor' : 'street';
  const speed = aboard() ? round(G.drive.on ? G.drive.body.speed : G.bike.v) : undefined;
  const hint = (F.hint() || G.ui.h0 || '').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  const toast = G.ui.toastEl.classList.contains('off') ? '' : G.ui.toastEl.innerText;
  const camera = G.camera, view = { mode: G.mode, position: camera.position.toArray().map(round), quaternion: camera.quaternion.toArray().map(round), fov: round(camera.fov), firstPerson: F.view === 0 };
  if (step?.shot && G.sky.rain.visible) {
    const { roofCount, roof, over } = G.sky.rain.material.uniforms;
    if (roofCount) view.roofs = over.value.slice(0, roofCount.value).map((centre, i) => {
      const a = F.pos.x - centre.x, b = F.pos.z - centre.y, r = roof.value[i];
      const u = a * r.x + b * r.y, v = a * r.z + b * r.w;
      return { ...local({ x: centre.x, z: centre.y }), top: round(centre.z), u: round(u), v: round(v), inside: Math.abs(u) < 1 && Math.abs(v) < 1 };
    });
  }
  if (step?.crosswalk) view.zebras = G.traffic.people.cross.near(F.pos.x, F.pos.z, 20)
    .filter(q => q.zebra && Math.hypot(q.x - F.pos.x, q.z - F.pos.z) <= 20)
    .map(q => ({ id: q.i, ...local(q), width: q.w, waiting: q.wait }));
  const { render, memory } = G.renderer.info;
  const { sants, lifts, mouths, trains, doors: entrances } = G.below;
  const mouth = entrances.shown;
  if (mouth?.stair) view.stair = { id: mouth.id, top: round(mouth.top), lid: round(entrances.lid.position.y), meshes: mouth.meshes.length };
  const island = state === 'floor' && sants.downstairs && F.floor.now === 'platform' && sants.platform.service;
  const metro = state === 'floor' && !sants.downstairs && trains.ride.beside();
  const part = metro && metro.S.parts.find(p => p.zone === F.floor.now && p.V.line.id === metro.line.id);
  const platform = island ? `${island.name} · Vies ${island.pair}` : part ? `${metro.S.id} · ${metro.line.id} · ${part.ends[part.V.A.i === metro.q.i ? 0 : 1]}` : null;
  const people = G.below.riders.mine;
  const hall = G.traffic.people.p.filter(p => p.how === 'sants' && !p.gone);
  const crowd = { hall: hall.length, staff: hall.filter(p => p.staff).length, below: people.length, aboard: people.filter(p => p.aboard).length, walking: people.filter(p => p.go2).length };
  if (sants.platform) {
    const seats = sants.platform.consist?.seats || [];
    crowd.reserved = seats.filter(s => s.taken).length;
    crowd.seats = seats.length;
    if (F.sat?.taken) throw Error('Occupied railway seat');
    if (sants.downstairs && crowd.reserved !== crowd.aboard) throw Error('Railway seat reservation mismatch');
  }
  const sections = F.car?.sections;
  const coach = sections && sections.findIndex(q => Math.abs(F.at.z - q.centre) <= q.length / 2) + 1;
  let seat;
  if (F.car && F.car === sants.platform?.consist) {
    view.prompt = G.ui.hintEl.classList.contains('off') ? '' : G.ui.hintEl.innerText.replace(/\s+/g, ' ').trim();
  }
  if (F.sat && view.prompt !== undefined) {
    const shown = view.prompt;
    seat = { coach, code: F.sat.code, shown };
    if (step.state === 'sit') {
      if (!shown.includes('Aixecar-se')) throw Error(`Missing stand-up prompt: ${shown}`);
      if (sants.platform.service.name === 'AVE' && (!F.sat.code || coach !== F.sat.coach || !shown.includes(`Cotxe ${coach} · Plaça ${F.sat.code}`))) throw Error(`Wrong AVE seat: ${shown}`);
    }
  }
  const cabin = F.car?.lift;
  const lift = cabin?.inner?.[0] ?? cabin?.d?.id ?? cabin?.S.id;
  const nearest = cabin || lifts.all.find(l => Math.hypot(l.x - F.pos.x, l.z - F.pos.z) < 3 || l.upper && Math.hypot(l.upper.x - F.pos.x, l.upper.z - F.pos.z) < 3);
  const landing = nearest && doors(nearest);
  const portals = step?.portal || step?.shot ? sants.hall?.entrances?.map(portalState) : undefined;
  const gate = G.below.card.gate()?.g;
  const reader = gate && { id: gate.id, width: round(Math.hypot(gate.bx - gate.ax, gate.bz - gate.az)), open: round(gate.open), ...local(gate.at) };
  let control;
  if (step?.control) {
    const lanes = sants.access.lanes.filter(lane => lane.unlocked || lane.open);
    if (lanes.length !== 1) throw Error(`Expected one active railway gate, got ${lanes.length}`);
    const { gate, line: [a, b, c, d], open, unlocked } = lanes[0];
    control = { x: gate.x, z: gate.z, width: round(Math.hypot(a - c, b - d)), open, unlocked };
  }
  const taxis = step?.taxis && [...new Set(G.streets.parking.stood.near(F.pos.x, F.pos.z, 16))]
    .filter(p => !p.gone && p.id === 'taxi_bcn' && Math.hypot(p.x - F.pos.x, p.z - F.pos.z) <= 16)
    .map(p => ({ key: p.key, ...local(p), road: G.streets.surface(p.x, p.z) === 0, length: p.hl * 2, width: p.hw * 2 }));
  const pins = G.below.plan2d?.pins?.filter(p => p.text === 'Ascensor').length;
  let kiosks;
  if (sants.hall?.showLifts && sants.hall.group.visible && G.below.mode === 'street') {
    const closed = sants.hall.group.children.find(o => o.instanceMatrix?.count === islands);
    const fixed = Array.from({ length: closed?.visible ? closed.count : 0 }, (_, i) => {
      const a = closed.instanceMatrix.array, j = 16 * i;
      return [round(a[j + 12]), round(a[j + 14])];
    });
    const live = lifts.all.filter(l => l.S === sants.platform && l.kiosk?.visible && l.kiosk.parent === G.below.street);
    kiosks = { fixed, live: live.map(l => {
      const { x, z } = local(l.kiosk.position);
      if (Math.hypot(x - l.S.service.lift[0], z - l.S.service.lift[1]) > .001) throw Error(`Misplaced lift at ${x},${z}`);
      return [round(x), round(z)];
    }) };
  }
  const cost = {
    metroTrains: trains.views.size, pooledTrains: trains.pool.length,
    calls: render.calls, triangles: render.triangles, geometries: memory.geometries, textures: memory.textures, carriers: F.cars.size,
    lifts: lifts.all.length, mouths: mouths.length, railway: sants.platform?.id ?? null, kiosks,
    coaches: [...F.cars].reduce((n, car) => n + (car.sections?.length ?? 0), 0),
  };
  const guide = document.querySelector('.sants-guide[open]')?.getAttribute('aria-label') ?? null;
  return { crossing, doorError, barrier, coach, seat, rise, guide, lift, landing, liftSupport, portals, reader, control, tap, pins, taxis, kerbs, path, startMs: Math.round(t), ms: Math.round(performance.now() - t), metres: round(metres), stuck, obstructions: [...obstructions], state, speed, x: round(x), z: round(z), yaw: round((aboard() ? G.bike.yaw : F.yaw) - YAW), y: round(height()), zone: F.floor?.now, place: place?.street ?? null, detail: place?.hood ?? null, hint, toast, action, view, platform, crowd, cost, intervals, trace };
}

function valid(step) {
  if (Array.isArray(step)) return step.slice(0, 2).every(Number.isFinite) && (step.length === 2 || step.length === 3 && typeof step[2] === 'boolean');
  if (!step || typeof step !== 'object') return false;
  const { key, wait, shot, expect, state, zone, platform, guide, lift, pins } = step;
  if (wait !== undefined && (!Number.isFinite(wait) || wait < 0)) return false;
  if (step.turn !== undefined) return key === 'e' && wait >= 1000 && Number.isInteger(step.turn) && Math.abs(step.turn) >= 60 && Math.abs(step.turn) <= 256 && Object.keys(step).length === 3;
  if (key !== undefined) return typeof key === 'string' && (/^[a-z]$/i.test(key) || key === 'Escape') && Object.keys(step).every(k => k === 'key' || k === 'wait');
  if (step.blocked !== undefined) {
    const flags = Object.keys(step).filter(k => k !== 'blocked');
    return Array.isArray(step.blocked) && step.blocked.length === 4 && step.blocked.every(Number.isFinite)
      && flags.length <= 1 && flags.every(k => ['parked', 'jamb', 'sprint'].includes(k) && step[k] === true);
  }
  if (Object.keys(step).length !== 1) return false;
  if (step.approach !== undefined) return Array.isArray(step.approach) && step.approach.length === 2 && step.approach.every(Number.isFinite);
  if (step.portal !== undefined) return Array.isArray(step.portal) && step.portal.length === 3 && step.portal.every(Number.isFinite) && [0, 1].includes(step.portal[2]);
  if (step.control !== undefined) return Array.isArray(step.control) && step.control.length === 3 && step.control.every(Number.isFinite) && step.control[2] > 0;
  if (step.coach !== undefined) return Number.isInteger(step.coach) && step.coach > 0;
  if (step.taxis !== undefined) return Number.isInteger(step.taxis) && step.taxis > 0;
  if (step.crosswalk !== undefined) return Array.isArray(step.crosswalk) && step.crosswalk.length === 3 && step.crosswalk.every(Number.isFinite) && Number.isInteger(step.crosswalk[2]) && step.crosswalk[2] > 0;
  if (step.pastPost !== undefined) return Array.isArray(step.pastPost) && step.pastPost.length === 3 && step.pastPost.every(Number.isFinite) && !!TAXI_POSTS[step.pastPost[2]];
  if (step.gateWidth !== undefined) return Number.isFinite(step.gateWidth) && step.gateWidth > 0;
  if (step.board !== undefined) return ['L3', 'L5'].includes(step.board);
  if (step.alight !== undefined) return typeof step.alight === 'string' && /^[a-z0-9-]+$/.test(step.alight);
  if (shot !== undefined) return typeof shot === 'string' && /^[\p{L}\d_.-]+$/u.test(shot);
  if (expect !== undefined) return typeof expect === 'string' && expect.length > 0;
  if (step.photo !== undefined) return typeof step.photo === 'boolean';
  if (guide !== undefined) return guide === false || typeof guide === 'string' && guide.length > 0;
  if (zone !== undefined) return typeof zone === 'string' && zone.length > 0;
  if (platform !== undefined) return typeof platform === 'string' && platform.length > 0;
  if (lift !== undefined) return typeof lift === 'string' && lift.length > 0;
  if (pins !== undefined) return Number.isInteger(pins) && pins >= 0;
  return wait !== undefined || ['street', 'floor', 'train', 'sit', 'lift', 'bike', 'car'].includes(state);
}

const site = process.env.URL || process.env.SITE, log = { start, startWay, stepFree, steps: [] };
let server, game, stopRecording;
const shot = id => game.p.screenshot({ path: path.join(out, id + '.png'), timeout: 15000 });
try {
  const invalid = steps.findIndex(step => !valid(step));
  if (invalid >= 0) throw Error(`Invalid step ${invalid + 1}: ${JSON.stringify(steps[invalid])}`);
  if (!/^https?:\/\//i.test(site)) server = await serve(site ? path.resolve(site) : undefined);
  const url = new URL(server ? `http://127.0.0.1:${server.port}/index.html` : site);
  url.searchParams.set('ride', '');
  if (process.env.PROFILE) url.searchParams.set('as', 'rosie');
  const quality = process.env.HIGH ? 'high' : process.env.QUALITY, when = process.env.WHEN || 'noon', rain = Boolean(process.env.RAIN);
  if (quality && !['low', 'medium', 'high', 'auto'].includes(quality)) throw Error('Unsupported QUALITY');
  if (!['morning', 'noon', 'golden', 'night', 'late'].includes(when)) throw Error('Unsupported WHEN');
  game = await open('about:blank', quality === 'high' ? { w: 1920, h: 1080 } : { w: 1280, h: 720 });
  const { p, errors } = game;
  p.setDefaultTimeout(180000);
  p.on('console', m => {
    if (/station: the sheet is full|station: too many|WebGL: INVALID/.test(m.text())) errors.push(m.text());
  });
  await p.goto(url.href);
  const ready = await p.waitForFunction(() => document.querySelector('.err')?.textContent || window.LDN?.below?.sants && LDN.foot && LDN.mode === 'ride');
  const result = await ready.jsonValue();
  if (result !== true) throw Error(result);
  if (process.env.LIFECYCLE) await p.evaluate(watchLoads);
  if (process.env.PROFILE) {
    if (process.env.VIDEO || steps.some(step => step.shot)) throw Error('Profile without video or screenshots');
    log.seed = Number(process.env.TRAFFIC_SEED ?? 1);
    if (!Number.isSafeInteger(log.seed) || log.seed < 1) throw Error('TRAFFIC_SEED: enter a positive integer');
    await p.evaluate(monitor, origin);
  }
  log.initial = await p.evaluate(drive, { start, startWay, quality, when, rain, seed: log.seed, origin });
  if (process.env.VIDEO) stopRecording = await record(p);
  log.screen = await p.evaluate(() => {
    const gl = LDN.renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
    return { width: innerWidth, height: innerHeight, quality: LDN.ui.saved.quality, time: LDN.ui.saved.clock, rain: LDN.ui.saved.rain, player: LDN.bike.hero.look.person, gpu: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) };
  });
  const inspector = repeat > 1 && await game.c.newCDPSession(p);
  log.cycles = [];
  log.resources = {};
  for (let i = 0; i < steps.length * repeat; i++) {
    const step = steps[i % steps.length], cycle = 1 + Math.floor(i / steps.length);
    const r = step.turn ? await standAfterLooking(p, step) : await p.evaluate(drive, { step, origin });
    const entry = { cycle, step, ...r };
    log.steps.push(entry);
    const region = r.cost.railway ?? (r.trace.at(-1)?.station === 'hall' ? 'hall' : null);
    if (region && !log.resources[region]) log.resources[region] = await p.evaluate(resources);
    console.log(log.steps.length, JSON.stringify(step), r.state, r.x, r.z, r.y, r.zone || '', r.hint);
    if (step.shot && (cycle === 1 || cycle === repeat)) await shot(repeat > 1 ? `${cycle}-${step.shot}` : step.shot);
    const error = errors.find(e => /^(page:|Sants concourse|Barcelona Sants|station: the sheet is full|station: too many|THREE\.WebGLProgram)|WebGL: INVALID/.test(e));
    if (error) throw Error(error);
    if (r.doorError) throw Error(r.doorError);
    if (r.cost.kiosks) {
      const { fixed, live } = r.cost.kiosks, all = [...fixed, ...live];
      if (live.length !== Number(!!r.cost.railway) || all.length !== ISLANDS.length || ISLANDS.some(({ lift: [x, z] }) => !all.some(([a, b]) => Math.hypot(a - x, b - z) < .001))) throw Error(`Missing or duplicate railway lift: ${JSON.stringify(r.cost.kiosks)}`);
    }
    if (step.approach) {
      const [x, z] = step.approach;
      if (r.state !== startWay || Math.hypot(x - r.x, z - r.z) > 1 || Math.abs(r.speed) > .3 || !r.trace.some(q => q.speed > 2)) throw Error(`Expected a stop at ${x},${z} by ${startWay}, got ${r.state} at ${r.x},${r.z} and ${r.speed} m/s`);
    }
    if (step.parked) {
      const contact = r.barrier?.contact;
      if (!contact?.recovery || Math.abs(contact.clearance - .2) > .003) throw Error(`Parked vehicle contact: ${JSON.stringify(contact)}`);
    }
    if (r.barrier && (!r.barrier.stopped || r.barrier.deviation > .45)) throw Error(`Expected barrier at ${step.blocked.slice(2)}, got ${r.x},${r.z}`);
    if (r.barrier?.sill) {
      const frames = r.barrier.sill, limit = step.blocked[2];
      const missed = frames.find(q => !q.supported || q.x > limit + .002 || step.jamb && q.zone !== 'platform');
      if (missed) throw Error(`Outside the train threshold: ${JSON.stringify(missed)}`);
      if (step.sprint && (r.state !== 'train' || !frames.some(q => q.zone === 'train' && q.speed > 5))) throw Error('Did not sprint through the open door');
    }
    if (step.portal) {
      const [x, z, open] = step.portal;
      const door = r.portals?.find(q => q.x === x && q.z === z);
      if (door?.open !== open || door.walls !== (open ? 0 : 2)) throw Error(`Portal ${x},${z}: expected ${open}, got ${JSON.stringify(door)}`);
    }
    if (step.control) {
      const [x, z, width] = step.control, q = r.control;
      if (!q.unlocked || q.open !== 1 || q.width !== width || Math.hypot(q.x - x, q.z - z) > .001) throw Error(`Expected gate ${step.control}, got ${JSON.stringify(q)}`);
    }
    if (step.taxis && (r.taxis.length < step.taxis || new Set(r.taxis.map(q => q.key)).size !== r.taxis.length || r.taxis.some(q => !q.road))) throw Error(`Expected ${step.taxis} or more distinct taxis on the road, got ${JSON.stringify(r.taxis)}`);
    if (step.pastPost) {
      const [x, z, i] = step.pastPost, [cx, cz, w, l] = TAXI_POSTS[i];
      const clearance = (a, b) => Math.hypot(Math.max(0, Math.abs(a - cx) - w / 2), Math.max(0, Math.abs(b - cz) - l / 2));
      let gap = Infinity;
      for (let j = 1; j < r.path.length; j++) {
        const [a, b] = r.path[j - 1], [u, v] = r.path[j], n = Math.max(1, Math.ceil(Math.hypot(u - a, v - b) / .005));
        for (let k = 0; k <= n; k++) gap = Math.min(gap, clearance(a + (u - a) * k / n, b + (v - b) * k / n));
      }
      entry.gap = gap;
      if (Math.abs(gap - .28) > .003 || (r.path[0][0] - cx) * (r.x - cx) >= 0 || Math.hypot(r.x - x, r.z - z) > .4) throw Error(`Expected contact and passage around post ${i}, got ${gap} m at ${r.x},${r.z}`);
    }
    if (step.crosswalk) {
      const [x, z, count] = step.crosswalk, { kerbs } = r;
      const changes = kerbs.slice(1).map((p, i) => Math.abs(p.ground - kerbs[i].ground));
      const ramps = kerbs.slice(1).filter((p, i) => (kerbs[i].ground < .06) !== (p.ground < .06));
      if (r.state !== 'street' || Math.hypot(x - r.x, z - r.z) > .4 || ramps.length !== count || changes.some(d => d > .04)) throw Error(`Expected ${count} dropped kerbs to ${x},${z}; got ${ramps.length}, largest step ${Math.max(...changes)} m`);
    }
    if (r.rise) {
      const { samples, from, turn } = r.rise;
      if (turn && (turn.drift > .001 || Math.abs(turn.heading - YAW - r.yaw) > .001)) throw Error(`Lost heading on standing: ${JSON.stringify(turn)}, yaw: ${r.yaw}`);
      const jumps = samples.some((x, i) => Math.abs(x - (i ? samples[i - 1] : from)) > .201);
      if (r.state !== 'train' || r.action || samples.at(-1) !== 0 || jumps) throw Error(`Did not step into the aisle: ${JSON.stringify(r.rise)}`);
    }
    if (step.coach && r.coach !== step.coach) throw Error(`Expected coach ${step.coach}, got ${r.coach}`);
    if (step.gateWidth && step.gateWidth !== r.reader?.width) throw Error(`Expected ${step.gateWidth} m gate, got ${r.reader?.width}`);
    for (const { cabin } of r.trace) if (cabin?.at === 'moving' && (cabin.open.some(Boolean) || cabin.closedLandings?.includes(false))) throw Error('Open door while lift is moving');
    if (r.stuck) throw Error(`No progress for 3.3 s towards ${step[0]},${step[1]}`);
    if (stepFree && r.obstructions.length) throw Error(`Not step-free: ${r.obstructions.join(', ')}`);
    if (step.state && r.state !== step.state) throw Error(`Expected ${step.state}, got ${r.state}`);
    if (step.photo !== undefined) {
      const mode = step.photo ? 'photo' : 'ride';
      if (r.view.mode !== mode) throw Error(`Expected ${mode}, got ${r.view.mode}`);
      if (r.view.prompt !== undefined && r.view.prompt !== (step.photo ? '' : r.hint)) throw Error(`Wrong prompt in ${mode}: ${r.view.prompt}, action: ${r.hint}`);
    }
    if (step.zone && r.zone !== step.zone) throw Error(`Expected zone ${step.zone}, got ${r.zone}`);
    if (step.lift && !r.lift?.includes(step.lift)) throw Error(`Expected lift ${step.lift}, got ${r.lift}`);
    if (step.pins !== undefined && r.pins !== step.pins) throw Error(`Expected ${step.pins} lift markers, got ${r.pins}`);
    if (step.platform && !r.platform?.includes(step.platform)) throw Error(`Expected platform ${step.platform}, got ${r.platform}`);
    if (step.expect && ![r.hint, r.place, r.detail, r.action, r.toast].some(text => text?.includes(step.expect))) throw Error(`Missing text: ${step.expect}`);
    if (step.guide === false ? r.guide : step.guide && !r.guide?.includes(step.guide)) throw Error(`Expected guide ${step.guide}, got ${r.guide}`);
    if (inspector && (i + 1) % steps.length === 0) {
      await inspector.send('HeapProfiler.collectGarbage');
      const heap = await inspector.send('Runtime.getHeapUsage');
      const retired = process.env.LIFECYCLE ? await p.evaluate(() => window.santsLoads.afterGC()) : undefined;
      log.cycles.push({ cycle, heap, ...r.cost, retired });
      fs.writeFileSync(path.join(out, 'cycles.json'), JSON.stringify(log.cycles, null, 2));
    }
  }
} catch (e) {
  log.failure = e.message; process.exitCode = 1;
  console.error(file, 'after', log.steps.length, 'steps:', e.message);
  if (game) await shot('failure').catch(e => console.error(e.message));
} finally {
  server?.close();
  const frames = log.steps.flatMap(r => r.intervals).sort((a, b) => a - b);
  if (frames.length) {
    const ms = frames.reduce((sum, dt) => sum + dt, 0), count = frames.length;
    log.render = { count, ms, fps: 1000 * count / ms, mean: ms / count, p95: frames[Math.ceil(.95 * count) - 1], max: frames.at(-1), over60: frames.filter(dt => dt > 60).length };
  }
  if (game && process.env.LIFECYCLE) {
    log.lifecycle = await game.p.evaluate(() => {
      const { loads, releases, openings, errors } = window.santsLoads;
      return { loads, releases, openings, errors };
    }).catch(() => null);
    if (!log.failure && (!log.lifecycle || log.lifecycle.errors.length)) {
      log.failure = log.lifecycle?.errors.join('; ') || 'Load audit unavailable';
      console.error(log.failure); process.exitCode = 1;
    }
  }
  if (game && process.env.PROFILE) {
    const profile = await game.p.evaluate(() => window.santsProfile).catch(() => null);
    if (profile) fs.writeFileSync(path.join(out, 'frames.json'), JSON.stringify(profile));
    else if (!log.failure) { log.failure = 'Frame profile unavailable'; process.exitCode = 1; }
  }
  log.errors = [...new Set(game?.errors)];
  fs.writeFileSync(path.join(out, 'log.json'), JSON.stringify(log, null, 2) + '\n');
  try { await stopRecording?.(); } finally { await game?.close(); }
}
