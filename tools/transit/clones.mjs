// Stations beside photographs of them: node tools/transit/clones.mjs <station>[:view,view] ... Cameras: tools/transit/clones.json; photographs are for looking only and stay out of the project.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { serve } from '../serve.mjs'; import { open } from '../chrome.mjs';
const MAIN = '/Users/jans-agent/Code/bicing-bcn/work/transit', C = JSON.parse(fs.readFileSync(new URL('./clones.json', import.meta.url))), w = 1000, h = 667;
const s = await serve(), B = await open(`http://127.0.0.1:${s.port}/tools/transit/clones.html`, { w, h }), p = B.p;
try {
  await p.waitForFunction('window.READY', null, { timeout: 60000 });
  for (const a of process.argv.slice(2)) { const [id, v] = a.split(':'), out = path.join(process.env.OUT || MAIN + '/shots/clones', id); fs.mkdirSync(out, { recursive: true }); console.log(id, JSON.stringify(await p.evaluate(id => window.CLONE.load(id), id)));
    for (const n of v ? v.split(',') : Object.keys(C[id] || {})) { const c = C[id]?.[n]; if (!c) { console.log('no camera', n); continue; } const r = await p.evaluate(([c, w, h]) => window.CLONE.shot(c, w, h), [c, w, h]), f = path.join(out, `game-${n}.png`); fs.writeFileSync(f, Buffer.from((await p.evaluate(() => document.getElementById('view').toDataURL('image/png'))).split(',')[1], 'base64')); console.log(' ', n, JSON.stringify(r));
      if (c.photo) { execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(MAIN, 'ref', c.dir || id, c.photo), '-i', f, '-filter_complex', `[0:v]scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h},setsar=1[a];[1:v]setsar=1[b];[a][b]hstack`, '-q:v', '3', path.join(out, `pair-${n}.jpg`)]); fs.unlinkSync(f); } } }
} finally { if (B.errors?.length) console.log('ERRORS', [...new Set(B.errors)].slice(0, 6).join('\n')); await Promise.race([B.close(), new Promise(r => setTimeout(r, 3000))]); s.close(); process.exit(0); }
