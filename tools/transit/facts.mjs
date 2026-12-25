// Brings the surveyors' facts into the game: node tools/transit/facts.mjs [folder]. One small file for each station; where it was read stays in the survey's own files.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), from = process.argv[2] || '/Users/jans-agent/Code/bicing-bcn/work/transit/facts', to = path.join(root, 'public/data/transit/stations'); fs.mkdirSync(to, { recursive: true }); let n = 0, size = 0;
for (const f of fs.readdirSync(from)) { if (!f.endsWith('.json') || f[0] === '_') continue; let q; try { q = JSON.parse(fs.readFileSync(path.join(from, f))); } catch (e) { console.log('not readable', f, e.message); continue; } for (const k of ['sources', 'sure', 'sure_note', 'gtfs']) delete q[k]; const s = JSON.stringify(q); fs.writeFileSync(path.join(to, f), s); n++; size += s.length; }
console.log(n, 'stations', (size / 1024).toFixed(0), 'kB');
