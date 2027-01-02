const mountain = -29, sea = 33, street = -225, station = -105;
export const PLAZA_BLOCKS = [[(mountain + sea) / 2, (street + station) / 2, sea - mountain, station - street]];

const screens = [
  [128143, 5.80, [[-22.53, -165.75], [-26.06, -165.88], [-24.76, -178.61], [-21.25, -178.30]]],
  [128144, 3.20, [[15.27, -165.55], [12.07, -165.75], [12.95, -178.11], [16.13, -177.86]]],
  [128145, 5.80, [[28.83, -165.40], [25.46, -165.50], [26.11, -179.04], [29.37, -178.75]]],
  [128146, 5.81, [[46.47, -165.45], [42.98, -165.53], [43.31, -178.67], [46.82, -178.66]]],
];
export const PLAZA_SCREENS = screens.map(([id]) => id);

const steel = 0x48555c, zinc = 0x9ca8a7, ink = 0x233640, yellow = 0xf6b826, halfTurn = Math.PI;
let siteMaterial;

export function plaza(k, far, posts, layers) {
  canopies(k, far, posts, layers);
  const solids = [], signs = [];
  utilities(k, far, solids);
  perimeter(k, far, solids, signs);
  waterproofing(k, far, solids);
  if (!siteMaterial) {
    const plain = k.materials().plain;
    siteMaterial = plain.clone();
    siteMaterial.onBeforeCompile = plain.onBeforeCompile;
    siteMaterial.customProgramCacheKey = plain.customProgramCacheKey;
  }
  const notices = k.decal(k.merge(signs), 1024, 1024, signSheet, { key: 'sants-works', clear: true, double: true, glow: .65 });
  notices.mat.transparent = false;
  return [paving(k, far), { geo: k.merge(solids), mat: siteMaterial }, notices];
}

function paving(k, far) {
  const pieces = [], step = far ? 3 : 1.5;
  function bay(x0, z0, x1, z1, colour) {
    const w = x1 - x0, d = z1 - z0;
    const plane = new k.THREE.PlaneGeometry(w, d, Math.ceil(w / step), Math.ceil(d / step));
    const tile = k.paint(plane, colour, (x0 + x1) / 2, .15, (z0 + z1) / 2, -halfTurn / 2);
    const { position, uv } = tile.attributes;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, position.getX(i) / 8, position.getZ(i) / 8);
    pieces.push(tile);
  }
  const stone = 0xe7dcd5, kerb = 0x918989, pale = 0xf7f5eb;
  bay(-36.5, -230, 45.5, street, stone);
  for (const [a, b] of [[-36.5, mountain], [sea, 45.5]]) {
    bay(a, street, a + .5, station, kerb);
    bay(a + .5, street, b - .5, station, stone);
    bay(b - .5, street, b, station, kerb);
  }
  for (const [a, b, colour] of [[station, -94, stone], [-94, -93.5, kerb], [-93.5, -76, pale], [-76, -75.5, kerb], [-75.5, -70, stone]]) bay(-61, a, 61, b, colour);
  const floor = k.decal(k.merge(pieces), 1024, 1024, g => {
    g.fillStyle = '#726f6d'; g.fillRect(0, 0, 1024, 1024);
    for (let row = 0; row < 16; row++) for (let i = 0; i < 8; i++) {
      const x = i * 128, y = row * 64, tone = 187 + Math.round(34 * k.hash(i, row));
      g.fillStyle = `rgb(${tone + 3},${tone},${tone - 4})`; g.fillRect(x + 1, y + 1, 127, 63);
      g.fillStyle = '#ffffff52'; g.fillRect(x + 1, y + 1, 127, 1);
      g.fillStyle = '#52494044'; g.fillRect(x + 127, y + 1, 1, 63);
    }
  }, { key: 'sants-granite', rough: .76 });
  const plain = k.materials().plain;
  floor.mat.map.wrapS = floor.mat.map.wrapT = k.THREE.RepeatWrapping;
  floor.mat.vertexColors = true;
  floor.mat.onBeforeCompile = plain.onBeforeCompile;
  floor.mat.customProgramCacheKey = plain.customProgramCacheKey;
  return floor;
}

