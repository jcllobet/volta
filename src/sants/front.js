import { lies } from '../land.js';
import { CENTRE, COLUMNS, POSTS, SERVICES, SQUARES, WALLS, YAW } from './plan.js';
import { taxiShelters } from './peiro.js';
import { plaza } from './plaza.js';

const steel = 0x45515d, blue = 0x172b44, trim = 0xb9c2c3, light = 0xfff1d8;

function curtain(k, far, height, { paint, glass, clear, metal }) {
  const { box } = k;
  for (const [x, z, w, l] of WALLS) {
    const across = w > l, span = Math.max(w, l), n = Math.round(span / 1.55);
    if (!far && across && Math.abs(z) === 70) {
      clear.push(box(w, 3.5, l, 0x8eabb6, x, 2.15, z));
      glass.push(box(w, 1.62, l, 0x3e5766, x, 4.68, z));
      for (const y of [1.01, 1.55]) paint.push(box(w, .044, l + .018, 0xc3d1d2, x, y, z));
      metal.push(box(w, .14, .52, trim, x, 3.89, z));
    } else glass.push(box(w, height + .6, l, 0x273949, x, height / 2 - .3, z));
    for (const [y, h] of [[.22, .45], [2.7, .1]]) paint.push(box(w + .1, h, l + .1, steel, x, y, z));
    if (!far) for (let i = 0; i <= n; i++) {
      const a = span * (i / n - .5);
      paint.push(box(across ? .09 : .5, height, across ? .5 : .09, steel, x + (across ? a : 0), height / 2, z + (across ? 0 : a)));
    }
  }
  for (const [x, z, w, l] of COLUMNS) if (Math.abs(z) > 70) {
    paint.push(box(w, height + .4, l, blue, x, height / 2 - .2, z));
    if (far) continue;
    const side = Math.sign(z);
    metal.push(box(w + .04, .52, l + .04, trim, x, .36, z), box(w, .53, 4.6, steel, x, 5.85, side * 72.42));
    for (const d of [-1, 1]) metal.push(box(.075, 4.94, .08, trim, x + d * .36, 3.1, z + side * .44));
  }
}

function entrance(k, far, x, width, { paint, metal, glow }) {
  const { box } = k;
  paint.push(box(width + .7, 1.56, .36, blue, x, 4.65, -74.32), box(width, .14, 4.1, steel, x, 3.91, -72.05));
  glow.push(box(width, .08, .15, light, x, 3.87, -74.36));
  if (far) return;
  for (let i = 0; i < width; i += 2) glow.push(box(.115, .055, 3.35, light, x - width / 2 + i + 1, 3.823, -72.08));
  for (const d of [-1, 1]) {
    const jamb = x + d * width / 2;
    paint.push(box(.32, 1.61, 4.18, blue, jamb + d * .16, 4.65, -72.1));
    metal.push(box(.15, .12, 4.2, trim, jamb, 3.82, -72.1));
  }
  metal.push(box(width, .095, .21, trim, x, 3.76, -70.31));
  paint.push(box(width - .2, .016, 3.2, 0x485052, x, .159, -71.73));
  for (let i = 0; i < 17; i++) metal.push(box(width - .22, .009, .036, 0x909a99, x, .17, -70.2 - .19 * i));
}

function shades(k, { metal, paint, glow }) {
  const { box } = k;
  for (const d of [-1, 1]) {
    const x = d * 20.75;
    for (let i = 0; i < 13; i++) metal.push(box(13.5, .052, .38, trim, x, 3.16 + i * .196, 70.72));
    for (let i = 0; i <= 5; i++) paint.push(box(.066, 3.33, .09, steel, d * (14.1 + i * 2.64), 4.7, 70.51));
  }
  for (let i = 0; i < 4; i++) metal.push(box(55, .045, .34, trim, 0, 5.6 + i * .17, 70.72));
  paint.push(box(28.6, .18, 3.9, steel, 0, 3.83, 72.05));
  glow.push(box(28.4, .08, .14, light, 0, 3.78, 74));
  for (let x = -13.2; x < 14; x += 2.2) {
    metal.push(box(.09, .11, 3.88, trim, x, 3.72, 72.05));
    glow.push(box(1.85, .045, .11, light, x + 1.1, 3.72, 72.74));
  }
}

