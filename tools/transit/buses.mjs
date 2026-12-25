// The buses of this minute in the running game: are they there, on their way, on time? And pictures of them.
//   node tools/transit/buses.mjs <step> [out folder]     steps: drive (two minutes of traffic in three places), look (pictures), one or more
import fs from 'node:fs'; import { open } from '../chrome.mjs'; import { serve } from '../serve.mjs';
const steps = process.argv.slice(2).filter(a => !a.includes('/')), OUT = process.argv.slice(2).find(a => a.includes('/')) || 'work/transit/buses'; fs.mkdirSync(OUT, { recursive: true });
const s = await serve(), g = await open('about:blank', { w: 1600, h: 900 }), p = g.p, bad = []; p.setDefaultTimeout(110000); p.on('pageerror', e => { bad.push(e.message); console.log('ERROR', e.message, e.stack?.split('\n').slice(1, 4).join(' | ')); }); p.on('console', m => { if (m.type() === 'error') console.log(m.type(), m.text().slice(0, 300)); });
await p.goto(`http://127.0.0.1:${s.port}/index.html`); await p.waitForFunction(() => window.LDN); await p.waitForFunction(() => LDN.buses, null, { timeout: 90000 }); console.log('ways', await p.evaluate(() => LDN.buses.ways.all.length));
await p.evaluate(async () => { window.CK = await import('./src/transit/clock.js'); LDN.ui.saved.play ||= {}; LDN.play.lesson.end?.(true); LDN.ride(); });
const go = (lat, lon, day, h) => p.evaluate(async ([lat, lon, day, h]) => { CK.at(day, h * 3600); LDN.go(lat, lon); await LDN.there(); LDN.traffic.clear(); }, [lat, lon, day, h]), shot = async n => { await p.screenshot({ path: `${OUT}/${n}.png` }); console.log(`${OUT}/${n}.png`); };
if (steps.includes('drive')) for (const [n, lat, lon, day, h] of [['Placa de Catalunya', 41.3878, 2.1697, '20261228', 9], ['Espanya', 41.3752, 2.1491, '20261228', 18], ['Creu Coberta, Christmas night', 41.3757, 2.1440, '20261225', 25]]) {
  await go(lat, lon, day, h);
  console.log(n, JSON.stringify(await p.evaluate(() => {
    const T = LDN.traffic, B = LDN.buses, late = [], seen = new Set(), lines = new Set(); let n = 0, off = 0, stops = 0, jump = 0, was = new Map(), ms = 0; const b0 = B.before.bind(B); B.before = (...a) => { const t = performance.now(); b0(...a); ms = Math.max(ms, performance.now() - t); };
    const open = new Map(), c0 = CK.now(); let i = 0; LDN.step(120, 1 / 30, () => { if (i++ % 15) return; CK.at(c0.day, c0.s + i / 30); for (const v of B.v) { seen.add(v.run.id); lines.add(v.run.line.id); n++; late.push(v.late); if (Math.abs(v.late) > 60) off++; if (v.open > .5 && open.get(v) !== v.at) { stops++; open.set(v, v.at); } const w = was.get(v); if (w && Math.hypot(w[0] - v.x, w[1] - v.z) > 14) jump++; was.set(v, [v.x, v.z]); } });
    B.before = b0; late.sort((a, b) => a - b); return { buses: seen.size, lines: [...lines].join(' '), stops, 'over a minute off': (100 * off / n).toFixed(1) + ' %', median: late[n >> 1]?.toFixed(0), p10: late[n * .1 | 0]?.toFixed(0), p90: late[n * .9 | 0]?.toFixed(0), jump, put: B.stats, slowest: ms.toFixed(1) + ' ms' };
  })));
}
if (steps.includes('look')) for (const [n, lat, lon, day, h] of [['catalunya', 41.3868, 2.1690, '20261228', 11], ['universitat', 41.3859, 2.1642, '20261228', 11]]) {
  await go(lat, lon, day, h); await p.evaluate(() => { LDN.step(20, 1 / 30); const v = LDN.buses.v.filter(v => v.rm === undefined).sort((a, b) => b.open - a.open || Math.hypot(a.x - LDN.bike.pos.x, a.z - LDN.bike.pos.z) - Math.hypot(b.x - LDN.bike.pos.x, b.z - LDN.bike.pos.z))[0]; if (!v) return; const f = [Math.sin(v.yaw), -Math.cos(v.yaw)], [La, Lo] = [41.387 - (v.z + f[1] * 11 + f[0] * 4.5) / 111061, 2.17 + (v.x + f[0] * 11 - f[1] * 4.5) / 83641]; LDN.shot(La, Lo, 1.7, v.yaw * 180 / Math.PI + 205, 0, 55); }); await p.waitForTimeout(500); await shot(n);
}
console.log(bad.length ? 'BAD ' + bad.length : 'no errors'); await g.close?.(); s.close?.(); process.exit(bad.length ? 1 : 0);
