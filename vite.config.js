import { defineConfig } from 'vite';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { zip } from './tools/zip.mjs';
import { HOLD } from './tools/hold.mjs';
import { COUNT } from './tools/count.mjs';
import { publicCopy } from './tools/open.mjs';
// Hosts tell browsers to keep files, so every name carries a fingerprint of what is inside: an update is seen at once, and what has not changed is not fetched again.
const prints = d => readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)).flatMap(e => e.isDirectory() ? prints(`${d}/${e.name}`) : e.name[0] === '.' ? [] : [`${d}/${e.name} ` + createHash('sha256').update(readFileSync(`${d}/${e.name}`)).digest('hex')]);
const DATA = () => 'data-' + createHash('sha256').update([...prints('public/data'), readFileSync('tools/zip.mjs', 'utf8')].join('\n')).digest('hex').slice(0, 10);
/** The game's code travels zipped as well, and the page opens it: a few lines in the page fetch it, ask for the map, and start the game. It may come in several parts (the bundler splits it as it likes); they travel together, and an import map gives the unzipped copies to whatever asks for them. If any of that fails, the plain file is used. */
const START = (app, data) => `(async () => { ${COUNT}
  ${HOLD}
  const at = self.APP = new URL('./assets/${app}.js', document.baseURI).href;
  if (!self.DecompressionStream) { document.querySelector('.load p[role=status]').textContent = 'This browser is too old for the ride. Please update it, or try another one.'; return; }
  try { const r = await fetch('./assets/${app}.z'); if (!r.ok) throw r.status; const F = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json(), M = {}; for (const n in F) M['@app/' + n] = M[new URL('./assets/' + n, document.baseURI).href] = URL.createObjectURL(new Blob([F[n]], { type: 'text/javascript' }));
    for (const n of ['streets', 'parked']) document.head.append(Object.assign(document.createElement('link'), { rel: 'preload', as: 'fetch', crossOrigin: 'anonymous', href: './${data}/' + n + '.z' }));
    document.head.append(Object.assign(document.createElement('script'), { type: 'importmap', textContent: JSON.stringify({ imports: M }) })); } catch (e) { console.warn('zipped start failed', e); }
  await import(at); })();`;
const STATIC = /((?:from|import)\s*)(["'`])\.\/([\w.-]+\.js)\2/g;
function start(out, data) {
  const page = `${out}/index.html`, h = readFileSync(page, 'utf8'), tag = /<script type="module" src="\.\/assets\/(app-[\w-]+)\.js"><\/script>\s*/, app = tag.exec(h)[1], parts = {}, todo = [`${app}.js`];
  for (let n; (n = todo.pop());) { if (parts[n]) continue; const js = readFileSync(`${out}/assets/${n}`, 'utf8'); for (const m of js.matchAll(STATIC)) todo.push(m[3]); parts[n] = js.replaceAll('import.meta.url', 'self.APP').replace(/import\(`\.\/([\w-]+\.js)`\)/g, 'import(new URL(`$1`,self.APP).href)').replace(STATIC, '$1$2@app/$3$2'); }
  writeFileSync(`${out}/assets/${app}.z`, gzipSync(JSON.stringify(parts), { level: 9 })); console.log(`start: ${Object.keys(parts).length} parts in one file`);
  writeFileSync(page, h.replace(tag, '').replace('</body>', () => `<script>${START(app, data)}</script>\n</body>`));
}
function freshData() {
  let name, out; const swap = code => code.includes('./data/') ? { code: code.replaceAll('./data/', `./${name}/`), map: null } : null;
  return { name: 'fresh-data', apply: 'build', configResolved(c) { out = c.build.outDir; name = DATA(); }, renderChunk: swap,
    async closeBundle() { if (!existsSync(`${out}/data`)) return; /* the build has failed already: let its own error be seen */ renameSync(`${out}/data`, `${out}/${name}`); const [a, b] = await zip(`${out}/${name}`); console.log(`data: ${(a / 1e6).toFixed(1)} MB zipped to ${(b / 1e6).toFixed(1)} MB`); start(out, name); } };
}
// Relative paths, so the build can be hosted from any folder.
export default defineConfig({
  base: './', server: { port: 5199, strictPort: true }, build: { modulePreload: false /* it would fetch the parts of the zipped start a second time */, chunkSizeWarningLimit: 1200, rollupOptions: { output: { entryFileNames: 'assets/app-[hash].js', assetFileNames: 'assets/app-[hash][extname]' } } },
  // REPO_URL (such as https://github.com/you/barcelona) puts "Open the repository" on the card at the edge of the city; without it the line is left out.
  define: { __REPO_URL__: JSON.stringify((process.env.REPO_URL || '').trim().replace(/\/+$/, '')) },
  // Link previews need the full web address of the picture. Set SITE_URL (such as https://example.com) when building.
  plugins: [publicCopy(), freshData(), { name: 'cover', transformIndexHtml: { order: 'pre', handler: h => h.replace('/*COVER*/', () => readFileSync('src/cover/panot.js', 'utf8').replaceAll('</', '<\\/')) } }, /* in the page itself: it is there before anything has loaded */ { name: 'plain-tags', enforce: 'post', transformIndexHtml: h => { const site = (process.env.SITE_URL || '').trim().replace(/\/+$/, ''); h = h.replace(/ crossorigin(?=[ >])/g, ''); return site ? h.replace(/(<meta property="og:image" content=")[^"]*"/, `$1${site}/share.jpg"`).replace('</head>', `<meta property="og:url" content="${site}/">\n</head>`) : h; } }],
});