function utilities(k, far, solids) {
  for (const [, h, ring] of screens) {
    solids.push(k.prism(ring, .08, h, 0xafa69b), k.prism(ring, h, h + .09, steel));
    if (far) continue;
    for (const [i, [x, z]] of ring.entries()) {
      const [a, b] = ring[(i + 1) % ring.length], w = Math.hypot(a - x, b - z);
      const n = Math.round(w / 3), panel = w / n, depth = h - .95;
      const trim = [k.box(w, .34, .12, 0x716e67, 0, .32, 0)];
      for (let j = 0; j < n; j++) {
        const u = (j + .5 - n / 2) * panel;
        trim.push(k.box(panel - .19, depth, .1, 0x262d30, u, .7 + depth / 2, 0));
        const blade = (y, z) => [[u - panel / 2 + .09, y, z], [u + panel / 2 - .09, y, z]];
        for (let y = .8; y < h - .25; y += .22) {
          trim.push(k.skin([blade(y - .06, .16), blade(y, .16), blade(y + .09, .04)], 0x737e7e, { smooth: false }));
        }
      }
      solids.push(...k.put(trim, { at: [(x + a) / 2, 0, (z + b) / 2], rot: [0, Math.atan2(b - z, x - a), 0] }));
    }
  }
}

function perimeter(k, far, solids, signs) {
  const { box, cyl, put } = k;
  const face = (width, height, x, y, z, angle, u, v, w, h) => {
    const card = k.card(width, height, x, y, z, 0, angle), uv = card.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (u + .5 + uv.getX(i) * (w - 1)) / 1024, 1 - (v + .5 + (1 - uv.getY(i)) * (h - 1)) / 1024);
    signs.push(card);
  };
  function board(x, y, z, angle, width, row) {
    solids.push(box(width + .07, width / 4 + .07, .09, ink, x, y, z, 0, angle));
    face(width, width / 4, x + Math.sin(angle) * .055, y, z + Math.cos(angle) * .055, angle, row % 2 * 512, Math.floor(row / 2) * 128, 512, 128);
  }
  function fence(x, z, length, angle, end) {
    const n = far ? 1 : Math.round(length / 3.05), span = length / n;
    const pieces = [], start = signs.length;
    for (let i = 0; i < n; i++) {
      const a = i * span - length / 2, centre = a + span / 2;
      pieces.push(box(span, .07, .06, zinc, centre, 2.2, 0));
      if (far) { pieces.push(box(span, 2.04, .08, 0x839191, centre, 1.15, 0)); continue; }
      const gate = end && Math.abs(centre) < span;
      pieces.push(box(.075, 2.1, .075, zinc, a, 1.2, 0), box(.29, .21, .53, 0x686966, a, .25, -.1),
        box(span, .065, .065, steel, centre, .32, 0), box(span, .04, .05, zinc, centre, 1.07, 0));
      face(span, 1.845, centre, 1.244, 0, 0, gate || i % 5 < 3 ? 0 : 512, 512, 512, 310);
      if (gate) pieces.push(box(Math.hypot(span, 1.82), .07, .05, zinc, centre, 1.24, -.04, 0, 0, Math.sign(centre) * .53));
      if (i % 5 === 0) pieces.push(cyl(.085, .085, .07, ink, 8, a, 2.26, 0), cyl(.061, .082, .14, yellow, 8, a, 2.365, 0));
    }
    const transform = { at: [x, 0, z], rot: [0, angle, 0] };
    solids.push(...put(pieces, transform));
    put(signs.slice(start), transform);
  }
  const [cx, cz, width, length] = PLAZA_BLOCKS[0];
  for (const d of [-1, 1]) {
    const z = cz + d * (length / 2 - .18), angle = d < 0 ? halfTurn : 0;
    fence(cx, z, width - .36, angle, true);
    board(cx, 2.99, z, angle, 5.8, d < 0 ? 0 : 1);
    board(cx, 1.39, z + d * .09, angle, 2.65, 7);
    for (const side of [-1, 1]) {
      const edge = cx + side * (width / 2 - .18), post = edge - side * .11;
      for (const x of [post, cx + side * 2.45]) solids.push(box(.12, 3.57, .12, steel, x, 1.93, z - d * .11));
      const x = post + side * 1.98;
      solids.push(box(4.23, .14, .16, steel, x, 3.7, z));
      board(x, 3.11, z - .05, halfTurn, 4, 4);
      board(x, 3.11, z + .05, 0, 4, side < 0 ? 5 : 6);
    }
    const x = cx + d * (width / 2 - .18);
    fence(x, cz, length - .36, d * halfTurn / 2, false);
    for (const at of [-214, -182, -148, -116]) board(x + d * .09, 1.53, at, d * halfTurn / 2, 3.8, d < 0 ? 2 : 3);
    board(x - d * 5.5, 1.53, street + .09, halfTurn, 4.1, d < 0 ? 2 : 3);
  }
}

