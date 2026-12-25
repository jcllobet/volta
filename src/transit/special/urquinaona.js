// Urquinaona, the platforms and halls of the yellow line L4, as they stand in December 2026. The measures are in urquinaona/plan.js, the light in urquinaona/light.js.
import { Bag } from './urquinaona/mesh.js'; import { material, K } from './urquinaona/light.js'; import { signs } from './urquinaona/signs.js'; import * as plan from './urquinaona/plan.js';
import { platforms, lines, GLIM, tunnel, deep } from './urquinaona/platforms.js'; import { halls } from './urquinaona/halls.js'; import { screens } from './urquinaona/screens.js'; import { walk } from './urquinaona/walk.js'; import { settle } from './urquinaona/rails.js'; import { gates } from './urquinaona/gates.js'; import * as street from './urquinaona/street.js';

let ground; export const frame = (facts, below) => { ground = below; settle(); return { ...plan.FRAME }; };
const breath = () => new Promise(r => setTimeout(r));

export async function add(k, S) {
  await document.fonts?.ready; const { map, at } = signs(), own = S.own = { at, map, bands: null }; map.userData.own = true;
  S.gateSets = []; S.glass = []; const put = async (name, light, B) => { const m = B.mesh(material({ ink: map, ...light }), 'urquinaona ' + name); m.matrixAutoUpdate = false; S.group.add(m); if (light.zone) { if (!S.zones.has(light.zone)) S.zones.set(light.zone, []); S.zones.get(light.zone).push(m); } await breath(); return m; };
  const part = async (name, light, fn) => { const B = new Bag(); fn(B); return put(name, light, B); };
  const hall = { zone: 'p1', lines, sky: [.21, .197, .172], ground: [.205, .188, .158], hall: true };
  await part('platforms', hall, B => { platforms(B, at, S); screens(S, B, { c: 0x141416, gl: .5 }); });
  await part('tunnel to the sea', { zone: 'p1', lines: deep, sky: [.010, .010, .012], ground: [.012, .011, .010] }, tunnel);
  await part('lamps in the tunnels', { lines: [], sky: [0, 0, 0], ground: [0, 0, 0] }, B => { for (const [x, y, z] of GLIM) B.box([x - .03, y - .03, z - .3], [x + .03, y + .03, z + .3], { k: K.GLOW, c: 0xeef4ff, y: 120 }); });
  walk(k, S);
  await halls(part, at, S, put);
  await part('glass', { lines: [], sky: [.42, .43, .42], ground: [.3, .3, .29], glass: true }, G => S.glass.forEach(f => f(G)));
  S.floors.in(null); gates(k, S); street.add(S, ground, S.wells);
  S.dispose = (old => () => { old(); map.dispose(); })(S.dispose);
}
