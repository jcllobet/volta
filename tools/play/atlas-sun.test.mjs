import test from 'node:test';
import assert from 'node:assert/strict';
import { wallsOf, floorOf, skylineOf, sunOfDay, sunOfYear } from '../../src/play/atlas-sun.js';

const flat = () => 0, window = { x: 0, y: 10, z: 0, facing: 180 };
const south = (distance, top) => [[-500, distance, 500, distance, top]];
const hours = (day, spot, walls, H = flat) => sunOfDay(day, spot, skylineOf(spot, walls, H)).hours;

test('a house across the street takes the December sun and leaves the June sun', () => {
  // At noon the sun stands 25° high in December and 72° in June.
  assert.equal(hours('2027-12-21', window, south(20, 20)), 0);
  const low = hours('2027-12-21', window, south(20, 18)), open = hours('2027-12-21', window, []);
  assert.ok(low > 1 && low < open, `${low} of ${open} h`);
  assert.ok(hours('2027-06-21', window, south(20, 20)) > 6);
});

test('a higher floor gets more sun', () => {
  const floors = [2, 8, 14, 20].map(y => hours('2027-12-21', { ...window, y }, south(20, 22)));
  assert.equal(floors[0], 0);
  assert.ok(floors.every((h, i) => !i || h >= floors[i - 1]) && floors[3] > 7, floors.join(' '));
});

test('hills count, and what is lower than the window does not', () => {
  const hill = (x, z) => z > 1000 ? 600 : 0;
  assert.equal(hours('2027-12-21', window, [], hill), 0);
  assert.equal(hours('2027-12-21', window, south(20, 9)), hours('2027-12-21', window, []));
});

test('a window to the north gets sun only around midsummer', () => {
  const year = sunOfYear(2027, { ...window, facing: 0 }, [], flat);
  assert.equal(year[11].hours, 0);
  assert.ok(year[5].hours > 3);
});

test('walls of a cell include its courtyards and stand on the ground at the middle of the house', () => {
  const ring = [[0, 0, 30, 0, 30, 30, 0, 30], [10, 10, 20, 10, 20, 20, 10, 20]];
  const cell = { head: { own: 1 }, lines: () => ({ of: i => ring[i] }), get: key => ({ rings: [0, 2], h: [20], gid: [7] })[key] };
  const walls = wallsOf(cell, x => x);
  assert.equal(walls.length, 8);
  assert.ok(walls.every(w => w[4] === 35));
  assert.equal(floorOf({ x: 5, z: 5 }, walls, flat), 35);
  assert.equal(floorOf({ x: 15, z: 15 }, walls, flat), 0);
  assert.equal(floorOf({ x: 31, z: 5 }, walls, flat), 0);
  // From inside the courtyard the June sun gets in, the December sun does not.
  const spot = { x: 15, y: 1, z: 15 };
  assert.equal(hours('2027-12-21', spot, walls), 0);
  assert.ok(hours('2027-06-21', { ...spot, y: 25 }, walls) > 2);
});

test('what stands in the east takes the morning, by the clock of Barcelona', () => {
  const clock = (walls, H = flat) => {
    const spot = { x: 0, y: 10, z: 0 }, { times } = sunOfDay('2027-06-21', spot, skylineOf(spot, walls, H));
    return [times[0].from, times.at(-1).to].map(t => t.getUTCHours() + 2 + t.getUTCMinutes() / 60);
  };
  const [rise, set] = clock([]), [wall, end] = clock([[30, -500, 30, 500, 40]]), [hill] = clock([], x => x > 1000 ? 600 : 0);
  assert.ok(Math.abs(rise - 6.3) < .1 && Math.abs(set - 21.45) < .1, `${rise} to ${set}`);
  assert.ok(wall > 10 && wall < 12 && end === set, `${wall} to ${end}`);
  assert.ok(hill > 7 && hill < 12, `${hill}`);
});

test('a slope right in front of the window counts', () => {
  assert.ok(hours('2027-12-21', window, [], (x, z) => z > 15 && z < 40 ? 20 : 0) < 1);
});