function signSheet(g) {
  const navy = '#112939', white = '#fffdf5', amber = '#ffd13b';
  const rows = [
    ['Plaça dels Països Catalans  ·  Obres', 'Estació de Sants', 'both'],
    ['Plaça dels Països Catalans  ·  Obres', 'Numància   |   Tarragona', 'both'],
    ['Pas de vianants  ·  Costat muntanya', 'Estació de Sants', 'right'],
    ['Pas de vianants  ·  Costat mar', 'Estació de Sants', 'left'],
    ['Pas de vianants  ·  Trens i metro', 'Estació de Sants', 'up'],
    ['Pas de vianants  ·  Costat muntanya', 'Numància', 'up'],
    ['Pas de vianants  ·  Costat mar', 'Tarragona', 'up'],
    ['Només emergències', 'Pas prohibit', 'stop'],
  ];
  g.textAlign = 'center'; g.textBaseline = 'middle';
  function arrow(x, angle) {
    g.save(); g.translate(x, 85); g.rotate(angle);
    g.beginPath(); g.moveTo(-29, 0); g.lineTo(26, 0); g.moveTo(1, -25); g.lineTo(26, 0); g.lineTo(1, 25);
    g.strokeStyle = navy; g.lineWidth = 11; g.stroke(); g.restore();
  }
  rows.forEach(([header, text, to], i) => {
    g.save(); g.translate(i % 2 * 512, Math.floor(i / 2) * 128);
    g.fillStyle = to === 'stop' ? white : amber; g.fillRect(0, 0, 512, 128);
    g.fillStyle = to === 'stop' ? '#b12820' : navy; g.fillRect(0, 0, 512, 42);
    g.fillStyle = white; g.font = 'bold 26px Arial'; g.fillText(header, 256, 22, 486);
    if (to === 'stop') {
      g.fillStyle = '#bf291f'; g.beginPath(); g.arc(51, 85, 34, 0, 2 * halfTurn); g.fill();
      g.fillStyle = white; g.fillRect(25, 78, 52, 14);
    }
    if (to === 'left' || to === 'both') arrow(46, halfTurn);
    if (to === 'right' || to === 'both') arrow(466, 0);
    if (to === 'up') arrow(46, -halfTurn / 2);
    g.fillStyle = navy; g.font = 'bold 54px Arial';
    g.fillText(text, to === 'both' ? 256 : to === 'right' ? 216 : 296, 89, to === 'both' ? 333 : 405);
    g.restore();
  });
  g.fillStyle = '#557275'; g.fillRect(512, 512, 512, 310);
  for (let i = 512; i < 1024; i += 16) { g.fillStyle = '#ffffff16'; g.fillRect(i, 512, 6, 310); }
  g.fillStyle = '#8d9c9b';
  for (let x = 0; x < 512; x += 16) g.fillRect(x, 512, 2, 310);
  for (let y = 512; y < 822; y += 32) g.fillRect(0, y, 512, 2);
  g.fillStyle = '#deded4'; g.fillRect(0, 755, 1024, 67);
  for (let x = 0; x < 1024; x += 64) {
    g.fillStyle = '#c43827'; g.beginPath(); g.moveTo(x, 783); g.lineTo(x + 20, 759); g.lineTo(x + 51, 759); g.lineTo(x + 31, 783); g.fill();
  }
}

