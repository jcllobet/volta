import { station } from '../transit/kit/index.js';
import { Shape } from '../transit/kit/shape.js';
import { hang, Sheet, text } from '../transit/kit/signs.js';
import { world, YAW } from './plan.js';

export function room(id, offset, y, light) {
  const [x, z] = world(offset, 0), S = station(id, { x, y, z, yaw: YAW });
  S.group.updateMatrixWorld(true);
  const size = id === 'sants-hall' ? 2048 : 1024;
  const signs = new Shape(), sheet = S.sheet = new Sheet(size, size);
  const finish = (color, kind = 'plain', options) => S.finishes.add({ color, kind, ...options });
  const ink = finish('#172535'), trim = finish('#99a4ae', 'metal', { gloss: .8 });
  const lamp = finish('#fff7e6', 'glow', { glow: 3 }), stone = finish('#d0cfc3', 'terrazzo', { size: [80, 80], joint: '#938e84', gloss: .64 });
  const compact = [];
  function sign(title, x, y, z, width, height, angle = 0, colour = '#112437', subtitle = '') {
    const h = height < .48 && !subtitle ? 56 : 82, w = Math.min(1016, Math.ceil(h * width / height));
    function draw() {
      const rect = sheet.put([title, colour, subtitle, w, h].join(':'), w, h, (g, n) => {
        g.fillStyle = colour; g.fillRect(0, 0, n, h);
        text(g, title, n / 2, subtitle ? 28 : h * .53, subtitle ? 47 : h * .7, { w: 700, a: 'center', max: n - 24 });
        if (subtitle) text(g, subtitle, n / 2, 67, 25, { a: 'center', w: 600, c: '#ffde78', max: n - 18 });
      });
      hang(signs, rect, x, y, z, width, height, angle, .68);
    }
    if (h === 56 && id === 'sants-hall') compact.push(draw);
    else draw();
  }
  function finishRoom(deck) {
    for (const draw of compact) draw();
    const panels = signs.mesh(S.finishes, { ...light, map: sheet.map, glow: 1.65 });
    S.group.add(panels);
    if (deck) for (const mouth of S.mouths) S.zones.get(mouth.zone).push(deck, panels);
    S.group.updateMatrixWorld(true);
    return S;
  }
  return { S, finish, ink, trim, lamp, stone, sign, signs, panes: [], finishRoom };
}
