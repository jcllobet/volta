// Urquinaona, the platforms and halls of the yellow line L4, as they stand in December 2026. The measures are in urquinaona/plan.js, the light in urquinaona/light.js.
import { Bag } from '../kit/tubelight/mesh.js'; import { material, shades, K } from '../kit/tubelight/light.js'; import { signs } from './urquinaona/signs.js'; import * as plan from './urquinaona/plan.js'; import { U } from '../../data.js';
import { platforms, lines, GLIM, tunnel, deep } from './urquinaona/platforms.js'; import { halls } from './urquinaona/halls.js'; import { screens } from './urquinaona/screens.js'; import { walk } from './urquinaona/walk.js'; import { settle } from './urquinaona/rails.js'; import { gates } from './urquinaona/gates.js';

export const frame = () => { settle(); return { ...plan.FRAME }; };
const breath = () => new Promise(r => setTimeout(r));

/** L1 lies behind Carrer de Trafalgar with halls and doors of its own: the kit builds it. */
export const beside = facts => ({ skip: ['E.42401', 'E.42411'], facts: { ...facts, parts: facts.parts.filter(p => p.line === 'L1'), halls: facts.halls.filter(h => /^l1/.test(h.id)), entrances: facts.entrances.filter(e => /^E\.127/.test(e.id)), links: [], own: [] }, join: { hall: 'l1-trafalgar', zone: 'hall', at: [57.95, 10.55, -77.92], n: [1, 0], via: 'E.42401', until: [25.6, -77.1], then: [[28, 9.7, -78], [42, 9.7, -78], [47, 10.55, -77.92]], through: ['corridor', 'descent', 'hall'] } });
export async function add(k, S) {
  await document.fonts?.ready; const { map, at } = signs(), own = S.own = { at, map, bands: null }; map.userData.own = true;
  S.gateSets = []; S.glass = []; const put = async (name, light, B) => { const m = B.mesh(material({ ink: map, ...light }), 'urquinaona ' + name); if (light.day) S.daylit.push({ m, light }); const all = [m]; if (B.dark) all.push(B.dark.mesh(shades(), 'shade of ' + name)); for (const q of all) { q.matrixAutoUpdate = false; S.group.add(q); if (light.zone) { if (!S.zones.has(light.zone)) S.zones.set(light.zone, []); S.zones.get(light.zone).push(q); } } await breath(); return m; };
  S.daylit = []; let was = -1; S.ticks.push(() => { const n = Math.min(1, Math.max(0, U.uNight.value)); if (Math.abs(n - was) < .002) return; was = n; for (const { m, light } of S.daylit) { const q = m.material.uniforms, d = 1 - n; light.lines.forEach((l, i) => { if (l.sun) q.uC.value[i].set(...l.color.map((c, k) => (c * d + [1, .72, .42][k] * n * .10) * l.power), 0); }); q.uSky.value.set(...light.sky.map((c, k) => c * (d + n * [.42, .34, .28][k]))); } });
  const part = async (name, light, fn) => { const B = new Bag(); fn(B); return put(name, light, B); };
  const hall = { zone: 'p1', lines, sky: [.105, .092, .072], ground: [.098, .080, .058], hall: true, form: [plan.EDGE, plan.LIP, plan.WALL - .05, 3.95], dim: [-43, -27] };
  await part('platforms', hall, B => { platforms(B, at, S); screens(S, B, { c: 0x141416, gl: .5 }); });
  await part('tunnel to the sea', { zone: 'p1', lines: deep, sky: [.105, .092, .085], ground: [.022, .020, .020] }, tunnel);
  await part('lamps in the tunnels', { lines: [], sky: [0, 0, 0], ground: [0, 0, 0] }, B => { for (const [x, y, z] of GLIM) B.box([x - .03, y - .03, z - .3], [x + .03, y + .03, z + .3], { k: K.GLOW, c: 0xeef4ff, y: 120 }); });
  walk(k, S);
  await halls(part, at, S, put);
  await part('glass', { lines: [], sky: [.42, .43, .42], ground: [.3, .3, .29], glass: true }, G => S.glass.forEach(f => f(G)));
  S.floors.in(null); gates(k, S);
  S.dispose = (old => () => { old(); map.dispose(); })(S.dispose);
}