function waterproofing(k, far, solids) {
  const { box, cyl } = k;
  for (const [x, z] of [[-20, -138], [22, -124], [22, -206]]) {
    solids.push(box(12, .12, 22, 0x393e41, x, .19, z), box(11.6, .04, 21.6, 0x687e81, x, .26, z));
    for (const d of [-1, 1]) solids.push(box(.18, .23, 22, 0x918675, x + d * 5.9, .3, z), box(11.7, .23, .18, 0x918675, x, .3, z + d * 10.9));
    if (far) continue;
    for (let i = -4; i <= 4; i++) solids.push(box(.045, .03, 21.6, 0x475a5a, x + i * 1.25, .28, z));
    const a = x + Math.sign(x) * 7;
    solids.push(box(1.05, .23, 1.45, steel, a, .26, z), box(.8, .72, 1.25, yellow, a, .73, z), box(.91, .095, 1.35, ink, a, 1.14, z));
    for (let i = 0; i < 6; i++) solids.push(box(.815, .04, .72, ink, a, .52 + .08 * i, z));
    solids.push(k.tube([[a, .68, z + .55], [a, .22, z + 2], [a, .22, z + 4], [(a + x) / 2, .61, z + 5], [x, .36, z + 4]], .069, 0xd57334, 17, 6));
  }
  for (const [x, z] of [[-25, -116], [27, -149], [-25, -185], [30, -215], [12, -110], [-9, -221]]) {
    for (let i = -1; i <= 1; i++) {
      const at = z + 1.75 * i, h = i === 1 ? .75 : 1.12;
      solids.push(box(1.43, .18, 1.36, 0x997855, x, .22, at), box(1.37, h, 1.28, 0xb9afa4, x, .31 + h / 2, at));
      if (far) continue;
      for (let y = .42; y < h + .3; y += .12) solids.push(box(1.385, .014, 1.29, 0x837d77, x, y, at));
      for (const side of [-1, 1]) solids.push(box(1.4, h + .025, .04, 0x395357, x, .31 + h / 2, at + side * .37));
    }
    if (!far) for (let j = 0; j < 5; j++) {
      const a = x - Math.sign(x) * 1.47, b = z - .9 + j * .45;
      solids.push(cyl(.21, .21, 1.23, 0x353b3b, 10, a, .755, b), cyl(.073, .073, .04, 0x917456, 8, a, 1.38, b));
    }
  }
}

function canopies(k, far, posts, { metal, roof, glow }) {
  const { box, cyl } = k, copper = [0x995c43, 0xab7250, 0x885846, 0x91634c, 0x9a6b55];
  for (const [x, z, w] of posts) {
    const height = w > .3 ? 15 : 4.6;
    metal.push(cyl(w / 2, w / 2, height + 1, steel, far ? 5 : 10, x, (height - 1) / 2, z));
    if (!far) metal.push(cyl(w * .77, w * .77, .23, zinc, 10, x, height - .35, z));
  }
  for (let i = 0; i < (far ? 1 : 50); i++) roof.push(box(30, .14, far ? 30 : .52, copper[i % copper.length], 28.5, 15, far ? -202 : -216.7 + .6 * i));
  for (const d of [-1, 1]) {
    metal.push(box(.28, .5, 30, steel, 28.5 + d * 13.8, 14.76, -202), box(30, .5, .28, steel, 28.5, 14.76, -202 + d * 13.8));
    metal.push(box(.16, .3, 90, steel, 1.8 + d * 4.65, 4.5, -179.5));
  }
  const wave = z => 5.3 - .63 * Math.cos((z + 222) * halfTurn / 6);
  const n = far ? 45 : 180;
  function ribbon(x, width, y, depth, colour) {
    const rows = Array.from({ length: n + 1 }, (_, i) => {
      const z = -224.5 + i * 90 / n, top = wave(z) + y;
      return [[x + width / 2, top, z], [x - width / 2, top, z], [x - width / 2, top - depth, z], [x + width / 2, top - depth, z]];
    });
    roof.push(k.skin(rows, colour, { closeU: true, smooth: false }));
  }
  ribbon(1.8, 10, .055, .11, copper[0]);
  for (const z of [-224.5, -134.5]) roof.push(box(10, .18, .09, copper[2], 1.8, wave(z), z));
  if (far) return;
  for (const d of [-1, 1]) ribbon(1.8 + d * 4.94, .15, .12, .27, copper[3]);
  for (let z = -222; z <= -138; z += 12) {
    metal.push(box(10, .14, .16, steel, 1.8, 4.57, z));
    for (const d of [-1, 1]) {
      const x = 1.8 + d * 4.65;
      metal.push(k.rod([x, 3.94, z], [x - d * .95, 4.53, z], .044, steel));
      glow.push(box(1.75, .045, .12, 0xffe6bd, x - d * 2.3, 4.487, z));
    }
  }
  for (let x = 19; x < 42; x += 4.8) metal.push(box(.11, .26, 30, steel, x, 14.8, -202));
  const cat = 0x212329, y = wave(-136) + .1;
  metal.push(box(.09, .24, .47, cat, 5.8, y + .24, -136), box(.1, .2, .19, cat, 5.8, y + .4, -135.78));
  for (const z of [-136.17, -135.85]) metal.push(box(.06, .33, .055, cat, 5.8, y + .12, z));
  for (const z of [-135.84, -135.72]) metal.push(cyl(.001, .046, .1, cat, 4, 5.8, y + .54, z));
  metal.push(k.tube([[5.8, y + .27, -136.18], [5.8, y + .48, -136.47], [5.8, y + .75, -136.49], [5.8, y + .77, -136.38]], .029, cat, 10, 5));
}
