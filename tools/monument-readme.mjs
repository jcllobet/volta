// Writes the kit's README from its samples, and copies the kit: node tools/monument-readme.mjs [target folder]
import fs from 'node:fs'; import path from 'node:path'; import { ROOT } from './serve.mjs'; const T = process.argv[2] || '/Users/jans-agent/Code/bicing-bcn/work/monuments/kit', src = fs.readFileSync(path.join(ROOT, 'tools/monument-samples.js'), 'utf8'), D = path.join(ROOT, 'work/monuments-kit/pictures');
const FILES = ['src/monument.js', ...['mesh', 'stone', 'parts', 'works', 'figure'].map(f => `src/monument/${f}.js`), 'tools/monument.mjs', 'tools/monument-shade.js', 'tools/monument-mesh.mjs', 'tools/monument-paint.mjs', 'tools/monument-figures.mjs', 'tools/monument-figures.js', 'tools/monument-samples.js', 'tools/monument-sheet.mjs', 'tools/monument-readme.mjs', 'tools/scan.py', 'public/data/ms-stone.webp', 'public/data/ms-rough.webp', 'public/data/ms-shard.webp', 'public/data/m/mason_figures.bin'];
for (const f of FILES) { fs.mkdirSync(path.dirname(path.join(T, f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), path.join(T, f)); } fs.mkdirSync(path.join(T, 'pictures'), { recursive: true }); for (const f of fs.readdirSync(D)) if (/\.jpg$/.test(f) && f !== 'part.jpg') fs.copyFileSync(path.join(D, f), path.join(T, 'pictures', f));
const names = [...src.matchAll(/^ {2}(\w+): \["((?:[^"\\]|\\.)*)", m =>/gm)].map(q => [q[1], q[2]]), kinds = [...fs.readFileSync(path.join(ROOT, 'src/monument/stone.js'), 'utf8').matchAll(/^ {2}(\w+): \{ a: /gm)].map(q => q[1]), pic = n => `<img src="pictures/${n}.jpg" width="260">`, night = n => fs.existsSync(path.join(D, n + '-night.jpg')) ? ` <img src="pictures/${n}-night.jpg" width="260">` : '';
const doc = f => fs.readFileSync(path.join(ROOT, `src/monument/${f}.js`), 'utf8').split('\n').flatMap((l, i, L) => { const m = l.match(/^export (?:function|const|class|async function) (\w+)/); if (!m) return []; const c = []; for (let j = i - 1; j >= 0 && /^\s*(\/\*\*|\*| \*| {1,2}\S.*\*\/$)/.test(L[j]) || (j >= 0 && c.length && !c[0].startsWith('/**')); j--) c.unshift(L[j].trim()); const t = c.join(' ').replace(/\/\*\*|\*\//g, '').replace(/\s+/g, ' ').trim(); return t ? [`- **M.${m[1]}** ${t}`] : []; }).join('\n');
fs.writeFileSync(path.join(T, 'README.md'), `# The masons' kit

Everything a monument is built from. Pictures: \`pictures/sheet.jpg\` shows all at once. Made ${new Date().toISOString().slice(0, 10)}; names will not change, things may get better: copy again (last lines) when told.

## Start (in your own worktree)
\`\`\`sh
cp -R /Users/jans-agent/Code/bicing-bcn/work/monuments/kit/{src,tools,public} .     # adds files, replaces only the kit's own
[ -e node_modules ] || ln -s /Users/jans-agent/Code/bicing-bcn/node_modules node_modules
export BROWSER_SLOTS=/Users/jans-agent/Code/bicing-bcn/work/slots
uv run --no-project --with "laspy[lazrs]" --with numpy --with pillow python -I tools/scan.py <id> --nomodel --turn 136    # 1 measure: the scan from four sides (--at LAT,LON when there is no model yet)
node tools/monument.mjs <id> --quick                                                                                  # 2 build and look, about 20 s
uv run ... tools/scan.py <id>                                                                                         # 3 compare: overlay, skyline in metres
node tools/monument.mjs <id>                                                                                          # 4 at the end, always: shade for all versions + the whole sheet
\`\`\`
Commit \`public/data/m/<id>.shade\` with your model, and run step 4 again after every change of shape: without a fitting shade file corners look flat.

## A model
\`\`\`js
import * as M from '../monument.js';
export const meta = { id: 'my_id', name: '...', about: '...', kind: 'landmark', at: [lat, lon], covers: [...], solid: [...] };   // as before
export async function build(k, detail) {                      // 0 near (150,000 triangles), 1 far (4,000), 2 middle (25,000)
  await M.figures();                                          // only if you use figure(). After this line and before m.done(): no await
  const m = M.mason(meta.id, detail), flood = { color: 0xffd9a0, power: 1, lamps: [[0, .3, 9, 12]] };                 // lamps: x, y, z, reach
  const rock = M.stone('montjuic', { flood }), glass = M.stone('stained');
  m.add(rock, M.put(M.wall({ w: 12, h: 9, d: 8, back: true, openings: [{ kind: 'pointed', w: 2, h: 6, y: 1, reveal: .6, splay: .2 }] }), { at: [0, 0, 4] }));   // back: true, or it is open behind
  m.add(rock, M.moulding('cornice', M.plan(12, 8), { closed: true, y: 9, out: .5, h: .6 }));
  if (m.near) m.add(rock, ...);                               // m.near, m.mid, m.far
  return m.done({ at: [ox, 0, oz], rot: angle });             // build square to the axes, then turn and place the whole
}
\`\`\`
- Metres, y up, base centre at 0,0,0, front to +z. What hangs on a wall has its back at z = 0 (put it at the wall's face). A wall's front is z = 0 and its body goes back to -d.
- All helpers work coarser by themselves in the middle and far versions; leave small things out there yourself. \`m.count()\` tells the triangles so far.
- At most 6 materials: one \`M.stone(kind, options)\` each. Shades of one stone are done with \`M.tint(shape, 0xe8dcc8)\` (white = the stone's own colour), not with another material.
- Blocks are drawn where \`blocks: 1\` (walls, slabs, prisms); carved pieces have none. \`M.piece(shape, number)\` gives a stone cut on its own its own shade. \`M.stone(kind, { course, length })\` sets the size of the blocks.
- Dirt, pale runs, black crust and moss come by themselves from the baked shelter: build the real ledges and they will stain the wall. \`dirt\`, \`wash\`, \`broken\` make it stronger or weaker.
- Shapes from \`k\` (src/kit.js) go in through \`M.own(shape)\`; other materials through \`m.also({ geo, mat })\`.
- Plain big walls need corners to carry shade: \`M.wall\` cuts them itself (\`fine: 1.3\` m); for others \`M.fine(shape, 1)\`.

## Stones
${kinds.map(k => pic('stone_' + k)).join(' ')}

Kinds: ${kinds.join(', ')}. Night: ${night('stone_montjuic')}${night('stone_stained')}

${doc('stone')}

## Parts
| picture | call |
|---|---|
${names.map(([n, t]) => `| ${pic(n)} | \`${t.replace(/\|/g, '\\|')}\` |`).join('\n')}

## Every function
Shapes:
${doc('mesh')}

Arches, walls, mouldings, columns:
${doc('parts')}

Tracery, gothic, roofs, iron, wood, carving:
${doc('works')}

Statues:
${doc('figure')}

${fs.existsSync(path.join(ROOT, 'work/monuments-kit/notes.md')) ? fs.readFileSync(path.join(ROOT, 'work/monuments-kit/notes.md'), 'utf8') : ''}
`); console.log(path.join(T, 'README.md'), fs.statSync(path.join(T, 'README.md')).size, 'bytes,', names.length, 'parts,', kinds.length, 'stones');
