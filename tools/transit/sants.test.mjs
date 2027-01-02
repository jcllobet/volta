import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { PerspectiveCamera, Quaternion, Vector3 } from 'three';

globalThis.self ??= globalThis;
globalThis.location ??= { search: '?bike=bicing' };
const channels = mock.method(globalThis, 'MessageChannel');
const { Foot, PACE } = await import('../../src/play/foot.js');
const { Feet } = await import('../../src/play/feet.js');
const { Walk } = await import('../../src/play/walk.js');
const { Sants } = await import('../../src/sants/index.js');
const { GATES, SERVICES, YAW, world } = await import('../../src/sants/plan.js');
const { hall } = await import('../../src/sants/hall.js');
const { platform } = await import('../../src/sants/platform.js');
const { Sheet } = await import('../../src/transit/kit/signs.js');
channels.mock.restore();
for (const { result } of channels.mock.calls) result.port1.unref();

function checkSigns(build) {
  const pen = {
    clearRect() {}, fillRect() {}, ellipse() {}, fill() {}, save() {}, restore() {}, translate() {},
    beginPath() {}, rect() {}, clip() {}, roundRect() {},
    stroke() {}, fillText() {}, measureText: text => ({ width: text.length * 22 }),
  };
  const put = mock.method(Sheet.prototype, 'put');
  const previous = globalThis.document;
  globalThis.document = { createElement: () => ({ getContext: () => pen }) };
  try {
    const station = build();
    assert.ok(put.mock.calls.length);
    for (const { arguments: [key], this: sheet } of put.mock.calls) assert.ok(sheet.had.has(key), `Missing sign: ${key}`);
    return station;
  } finally {
    put.mock.restore();
    if (previous) globalThis.document = previous;
    else delete globalThis.document;
  }
}

/** Start at train-local x, z in metres. Only the player display and the surrounding street are absent. */
function passenger(P, x, z) {
  const [u, v] = world(P.service.axis + P.service.trainX + x, z);
  const bike = { pos: new Vector3(u, 0, v), camYaw: YAW, look: 0, camPitch: 0, place() {}, hero: { show() {} } };
  const foot = Object.assign(Object.create(Foot.prototype), {
    bike, feet: new Feet(), cars: new Set([P.consist]), floor: P.floors, y: P.frame.y, yaw: YAW,
    mode: () => 'ride', on: true, ui: { hint(text) { this.h0 = text; } }, ask: { wind() {} }, loss: { hint() {} },
    t: 0, v: 0, wind: 1, air: 0, gain: 0, turning: 0, far: 0, rest: 0, landed: 10, sound: {}, more: [],
    camera: new PerspectiveCamera(58, 16 / 9, .08, 1000), eye: new Vector3(), V: new Vector3(), Q: new Quaternion(),
    draw() {}, stand() {}, near0: () => null,
  });
  foot.floor.place(u, v, foot.y);
  return foot;
}

function cross(foot, distance, hz) {
  const step = PACE.run / hz;
  for (let d = 0; d < Math.abs(distance); d += step) {
    foot.carry();
    foot.doorway();
    foot.yaw = YAW + Math.sign(distance) * Math.PI / 2;
    foot.push(step);
    foot.keepAt();
    const a = foot.at;
    const height = foot.car ? foot.car.floor.height(a.x, a.z, a.y) : foot.floor.height(foot.pos.x, foot.pos.z, foot.y);
    assert.notEqual(height, null, `Lost support at ${hz} Hz`);
  }
}