function stationSheet(g, w, h) {
  g.fillStyle = '#15273c'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const rows = ['BARCELONA-SANTS', '', '↑  Sortida   ·   Plaça dels Països Catalans', '↑  Sortida   ·   Plaça de Joan Peiró   ·   Taxi', '←  Països Catalans      Joan Peiró  →', '←  Joan Peiró      Països Catalans  →', '', '↑  Trens    ·    Metro'];
  rows.forEach((text, i) => {
    g.fillStyle = i && i < 7 ? '#ffe879' : '#f8fafc';
    g.font = `bold ${i === 0 || i === 7 ? 78 : 53}px Arial`;
    g.fillText(text, w / 2, 50 + 96 * i, w - 24);
  });
  g.fillStyle = '#ffd14c'; g.font = 'bold 72px Arial';
  ['TAXI', 'TAXI  →', '↑  TAXI'].forEach((text, i) => g.fillText(text, (i + .5) * w / 3, 626, w / 3 - 22));
  const [av, regional] = SERVICES;
  const services = [[regional.name, regional.colour, 398], [av.name, av.colour, 234], ['Metro  L3  L5', '#bb202c', 392]];
  g.font = 'bold 53px Arial';
  for (const [row, order] of [[1, services], [8, [...services].reverse()]]) {
    let x = 0;
    for (const [text, colour, length] of order) {
      g.fillStyle = colour; g.fillRect(x, row * 96, length, 96);
      g.fillStyle = '#fff'; g.fillText(text, x + length / 2, row * 96 + 51); x += length;
    }
  }
}

export function front(k, far, parts, height) {
  const { box, put } = k, signs = [];
  const layers = { paint: [], metal: [], glass: [], clear: [], glow: [], roof: [] };
  const { paint, metal, glow } = layers;
  const place = shapes => put(shapes, { at: [CENTRE[0], 0, CENTRE[1]], rot: [0, -YAW, 0] });
  const label = (x, y, z, angle, width, h, row, column = 0) => {
    const g = k.card(width, h), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      if (row === 6) uv.setX(i, (column + .01 + .98 * uv.getX(i)) / 3);
      uv.setY(i, 1 - (row + .01 + .98 * (1 - uv.getY(i))) / 9);
    }
    signs.push(put(g, { at: [x, y, z], rot: [0, angle, 0] }));
  };
  curtain(k, far, height, layers);
  for (const { side: d } of SQUARES) {
    const angle = d < 0 ? Math.PI : 0;
    paint.push(box(126, 1, .6, blue, 0, height - .5, d * 70), box(.6, 1, 140, blue, d * 63, height - .5, 0));
    paint.push(box(27, 2.45, .35, blue, 0, height + 2.88, d * 75.15));
    label(0, height + 2.88, d * 75.34, angle, 26.8, 2.43, 0);
    for (const x of [-40, 0, 40]) {
      const w = x ? 12 : 28;
      paint.push(box(w, 1.55, .7, blue, x, 4.65, 70 * d));
      glow.push(box(w, .08, .55, light, x, 3.86, 70 * d));
      if (d < 0) entrance(k, far, x, w, layers);
      label(x, 4.66, d < 0 ? -74.52 : 70.37, angle, x ? 11.9 : 18, 1.49, d < 0 ? (x ? 7 : 1) : (x ? 0 : 8));
      label(x, 4.66, 69.63 * d, angle + Math.PI, x ? 11.9 : 19, 1.49, d < 0 ? 2 : 3);
    }
    if (!far) {
      paint.push(box(.13, .86, 9.2, blue, d * 63.31, 3.4, 0));
      label(d * 63.38, 3.4, 0, d * Math.PI / 2, 9.1, .83, d < 0 ? 4 : 5);
    }
  }
  paint.push(box(134, .23, .36, steel, 0, height + .1, -75.06), box(134, .12, .4, trim, 0, height + 1.63, -75.06));
  if (!far) {
    shades(k, layers);
    for (let x = -66; x <= 66; x += 2) metal.push(box(.075, .17, 4.64, trim, x, height - .09, -72.61));
    for (let x = -65; x <= 65; x += 5) metal.push(box(.052, 1.4, .06, steel, x, height + .91, -75.23));
  }
  taxiShelters(k, far, layers, label);
  if (!far) for (const x of [-40, 0, 40]) {
    paint.push(box(2.98, .83, .14, blue, x, 3.29, 69.86));
    label(x, 3.29, 69.78, Math.PI, 2.92, .78, 6, x < 0 ? 2 : 1);
  }
  const site = plaza(k, far, POSTS, layers);
  for (const item of site) { place(item.geo); lies(item.mat); }
  for (const [slot, list] of Object.entries(layers)) if (list.length) (parts[slot] ||= []).push(...place(list));
  return [k.decal(k.merge(place(signs)), 1024, 864, stationSheet, { glow: 1, key: 'sants-front' }), ...site];
}
