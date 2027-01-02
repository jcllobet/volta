import { text as time } from '../transit/clock.js';
import { Sheet, hang, text } from '../transit/kit/signs.js';
import { SERVICES } from './plan.js';

export function boards(s, r, light) {
  const { S, ink, trim, lamp } = r;
  const screen = new Sheet(1024, 256), { g, map } = screen;
  const strip = (colour, x, y, w, h) => { g.fillStyle = colour; g.fillRect(x, y, w, h); };
  const label = (title, x, y, px, max, c = '#fafcfa') => text(g, title, x, y, px, { max, c, w: 600 });
  strip('#08121e', 0, 0, 1024, 256);
  strip('#004d62', 0, 0, 1024, 57);
  label('Sortides i arribades', 20, 29, 37, 405);
  label('Barcelona Sants', 457, 31, 25, 298, '#c3e8ec');
  for (const [x, title] of [[22, 'Tren'], [195, 'Destinació'], [674, 'Via'], [791, 'Estat']]) label(title, x, 81, 24, 197, '#b2c4cd');
  for (const [i, service] of SERVICES.entries()) {
    const y = 134 + i * 74;
    strip(i ? '#102235' : '#172d44', 0, y - 33, 1024, 70);
    strip(service.colour, 17, y - 23, 149, 49);
    label(service.name, 28, y + 3, 32, 127);
    label(service.destination, 194, y + 3, 38, 447);
    label(String(service.via), 672, y + 3, 48, 77, '#ffd762');
    label('Estacionat', 788, y - 7, 32, 215, '#ffd762');
    label('Sense sortida', 789, y + 21, 21, 218);
  }
  let shown;
  S.clock = () => {
    const now = time();
    if (now === shown) return;
    shown = now;
    strip('#0d1b27', 843, 0, 181, 57);
    label(now, 870, 30, 43, 136, '#ffd762');
    map.needsUpdate = true;
  };
  S.clock();
  const boards = S.room({ ...light, map, glow: 1.65 }, shape => {
    for (const [x, z, base] of [[-2, -42, 2.97], [3.5, 32, 3.3]]) {
      const top = base + 2.07;
      s.box(x - 3.92, base, z - .16, x + 3.92, top, z + .16, ink);
      s.box(x - 3.92, top, z - .16, x + 3.92, top + .04, z + .16, lamp);
      for (const d of [-1, 1]) {
        s.box(x + d * 3 - .06, top + .04, z - .08, x + d * 3 + .06, 6, z + .08, trim);
        hang(shape, [0, 1, 1, 0], x, base + .08, z + d * .17, 7.6, 1.9, d > 0 ? 0 : Math.PI, .68);
      }
    }
  });
  boards.material.addEventListener('dispose', () => map.dispose());
}