function sitAndStand(P, seat, turn, hz, view) {
  const f = passenger(P, Math.sign(seat.x) * .05, seat.z);
  const station = Object.assign(Object.create(Sants.prototype), { platform: P, foot: f, access: {} });
  f.before = [dt => station.update(dt)];
  f.more = [station];
  f.view = view;
  f.board(P.consist);
  const walk = Object.assign(Object.create(Walk.prototype), {
    foot: f, bike: f.bike, locked: true, head: f.yaw, mode: f.mode, K: {}, at: -1, t: 0,
    game: { start() {} }, play: { runs: { start() {} }, lesson: { start() {} } },
  });
  walk.hook();
  const frame = () => {
    const input = { steer: 0 };
    f.update(1 / hz, input);
    f.watch(f.camera, 1 / hz, input);
  };
  frame();
  assert.equal(f.seatNear(), seat);
  assert.ok(f.key('use'));
  for (let i = 0; i < hz; i++) frame();
  assert.equal(f.sat, seat);
  const hint = f.ui.h0;
  assert.match(hint, /Aixecar-se/);
  if (seat.code) assert.ok(hint.endsWith(`Cotxe ${seat.coach} · Plaça ${seat.code}`));
  else assert.doesNotMatch(hint, /Plaça/);
  f.ui.hint('');
  walk.head += turn;
  const heading = walk.head;
  frame();
  assert.equal(f.ui.h0, hint);
  assert.ok(f.key('use'));
  for (let i = 0; i < hz; i++) {
    frame();
    assert.ok(Math.abs(walk.head - heading) < 1e-6);
    assert.ok(f.car === P.consist && Math.abs(f.at.z - seat.z) < 1e-6);
    assert.notEqual(f.car.floor.height(f.at.x, f.at.z, f.at.y), null);
  }
  assert.ok(!f.sat && !f.act && Math.abs(f.at.x) < 1e-6);
  if (!view) assert.ok(Math.abs(f.yaw - heading) < 1e-6);
  walk.K.go = true;
  for (let i = 0; i < hz / 3; i++) frame();
  assert.ok(Math.abs(f.at.z - seat.z) > .1);
  assert.ok(Math.abs(walk.head - heading) < 1e-6);
}

test('the concourse fits all requested signs on the sheet', () => {
  const lanes = GATES.map(gate => ({ gate }));
  checkSigns(() => hall(0, { G: { traffic: { people: {} } }, sants: { access: { lanes } } }));
});

for (const { boarding: service } of SERVICES) {
  const P = checkSigns(() => platform(service)), car = P.consist;
  test(`${service.name}: all open doors admit a sprint, the opposite wall holds and the platform is reachable again`, () => {
    assert.ok(car.doors.length);
    for (const d of car.doors) for (const hz of [20, 24, 120]) {
      const f = passenger(P, d.x - 1.7, d.z);
      cross(f, 6.7, hz);
      assert.ok(f.car === car && f.at.x > 1 && f.at.x < -d.x - .22);
      cross(f, -4.2, hz);
      assert.ok(!f.car && f.floor === P.floors);
      assert.ok(f.inside(car, f.pos.x, f.pos.z, f.y).x < d.x - .9);
    }
  });

  test(`${service.name}: the platform edge holds outside each opening and at closed doors`, () => {
    for (const d of car.doors) for (const offset of [-1, 0, 1]) {
      const f = passenger(P, d.x - 1.7, d.z + offset * (d.w / 2 + .05));
      const open = d.open;
      if (!offset) d.open = 0;
      try {
        cross(f, 6.7, 24);
        assert.ok(!f.car);
        const a = f.inside(car, f.pos.x, f.pos.z, f.y);
        assert.ok(Math.abs(a.x - (d.x - .28)) < .001);
      } finally { d.open = open; }
    }
  });

  test(`${service.name}: only numbered seats have plates and a reserved seat is never offered`, () => {
    const numbered = service.name === 'AVE';
    const plates = [...P.sheet.had.keys()].filter(key => key.startsWith('seats:'));
    const codes = new Set(plates.flatMap(key => key.split(':').slice(1)));
    const places = new Set();
    assert.equal(plates.length > 0, numbered);
    for (const seat of car.seats) {
      assert.equal(!!seat.code, numbered);
      if (!numbered) continue;
      assert.ok(codes.has(seat.code));
      places.add(`${seat.coach}:${seat.code}`);
    }
    if (numbered) assert.equal(places.size, car.seats.length);
    const seat = car.seats[0], f = passenger(P, seat.x, seat.z);
    f.board(car);
    assert.equal(f.seatNear(), seat);
    seat.taken = true;
    try {
      assert.notEqual(f.seatNear(), seat);
      f.key('use');
      assert.notEqual(f.sat, seat);
    } finally { seat.taken = false; }
  });

  test(`${service.name}: the seat prompt returns and standing keeps the captured heading through the next steps`, () => {
    const seat = service.name === 'AVE' ? car.seats.find(s => s.coach === 5 && s.code === '10C')
      : car.seats.find(s => Math.abs(s.z - 14.9) < .001 && s.x < 0 && s.x > -.8);
    assert.ok(seat);
    for (const hz of [20, 30, 120]) for (const turn of [-.4128, 0, .4128]) for (const view of [0, 1]) sitAndStand(P, seat, turn, hz, view);
  });
}
