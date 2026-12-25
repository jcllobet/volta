// Draws the small pictures of the places one can start from (src/play/spawn-places.js) in the game itself -> public/data/spawn/<id>.webp, 480 x 300
//   node tools/play/robot.mjs tools/play/spawn-shots.mjs [id ...]
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { ROOT } from '../serve.mjs'; import { PLACES } from '../../src/play/spawn-places.js';
export default async ({ p, ev, wait, say, args, out }) => {
  const to = path.join(ROOT, 'public/data/spawn'); fs.mkdirSync(to, { recursive: true }); await ev(() => { LDN.play.saved.taught = true; LDN.play.lesson.end(true); LDN.walk.begin(true); LDN.walk.learnt(); document.getElementById('ui').style.opacity = 0; }); await wait(2500);
  for (const [id, , , lat, lon, yaw, pitch = 4, up = 0] of PLACES) {
    if (args.length && !args.includes(id)) continue; await ev(async ([lat, lon, yaw]) => { const { project } = await import('/src/city.js'), [x, z] = project(lat, lon); LDN.walk.mode() === 'still' && LDN.ride(); await LDN.walk.land(x, z, yaw * Math.PI / 180, null); await LDN.there(); }, [lat, lon, yaw]); await wait(2500);
    const at = await ev(([yaw, pitch, up]) => { const q = LDN.bike.pos, S = LDN.streets, [la, lo] = [41.387 - q.z / 111061, 2.17 + q.x / 83641]; LDN.shot(la, lo, 1.75 + up, yaw, pitch * Math.PI / 180, 62); LDN.bike.hero.show(false); return [la.toFixed(5), lo.toFixed(5), S.surface(q.x, q.z), S.where(q.x, q.z, 0, -1).street]; }, [yaw, pitch, up]); await wait(1400);
    const f = path.join(out, id + '.png'); await p.screenshot({ path: f }); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', f, '-vf', 'scale=480:300:flags=lanczos,unsharp=3:3:0.4', '-quality', '74', path.join(to, id + '.webp')]); say(id, at, fs.statSync(path.join(to, id + '.webp')).size);
  }
};
