// Photographs a station from the places where photographs of the real one were taken: node tools/clones.mjs <id> [names] [--out folder] [--photos folder] [--time]
// Cameras: tools/clones/<id>.json. With --photos it lays the real picture beside ours (for looking only, kept out of the project).
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { serve } from './serve.mjs'; import { open } from './chrome.mjs';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A.splice(i, 2)[1]; }, time = A.includes('--time'), outs = opt('out', ''), refs = opt('photos', '/Users/jans-agent/Code/bicing-bcn/work/transit/ref'), ids = [], names = [];
for (const a of A.filter(a => !a.startsWith('--'))) fs.existsSync(new URL(`./clones/${a}.json`, import.meta.url)) ? ids.push(a) : names.push(a);
const s = await serve(), B = await open(`http://127.0.0.1:${s.port}/tools/clones.html`, { w: 1200, h: 800 }), p = B.page ?? B.p;
try {
  await p.waitForFunction('window.READY', null, { timeout: 90000 });
  for (const id of ids) { const C = JSON.parse(fs.readFileSync(new URL(`./clones/${id}.json`, import.meta.url))), out = outs || `/Users/jans-agent/Code/bicing-bcn/work/transit/shots/clones/${id}`; fs.mkdirSync(out, { recursive: true });
    console.log(id, JSON.stringify(await p.evaluate(id => window.LOOKAT.load(id), id)));
    for (const n of names.length ? names : Object.keys(C)) { const c = C[n]; if (!c) { console.log('no camera', n); continue; } const w = 1200, h = c.h || 800, r = await p.evaluate(([c, w, h]) => window.LOOKAT.shot(c, w, h), [c, w, h]); if (time) r.ms = +(await p.evaluate(() => window.LOOKAT.time())).toFixed(2); console.log(n, JSON.stringify(r)); const f = path.join('work/clones', `${id}-${n}.png`); fs.mkdirSync('work/clones', { recursive: true }); fs.writeFileSync(f, Buffer.from((await p.evaluate(() => document.getElementById('view').toDataURL('image/png'))).split(',')[1], 'base64'));
      const photo = c.photo && path.join(refs, id, c.photo + '.jpg'); if (photo) execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', photo, '-i', f, '-filter_complex', `[0:v]scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h}[a];[1:v]scale=${w}:${h}[b];[a][b]hstack`, '-q:v', '3', path.join(out, `pair-${n}.jpg`)]); else execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', f, '-q:v', '3', path.join(out, `${n}.jpg`)]); } }
} finally { if (B.errors?.length) console.log('ERRORS', B.errors.slice(0, 6).join('\n')); await B.close(); s.close(); } process.exit(0);
