// Urquinaona, the platforms and halls of the yellow line L4, as they stand in December 2026. The measures are in urquinaona/plan.js, the light in urquinaona/light.js.
import { Bag } from './urquinaona/mesh.js'; import { material, K } from './urquinaona/light.js'; import { signs } from './urquinaona/signs.js'; import * as plan from './urquinaona/plan.js';
import { platforms, lines, GLIM } from './urquinaona/platforms.js'; import { stairs } from './urquinaona/stairs.js'; import { walk } from './urquinaona/walk.js';

export const frame = () => ({ ...plan.FRAME });
const breath = () => new Promise(r => setTimeout(r));

export async function add(k, S) {
  await document.fonts?.ready; const { map, at } = signs(), own = S.own = { at, map, bands: null }; map.userData.own = true;
  const part = async (name, light, fn) => { const B = new Bag(); fn(B); const m = B.mesh(material({ ink: map, ...light }), 'urquinaona ' + name); S.group.add(m); await breath(); return m; };
  const hall = { lines, sky: [.19, .18, .165], ground: [.115, .108, .098], hall: true };
  await part('platforms', hall, B => platforms(B, at, S));
  await part('lamps in the tunnels', { lines: [], sky: [0, 0, 0], ground: [0, 0, 0] }, B => { for (const [x, y, z] of GLIM) B.box([x - .03, y - .03, z - .3], [x + .03, y + .03, z + .3], { k: K.GLOW, c: 0xeef4ff, y: 120 }); });
  await stairs(part, at, S);
  walk(k, S);
  S.dispose = (old => () => { old(); map.dispose(); })(S.dispose);
}
