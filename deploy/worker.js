// Serves the game out of the R2 bucket. Files under data-<print>/ and assets/ carry a fingerprint in their name and never change; everything else is asked for anew.
const TYPE = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2', mp3: 'audio/mpeg', mp4: 'video/mp4', txt: 'text/plain; charset=utf-8' };
export default {
  async fetch(req, env) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Only GET', { status: 405, headers: { allow: 'GET, HEAD' } });
    let key; try { key = decodeURIComponent(new URL(req.url).pathname).replace(/^\/+/, '') || 'index.html'; } catch { return new Response('Not a good address', { status: 400 }); }
    const o = req.method === 'HEAD' ? await env.GAME.head(key) : await env.GAME.get(key, { onlyIf: req.headers, range: req.headers }); if (!o) return new Response('Not here', { status: 404, headers: { 'cache-control': 'no-store' } });
    const h = new Headers({ 'content-type': TYPE[key.split('.').pop()] || 'application/octet-stream', etag: o.httpEtag, 'accept-ranges': 'bytes', 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'cache-control': /^(data-\w+|assets)\//.test(key) ? 'public, max-age=31536000, immutable' : /\.(html|js)$/.test(key) ? 'no-cache' : 'public, max-age=86400' });
    if (req.method === 'HEAD') { h.set('content-length', o.size); return new Response(null, { headers: h }); }
    if (!o.body) return new Response(null, { status: 304, headers: h });
    const r = req.headers.has('range') && o.range; if (r) { const from = r.suffix !== undefined ? o.size - r.suffix : r.offset ?? 0, n = r.suffix ?? r.length ?? o.size - from; h.set('content-range', `bytes ${from}-${from + n - 1}/${o.size}`); return new Response(o.body, { status: 206, headers: h }); }
    return new Response(o.body, { headers: h });
  },
};
