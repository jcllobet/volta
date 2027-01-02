import { hang, text } from '../transit/kit/signs.js';

const bread = 'Pa i brioixeria', coffee = 'Cafè', rolls = 'Entrepans', salad = 'Amanides', hot = 'Plats calents';
const colours = { [bread]: '#965422', [coffee]: '#563427', [rolls]: '#8e3924', [salad]: '#376047', [hot]: '#81332a' };
const menus = {
  Cafeteria: [bread, coffee, rolls, coffee],
  Fleca: [bread, rolls, bread, coffee],
  Restauració: [rolls, salad, hot, coffee, bread],
};

function paint(g, w, h, name) {
  const rect = (c, x, y, a, b) => { g.fillStyle = c; g.fillRect(x, y, a, b); };
  const oval = (c, x, y, a, b, angle = 0) => {
    g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, angle, 0, 2 * Math.PI); g.fill();
  };
  g.clearRect(0, 0, w, h);
  rect(colours[name], 0, 0, w, 75);
  rect('#edb36c', 0, 70, w, 5);
  text(g, name, w / 2, 36, 44, { w: 600, a: 'center', c: '#fff3dd', max: w - 24 });
  for (let row = 0; row < 2; row++) {
    const n = name === coffee ? 9 : name === hot ? 4 : row ? 6 : 5;
    for (let i = 0; i < n; i++) {
      const x = (i + .5) * w / n, y = 160 + row * 88, k = (3 * i + 2 * row) % 5;
      const radius = w / n * .45;
      oval('#452818', x, y - 4, radius, 4);
      if (name === coffee) {
        const top = y - 55 - k * 4;
        rect(['#894323', '#ceac78', '#4b3026'][k % 3], x - 16, top, 32, y - top - 4);
        rect('#34231e', x - 16, top, 32, 4);
        rect('#f1dcad', x - 13, top + 15, 26, 24);
        oval('#5c3428', x, top + 27, 5, 8, .5);
        rect('#ffffff33', x - 16, top + 3, 5, y - top - 9);
      } else if (name === bread || name === rolls) {
        const layer = name === rolls ? 10 : 0, r = radius - k;
        for (let j = 0; j < (layer ? 1 : 2); j++) {
          const b = y - 14 - 18 * j;
          oval('#b95e23', x, b, r, 10);
          if (layer) {
            for (let a = -2; a <= 2; a++) oval((a + k) % 2 ? '#749537' : '#a0b845', x + a * r * .38, b - 8, 10, 5, a * .1);
            rect(k % 2 ? '#e27053' : '#ffe4a0', x - r * .81, b - 16, r * 1.62, 7);
          }
          oval(k % 2 ? '#ec9d43' : '#d48330', x, b - 5 - layer, r, 12);
          for (let a = -1; a <= 1; a++) oval('#ffd690', x + a * r * .52, b - 10 - layer, 3, 6, .69);
        }
      } else {
        const greens = name === salad;
        oval('#c6bfb1', x, y - 16, radius, 14);
        oval('#f5edde', x, y - 23, radius, 9);
        for (let j = 0; j < 20; j++) {
          const dx = Math.sin(j * 7 + k) * (radius - 9), dy = 26 + Math.cos(j * 3 + i) * 7;
          oval(greens ? ['#6b893a', '#a8bd45', '#4d7639'][j % 3] : ['#d4782f', '#b35532', '#e9a23c'][j % 3], x + dx, y - dy, 9, 6, j);
          if (!(j % 4)) oval(greens ? '#ef502b' : '#ffd384', x + dx, y - dy - 4, 4, 4);
        }
        oval('#f7f1df', x, y - 16, radius - 1, 6);
      }
    }
  }
}

/** Reserve one row of the hall sheet before the other signs. Each picture has a header and two transparent shelves. */
export function foodDisplays({ S, signs, panes, finish, ink, lamp, trim }) {
  const panels = {};
  for (const name of Object.keys(colours)) {
    const [u, bottom, right, top] = S.sheet.put('food:' + name, 404, 256, (g, w, h) => paint(g, w, h, name));
    const slice = (a, b) => [u, top + (bottom - top) * b / 255, right, top + (bottom - top) * a / 255];
    panels[name] = [slice(1, 73), slice(82, 162), slice(170, 250)];
  }
  const tile = finish('#ded0b8', 'panel', { size: [23, 12], joint: '#806e55', gloss: .45 });
  const wood = finish('#8e5637', 'ribs', { size: [5, 5] });
  function face(s, x, z, angle, half, menu, start) {
    const wide = half - .82, n = Math.round(2 * wide / 2.85), pitch = 2 * wide / n;
    const along = Math.abs(angle) === Math.PI / 2;
    panes.push([x + Math.sin(angle) * .06, z - Math.cos(angle) * .06, 2 * wide, 1.03, 1.71, along]);
    s.at(x, 0, z, angle, () => signs.at(x, 0, z, angle, () => {
      s.wall([-wide, -.81], [wide, -.81], 1.03, 2.59, tile);
      s.box(-wide, 1.69, -.54, wide, 1.74, -.032, ink, 'xXz');
      s.box(-wide, 1.675, -.21, wide, 1.69, -.11, lamp, 'xXzY');
      s.box(-wide, 1.32, -.81, wide, 1.37, -.09, trim, 'xXz');
      for (let i = 0; i <= n; i++) {
        const a = i * pitch - wide, b = a + pitch;
        s.box(a - .035, 1.03, -.815, a + .035, 2.59, -.035, wood, 'yYz');
        if (i === n) break;
        const [title, upper, lower] = panels[menu[(i + start) % menu.length]];
        s.box(a + .07, 1.98, -.8, b - .07, 2.54, -.58, ink, 'z');
        hang(signs, title, a + pitch / 2, 2.01, -.57, pitch - .21, .5, 0, .66);
        hang(signs, upper, a + pitch / 2, 1.369, -.28, pitch - .14, .3, 0, .56);
        hang(signs, lower, a + pitch / 2, 1.029, -.2, pitch - .14, .3, 0, .53);
      }
    }));
  }
  return (s, [x, z, width, length, label]) => {
    const menu = menus[label];
    if (!menu) return false;
    const w = width / 2, l = length / 2, side = Math.sign(x);
    for (const d of [-1, 1]) {
      face(s, x, z + d * l, d < 0 ? Math.PI : 0, w, menu, d < 0 ? 1 : 0);
      for (const e of [-1, 1]) {
        const a = x + d * (w - .41), b = z + e * (l - .41);
        s.box(a - .41, 1.03, b - .41, a + .41, 2.59, b + .41, wood, 'yY');
      }
    }
    face(s, x - side * w, z, side * Math.PI / 2, l, menu, z > 30 ? 2 : 0);
    const back = x + side * (w - .4);
    s.box(back - .4, 1.03, z - l + .82, back + .4, 2.59, z + l - .82, tile, 'yYzZ');
    return true;
  };
}
