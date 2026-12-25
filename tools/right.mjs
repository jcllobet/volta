// Does traffic keep to its side of the road (SIDE in src/city.js), and do the signs tell the truth?
//   node tools/right.mjs [traffic] [parked] [signs]     all three if nothing is named
// traffic: 60 s at six places, every moving vehicle five times a second. parked: which way every parked car faces. signs: public/data/signs.json against the street graph (MAP=folder with streets, ground and buildings .json if public/data holds cells).
import { play } from './game.mjs'; import { SIDE } from '../src/city.js';
const want = process.argv.slice(2), on = k => !want.length || want.includes(k); let failed = 0;
const say = (name, bad, note) => { if (bad) failed++; console.log(`${bad ? 'FAIL' : 'ok  '} ${name}: ${note}`); };
const PLACES = [['Passeig de Sant Joan', 41.3985, 2.1720], ['Gran Via', 41.3878, 2.1672], ['Plaça de Tetuan', 41.3948, 2.1757], ['Carrer de Provença', 41.3937, 2.1637], ['Gràcia', 41.4030, 2.1570], ['Avinguda del Paral·lel', 41.3752, 2.1660]];

if (on('traffic') || on('parked')) {
  const g = await play({ w: 900, h: 600 }); g.p.setDefaultTimeout(280000); await g.p.evaluate(() => { LDN.hold(true); LDN.A.traffic(1); });
  if (on('traffic')) for (const [name, lat, lon] of PLACES) {
    const r = await g.p.evaluate(([lat, lon, SIDE]) => {
      const S = LDN.streets, R = LDN.traffic; LDN.go(lat, lon, 0); R.clear(); LDN.step(8); let tick = 0, two = 0, right = 0, passing = 0, wrong = 0, oneway = 0, sum = 0, n = 0; const where = {};
      LDN.step(60, 1 / 30, () => { if (tick++ % 6) return; for (const v of R.v) {
        if (v.v < .5) continue; sum += v.v; n++; const L = S.len[v.e], o = S.at(v.e, v.dir > 0 ? v.s : L - v.s), dx = o.dx * v.dir, dz = o.dz * v.dir; if (S.one[v.e]) { oneway++; if (Math.sin(v.yaw) * o.dx - Math.cos(v.yaw) * o.dz < -.5) wrong++; continue; }
        if (v.s < (v.turns[0]?.r || 0) + 1 || v.s > L - (v.turns[1]?.r || 0) - 1) continue; /* in a turn it belongs to two streets */ two++; const k = ((v.z - o.z) * dx - (v.x - o.x) * dz) * SIDE; if (k > 0) right++; else if (Math.abs(v.side) > .3 || Math.abs(v.pull) > .3) passing++; else { const q = `${S.names[S.name[v.e] - 1] || 'street ' + v.e} (${S.w[v.e]} m)`; where[q] = (where[q] || 0) + 1; }
      } }); return { two, right, passing, wrong, oneway, kmh: n ? sum / n * 3.6 : 0, cars: R.v.length, where };
    }, [lat, lon, SIDE]);
    const left = r.two - r.right - r.passing; say(`${name}, on its own side`, left > r.two * .005, `${r.two ? (r.right / r.two * 100).toFixed(1) : '-'} % of ${r.two}, overtaking ${r.passing}, neither ${left} ${left ? JSON.stringify(r.where) : ''}`); say(`${name}, one-way streets`, r.wrong, `${r.wrong} of ${r.oneway} against the arrow; ${r.cars} vehicles, ${r.kmh.toFixed(0)} km/h on average`);
  }
  if (on('parked')) { const r = await g.p.evaluate(SIDE => { const S = LDN.streets; let n = 0, back = 0; const where = {}; for (const L of S.parking.cars) for (const q of L) { const g = S.nearest(q.x, q.z, 12, 7); if (!g) continue; const f = Math.sin(q.yaw) * g.dx - Math.cos(q.yaw) * g.dz; if (Math.abs(f) < .7) continue; /* the nearest street is another one */ n++; const right = (q.z - g.z) * g.dx - (q.x - g.x) * g.dz > 0, way = S.one[g.e] || right === SIDE > 0 ? 1 : -1; if (f * way < 0) { back++; const k = S.names[S.name[g.e] - 1] || 'street ' + g.e; where[k] = (where[k] || 0) + 1; } } return { n, back, where }; }, SIDE); say('Parked cars', r.back > r.n * .002, `${r.back} of ${r.n} stand backwards ${r.back ? JSON.stringify(r.where).slice(0, 300) : ''}`); }
  if (g.errors.length) console.log('  errors:', [...new Set(g.errors)].slice(0, 4)); await g.close();
}
if (on('signs')) for (const [name, bad, note] of (await import('./signs.mjs')).check(process.env.MAP)) say(name, bad, note);
process.exit(failed ? 1 : 0);
