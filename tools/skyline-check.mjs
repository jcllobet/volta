// Are the great landmarks there from everywhere, once each? node tools/skyline-check.mjs
import { open } from './chrome.mjs'; import { serve } from './serve.mjs';
const s = await serve(), g = await open('about:blank', { w: 1440, h: 900 }), p = g.p; p.setDefaultTimeout(120000);
await p.goto(`http://127.0.0.1:${s.port}/index.html?noopen`); await p.waitForFunction(() => window.LDN); await p.waitForTimeout(3000);
const IDS = ['colom', 'sagrada_familia', 'torre_glories', 'hotel_w', 'tibidabo_temple', 'torre_collserola'];
const FROM = { carmel: [41.4190, 2.1535], montjuic: [41.3635, 2.1655], forum: [41.4110, 2.2270], tibidabo: [41.4215, 2.1195], sants: [41.3790, 2.1400], beach: [41.3850, 2.2010], santandreu: [41.4350, 2.1900], zonafranca: [41.3450, 2.1400], centre: [41.3870, 2.1700], sarria: [41.4000, 2.1200] };
let bad = 0; for (const [n, [la, lo]] of Object.entries(FROM)) for (const up of n === 'centre' ? [2, 40, 200] : [2, 45]) {
  const r = await p.evaluate(async ([la, lo, up, IDS]) => { document.getElementById('ui').style.display = 'none'; const W = t => new Promise(r => setTimeout(r, t)), out = {}, M = LDN.scene; LDN.shot(la, lo, up, 0, 0, 70); await W(700); for (let i = 0; i < 25 && LDN.world.busy; i++) await W(100); await W(200);
    for (const id of IDS) { const m = LDN.world.marks.find(q => q.id === id), sp = []; M.traverse(o => { if (o.name === 'hz-' + id && o.visible) sp.push(o); }); out[id] = (m.near?.visible ? 1 : 0) + (m.on && (m.ids.length || m.far) ? 1 : 0) + sp.length; } return out; }, [la, lo, up, IDS]); const w = Object.entries(r).filter(q => q[1] !== 1); bad += w.length; console.log(n, up, w.length ? JSON.stringify(w) : 'each once'); }
console.log(bad ? bad + ' BAD' : 'all well', [...new Set(g.errors)].slice(0, 3)); await Promise.race([g.close(), new Promise(r => setTimeout(r, 3000))]); s.close(); process.exit(bad ? 1 : 0);
