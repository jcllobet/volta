import { arrow, chip, hang, signs, text } from '../kit/signs.js';

/** Pack the six tall posters together before allocating rows for the narrow direction signs. */
export function posters(K, S) {
  for (let i = 0; i < 6; i++) signs.art(S.sheet, i);
}

function board(S, id, title, detail, angle = Math.PI / 2) {
  const line = S.parts.find(p => p.V.line.id === id).V.line;
  return S.sheet.put(`transfer:${id}:${title}:${detail}:${angle}`, 508, 74, (g, w, h) => {
    g.fillStyle = '#0d0f10'; g.fillRect(0, 0, w, h);
    arrow(g, 32, h / 2, 20, angle);
    chip(g, 66, 14, 46, line);
    text(g, title, 145, 24, 33, { w: 600, max: w - 158 });
    text(g, detail, 145, 56, 23, { c: '#cde4e5', max: w - 158 });
  });
}

export function stairSign(S, P, strip) {
  if (!P.ends) return board(S, 'L3', 'Andanes', 'Enllaç L5 · Ascensor');
  const to = P.ends[strip.wall * P.xA > 0 ? 0 : 1];
  return signs.way(S.sheet, P.V.line, to, S.facts.name);
}

const distance = metres => `${Math.round(metres / 5) * 5} m`;

export function passageSign(S, to, metres) {
  switch (to) {
    case 'distribuidor': return board(S, 'L3', 'Zona Universitària · Trinitat Nova', `Distribuïdor a ${distance(metres)} · Ascensors`);
    case 'enllac': return board(S, 'L5', 'Cornellà Centre · Vall d’Hebron', `Enllaç a ${distance(metres)} · Ascensors`);
    case 'ascensor': return board(S, 'L5', 'Sortida · Estació de tren', 'Escales · Ascensor');
    case 'pasCornella': return board(S, 'L5', 'Vall d’Hebron', 'Escales · Pas inferior');
  }
}

export function underpassSign(S, to, metres) {
  switch (to) {
    case 'enllac': return board(S, 'L5', 'Cornellà Centre · Enllaç L3', 'Escales · Sortida');
    case 'sotaEnllac': return board(S, 'L5', 'Cornellà Centre · Enllaç L3', `Ascensor a ${distance(metres + 2)}`);
    case 'pasCornella': return board(S, 'L5', 'Cornellà Centre · Enllaç L3', `Cruïlla a ${distance(metres)} · Escales o ascensor`);
    case 'pasVall': return board(S, 'L5', 'Vall d’Hebron', `Ascensor a ${distance(metres + 3)} · Escales`);
  }
}

export function liftLabel(S, label) {
  return S.sheet.put('lift-' + label, 480, 68, (g, w, h) => {
    g.fillStyle = '#0a564d'; g.fillRect(0, 0, w, h);
    text(g, label, w / 2, h / 2, 43, { w: 700, a: 'center', max: w - 24 });
  });
}

/** Draw the lift header and the directions seen before turning, in the landing’s frame. */
export function landingSigns(S, landing, draw) {
  const { light, way, y } = landing;
  S.room({ ...light, map: S.sheet.map }, k => k.along(way, () => {
    const lift = (label, x, z, face) => hang(k, liftLabel(S, label), x, y + 2.07, z, 2.35, .33, face, .6);
    const turn = (title, detail, arrow, x, z, face, height = 1.93, width = 2.24) => {
      hang(k, board(S, 'L5', title, detail, arrow), x, y + height, z, width, width * .14, face, .55);
    };
    draw(turn, lift);
  }));
}

export const crossings = length => [12, length * .35, length * .6, length - 12];

export function passageBoards(S) {
  const { way, y, zone } = [...S.doorways.keys()].find(w => w.A.node === 'distribuidor' && w.B.node === 'enllac');
  const len = way.s1, box = [-2.1, y(len), -len, 2.1, y(0) + 2.7, 0];
  S.room({ box, zone, map: S.sheet.map }, k => k.along(way, () => {
    for (const s of crossings(len)) {
      const l3 = board(S, 'L3', 'Zona Universitària · Trinitat Nova', `${distance(s)} · Ascensors · Sortida Països Catalans`, -Math.PI / 2);
      const l5 = board(S, 'L5', 'Cornellà Centre · Vall d’Hebron', `${distance(len - s)} · Ascensors · Estació de tren`, -Math.PI / 2);
      hang(k, l3, 0, y(s) + 2.06, -s - .043, 2, .28, Math.PI, .55);
      hang(k, l5, 0, y(s) + 2.06, -s + .043, 2, .28, 0, .55);
    }
  }));
}
