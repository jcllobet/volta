// The pictures of the game's first screen from the film's stills: node tools/keyart.mjs <folder> key_bike@1.5=bike key_pigeon@1=pigeon ...
// First draw them: node tools/film.mjs still key_bike@1.5 --final --subs 32 --fps 240. Writes name.png (3840x2160), name.webp (1920x1080, under 230 kB), name-s.webp (960x540, under 60 kB), name.txt (32x18 webp in base64, to stand there until the picture is loaded).
import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp'; import { ROOT } from './serve.mjs';
const [out, ...L] = process.argv.slice(2); if (!out || !L.length) { console.log('node tools/keyart.mjs <folder> <still>=<name> ...'); process.exit(1); } fs.mkdirSync(out, { recursive: true });
/** The best webp of this size that stays under so many bytes. */
async function fit(src, w, h, most) { const small = await sharp(src).resize(w, h, { kernel: 'lanczos3' }).png().toBuffer(); let best = null; for (let lo = 30, hi = 96; lo <= hi;) { const q = (lo + hi) >> 1, b = await sharp(small).webp({ quality: q, effort: 6, smartSubsample: true }).toBuffer(); if (b.length < most) { best = [b, q]; lo = q + 1; } else hi = q - 1; } if (!best) throw new Error(`${src}: no quality fits ${most} bytes`); return best; }
for (const a of L) {
  const [still, name = still.split('@')[0]] = a.split('='), src = path.join(ROOT, 'work/film/stills', still.replace('@', '-') + '.png'), m = await sharp(src).metadata(), f = path.join(out, name); fs.copyFileSync(src, f + '.png');
  const [b, q] = await fit(src, 1920, 1080, 230e3), [s, p] = await fit(src, 960, 540, 60e3), t = await sharp(src).resize(32, 18).webp({ quality: 60 }).toBuffer(); fs.writeFileSync(f + '.webp', b); fs.writeFileSync(f + '-s.webp', s); fs.writeFileSync(f + '.txt', t.toString('base64')); console.log(`${name}: png ${m.width}x${m.height}, webp ${b.length} B (quality ${q}), small ${s.length} B (${p}), ${t.length} B`);
}
