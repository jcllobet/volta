import * as THREE from 'three';
import { hash, U } from '../data.js';
import { FRAME, toOwn, toWorld } from '../inside/plan.js';
import { lies, lyingDepth } from '../land.js';
import { box, cyl, merge, rod } from '../shapes.js';
import { arc, RADIUS } from './marina.js';
import { lakeEdge } from './garden.js';

const IRON = 0x343936, BRONZE = 0x695a40, CAP = 0xbeb39e;
const point = (x, d, h = 0) => [x, h + .12, -d];
const world = ([x, d]) => toWorld(x, -d);
const along = (a, b, t) => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
const length = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const angle = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const span = (a, b, y, h, width, colour, lap = 0) => box(length(a, b) + lap, h, width, colour, ...point(...along(a, b, .5), y), 0, angle(a, b));
const palette = [0xafa48d, 0xbdb29e, 0xb1a692, 0xb9ac94, 0xa59b8c, 0xbcad99];

let stone, glass, signs;
function stonework(T) {
  if (stone) return stone;
  stone = lies(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .83 }));
  stone.onBeforeCompile = shader => {
    shader.uniforms.tGrain = { value: T.noise };
    shader.uniforms.uWet = U.uWet;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMasonry;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMasonry = position;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMasonry; uniform sampler2D tGrain; uniform float uWet;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 st = vMasonry.xz + vMasonry.y * vec2(.48, .82);
        vec3 n = texture2D(tGrain, st / 1.65).rgb;
        diffuseColor.rgb *= (.68 + .37 * n.r + .27 * n.b) * (1. - .27 * uWet) * (.66 + .34 * smoothstep(.1, .52, vMasonry.y));`);
  };
  stone.customProgramCacheKey = () => 'marina-stone';
  return stone;
}

function lamps() {
  if (glass) return glass;
  glass = lies(new THREE.MeshStandardMaterial({ color: 0xe7d8ba, emissive: 0xffde9d }));
  glass.onBeforeCompile = shader => {
    shader.uniforms.uNight = U.uNight;
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= uNight * 5.;');
  };
  return glass;
}

function directions() {
  if (signs) return signs;
  const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 512;
  const ctx = canvas.getContext('2d');
  for (const [i, label] of ['Entrada general', 'Grups'].entries()) {
    const top = 256 * i;
    ctx.fillStyle = '#363430'; ctx.fillRect(0, top, 1024, 256);
    ctx.fillStyle = '#ad242b'; ctx.fillRect(0, top + 119, 1024, 137);
    ctx.fillStyle = 'white'; ctx.font = '56px Georgia'; ctx.fillText('SAGRADA FAMÍLIA', 40, top + 78);
    ctx.font = 'bold 68px sans-serif'; ctx.fillText(label, 40, top + 209);
    ctx.font = 'bold 95px sans-serif'; ctx.fillText(i ? '→' : '←', 880, top + 212);
  }
  const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  return signs = lies(new THREE.MeshStandardMaterial({ map, roughness: .64 }));
}

function place(c, name, geometry, material, cast = true) {
  geometry.rotateY(-FRAME.yaw);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(FRAME.x, 0, FRAME.z);
  mesh.receiveShadow = true;
  if (cast) { mesh.castShadow = true; mesh.customDepthMaterial = lyingDepth(); }
  mesh.name = name;
  c.put(mesh);
}

function entrance(c, S, T) {
  const work = [], panels = [];
  const fence = (a, b, height) => {
    const count = Math.ceil(length(a, b) / 2.45);
    S.wall(...world(a), ...world(b), true);
    for (let i = 0; i < count; i++) {
      const p = along(a, b, i / count), q = along(a, b, (i + 1) / count);
      work.push(span(p, q, height / 2, height, .55, 0x7d7365, .04));
      const courses = Math.round(height / .27), rise = height / courses;
      for (let j = 0; j < courses; j++) {
        const offset = (j % 2) * .5;
        for (let k = 0; k < 2 + offset; k++) {
          const l = along(p, q, Math.max(0, (k - offset) / 2)), r = along(p, q, Math.min(1, (k + 1 - offset) / 2));
          work.push(span(l, r, (j + .5) * rise, rise - .016, .599, palette[Math.floor(hash(i * 83 + k, j) * palette.length)], -.016));
        }
      }
      work.push(span(p, q, height + .075, .15, .73, CAP, -.01));
      for (const y of [height + .28, 2.93, 3.14]) work.push(span(p, q, y, .056, .085, IRON, .03));
      for (let j = 0; j < 17; j++) {
        const [x, d] = along(p, q, j / 17), h = 3.22 + .18 * Math.cos(j * 2 * Math.PI / 17);
        work.push(box(j ? .032 : .095, h - height, j ? .044 : .095, IRON, ...point(x, d, (height + h) * .5), 0, angle(a, b)));
      }
      work.push(cyl(.025, .14, .26, BRONZE, 5, ...point(...p, 3.47)));
    }
  };
  const wall = [[-19.8, 65.3], [-38, 65.3], [-40.2, 65], [-42, 64.2], [-44, 62.5], [-57.8, 48.7], [-57.8, 31], [-55, 27], [-44, 21.5]];
  for (let i = 1; i < wall.length; i++) fence(wall[i - 1], wall[i], 1.62);
  for (const side of [-1, 1]) {
    const start = [side * 11.6, 43.8], end = [side * 15.65, 64.55];
    fence(start, end, .81);
    for (const [x, d] of [end, [side * 19.8, 65.35]]) {
      work.push(cyl(.51, .54, 2.01, 0xb3a38b, 12, ...point(x, d, .99)));
      for (let i = 0; i < 7; i++) work.push(cyl(.545, .555, .26, palette[i % palette.length], 12, ...point(x, d, .15 + i * .285)));
      work.push(cyl(.62, .68, .19, CAP, 12, ...point(x, d, 2.08)), cyl(.17, .31, 1.55, IRON, 8, ...point(x, d, 2.95)), cyl(.02, .25, .48, BRONZE, 6, ...point(x, d, 3.95)));
      S.post(...toWorld(x, -d), .57);
    }
    const x = side * 22, d = 65.97;
    work.push(box(3.9, 1.04, .16, IRON, ...point(x, d, 2.15)));
    for (const dx of [-1.6, 1.6]) work.push(box(.085, 2.6, .085, IRON, ...point(x + dx, d, 1.3)));
    const board = new THREE.PlaneGeometry(3.8, .95).toNonIndexed(), uv = board.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * .5 + (side < 0 ? .5 : 0));
    panels.push(board.rotateY(Math.PI).translate(...point(x, d + .09, 2.15)));
    for (let j = 0; j < 9; j++) {
      const d = 44.44 - j * .48, h = (j + 1) * .113;
      work.push(box(8.9, h, .5, 0xb4a68f, ...point(side * 6.35, d - .25, h * .5)), box(8.94, .055, .5, CAP, ...point(side * 6.35, d - .24, h)));
    }
    for (const x of [side * 1.9, side * 10.77]) {
      work.push(rod(point(x, 44.4, 1.05), point(x, 40.1, 2.02), .042, BRONZE));
      for (let i = 0; i < 4; i++) work.push(cyl(.034, .04, 1.02, IRON, 6, ...point(x, 44.35 - i * 1.4, .53 + i * .32)));
    }
  }
  place(c, 'Marina · portal', merge(work), stonework(T));
  place(c, 'Marina · entrada', merge(panels), directions(), false);
}

function seating(c, S, T) {
  const work = [], lenses = [];
  for (const [start, finish] of [[-43,-29], [-19.9,13.7], [18,21.5], [31,44]]) {
    const count = Math.ceil((finish - start) / 1.8), seat = x => [x, arc(x, RADIUS - 1.27)];
    for (let i = 0; i < count; i++) {
      const a = seat(start + (finish - start) * i / count), b = seat(start + (finish - start) * (i + 1) / count);
      work.push(span(a, b, .102, .26, .85, 0x8b857a), span(a, b, .319, .211, 1.046, 0xc3bdb0, -.009), span(a, b, .437, .036, 1.01, 0xd1cbbe, -.015));
      if (!i) S.post(...world(a), .53);
      for (const p of [along(a, b, .33), along(a, b, .67), b]) S.post(...world(p), .53);
    }
  }
  c.marinaLights = [];
  for (const x of [-38.5, -29.8, -17.5, -5.8, 5.8, 19.8, 32, 41]) {
    const d = arc(x, RADIUS - .4), p = point(x, d), top = point(x, d - .91, 10.6);
    work.push(rod(p, top, .152, 0x777b79, .089, 9), cyl(.235, .26, .34, 0x545450, 10, ...point(x, d, .16)));
    for (const s of [-1, 1]) {
      const head = point(x + s * .31, d - 1.14, 10.3);
      work.push(rod(top, head, .054, IRON), cyl(.203, .264, .28, 0x565956, 10, ...head, -.35, 0, .21 * s));
      lenses.push(cyl(.228, .212, .038, 0xffffff, 10, ...point(x + s * .34, d - 1.19, 10.16), -.35, 0, .21 * s));
    }
    const [wx, wz] = toWorld(x, -d);
    S.post(wx, wz, .23);
    c.marinaLights.push({ x: wx, z: wz, lamp: { reach: 17, power: 3.8 } });
  }
  place(c, 'Plaça de Gaudí · banc', merge(work), stonework(T));
  place(c, 'Plaça de Gaudí · llum', merge(lenses), lamps(), false);
}

function lakeside(c, textures) {
  const work = [];
  for (const [a, b] of lakeEdge(c)) {
    const n = Math.ceil(length(a, b) / 1.65);
    for (let i = 0; i < n; i++) {
      const p = along(a, b, i / n), q = along(a, b, (i + 1) / n);
      work.push(span(p, q, -.056, .22, .32, palette[i % palette.length], -.008));
      if (p[1] < 139 && q[1] < 139 && p[0] < 22) continue;
      work.push(box(.056, .84, .056, IRON, ...point(...p, .45)), span(p, q, .87, .068, .069, IRON, .02));
      for (const h of [.31, .59]) work.push(span(p, q, h, .023, .026, IRON));
    }
  }
  if (work.length) place(c, 'Plaça de Gaudí · estany', merge(work), stonework(textures));
}

/** Retire the pre-works furniture before the cell registers its lights, seats and obstacles. */
export function* marina(c, { s: streets, T: textures, lampGrid }) {
  const keep = o => {
    const [x, z] = toOwn(o.x, o.z);
    return Math.abs(x) > 46 || z > -65 || -z > arc(x) + .4;
  };
  c.L.park_bench = c.L.park_bench.filter(keep);
  c.K.lamp = c.K.lamp.filter(keep);
  c.L.street_lamp = c.K.lamp;
  seating(c, streets, textures);
  for (const o of c.marinaLights) lampGrid.add(o, o.x, o.z, o.x, o.z);
  yield;
  lakeside(c, textures);
  yield;
  entrance(c, streets, textures);
  yield;
}
