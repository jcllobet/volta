// Robot runs of the walk: node tools/foot.mjs [run ...] ; pictures and foot.json in work/foot. Runs: moves, docked, dropped, caught, found, reported, nothing
import fs from 'node:fs'; import path from 'node:path'; import { open } from './chrome.mjs'; import { serve, ROOT } from './serve.mjs';
const out = path.join(ROOT, 'work/foot'), want = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); const s = await serve(), g = await open('about:blank', { w: 1280, h: 760 }), p = g.p, t0 = Date.now(), T = () => ((Date.now() - t0) / 1000).toFixed(0) + 's'; p.setDefaultTimeout(150000);
await p.goto(`http://127.0.0.1:${s.port}/index.html`); await p.waitForFunction(() => window.LDN || document.querySelector('.err')?.textContent, null, { timeout: 200000 }); console.log(T(), 'ready', await p.evaluate(() => !!window.LDN));
const pic = n => p.screenshot({ path: path.join(out, n + '.jpg'), type: 'jpeg', quality: 82 });
/** Runs f in the page with the world held still; it steps the world itself. */
const run = (f, a) => p.evaluate(f, a), step = (sec, keys = {}) => p.evaluate(([sec, keys]) => { const L = LDN; for (const k in L.K) L.K[k] = false; Object.assign(L.K, keys); L.step(sec, 1 / 60); for (const k in L.K) L.K[k] = false; L.step(1 / 60, 1 / 60); }, [sec, keys]);
const show = async n => { await p.evaluate(async () => { LDN.hold(false); for (let i = 0; i < 2; i++) await new Promise(r => requestAnimationFrame(r)); LDN.hold(true); }); await pic(n); };
const place = (lat, lon, yaw) => p.evaluate(async ([a, b, c]) => { const L = LDN; if (L.foot.active) L.foot.back(); L.hold(true); L.ui.saved.time = 'noon'; L.A.weather(); L.go(a, b, c); L.step(2, 1 / 30); await new Promise(r => setTimeout(r, 1200)); }, [lat, lon, yaw]);
const act = k => p.evaluate(k => LDN.act(k), k), say = (f, a) => p.evaluate(f, a), results = {};
const RUNS = {
  async moves() {
    await place(41.38695, 2.1691, 326); await act('use'); await show('01-ask'); await say(() => LDN.foot.ask.pick(0)); for (const [i, t] of [.3, .35, .35].entries()) { await step(t); await show('02-off-' + i); } await step(.4); await show('03-lay-0'); await step(.4); await show('03-lay-1'); await step(.6); await show('04-stand');
    for (const [n, k, t] of [['05-walk', { go: true }, 1.5], ['06-run', { go: true, sprint: true }, 2.2]]) { await step(t, k); for (let i = 0; i < 4; i++) { await run(([k]) => { Object.assign(LDN.K, k); LDN.step(.11, 1 / 60); }, [k]); await show(n + '-' + i); } }
    await step(.18); await show('07-stop'); await run(() => { LDN.K.right = true; LDN.step(.5, 1 / 60); LDN.K.right = false; }); await show('08-turn'); await act('hop'); await step(.25); await show('09-jump'); await step(1);
    for (const [n, ts] of [['knock', [.45, .3]], ['tackle', [.2, .2, .35, .7, .5]], ['fall', [.3, .4, .7, .6]], ['sit', [.4, .6]], ['rise', [.35]]]) { await run(n => { LDN.foot.play(n); }, n); for (const [i, t] of ts.entries()) { await step(t); await show(`10-${n}-${i}`); } await step(n === 'sit' ? .1 : 2.5); }
    await run(() => { const F = LDN.foot; F.pos.set(F.left.x - .8, 0, F.left.z); F.arm = null; }); await step(.2); await act('use'); for (let i = 0; i < 5; i++) { await step(.38); await show('11-on-' + i); } await step(1); await show('12-riding'); return run(() => ({ active: LDN.foot.active, v: LDN.bike.v }));
  },
};
/** The same movements from the side, close to. */
RUNS.side = async () => {
  await place(41.38074, 2.17349, 147); await run(() => { LDN.foot.leave('drop'); const F = LDN.foot; F.watch = cam => { const a = F.yaw + (window.ANG ?? 1.35), p = F.pos; F.bike.hero.cam = cam; F.bike.hero.show(true); cam.position.set(p.x + Math.sin(a) * 2.9, F.y + 1.15, p.z - Math.cos(a) * 2.9); cam.lookAt(p.x, F.y + .85, p.z); cam.fov = 45; cam.updateProjectionMatrix(); }; document.getElementById('ui').style.display = 'none'; }); for (let i = 0; i < 4; i++) { await step(i ? .5 : .35); await show('s1-off-' + i); } await step(1);
  for (const [n, k, t, d] of [['s2-walk', { go: true }, 1.2, .16], ['s3-jog', { go: true, sprint: true }, 1, .1], ['s4-sprint', { go: true, sprint: true }, 1.6, .075]]) { if (n === 's3-jog') await run(() => { LDN.foot.wind = 0; }); if (n === 's4-sprint') await run(() => { LDN.foot.wind = 1; }); await step(t, k); for (let i = 0; i < 6; i++) { await run(([k, d]) => { Object.assign(LDN.K, k); LDN.step(d, 1 / 60); }, [k, d]); await show(n + '-' + i); } }
  await step(.2); await show('s5-stop'); await step(1.5); for (const [n, ts] of [['knock', [.5, .3, .3]], ['tackle', [.15, .15, .2, .5, .4, .5]], ['fall', [.25, .25, .6, .5, .4]], ['sit', [.4, .6]], ['rise', [.35]]]) { await run(n => { LDN.foot.play(n); }, n); for (const [i, t] of ts.entries()) { await step(t); await show(`s6-${n}-${i}`); } await step(n === 'sit' ? .1 : 2.5); } return 'ok';
};
const { WAYS } = await import('./foot-ways.mjs').catch(() => ({ WAYS: {} })); Object.assign(RUNS, WAYS);
for (const [n, f] of Object.entries(RUNS)) { if (want.length && !want.includes(n)) continue; try { results[n] = await f({ p, run, step, show, place, act, say }); console.log(T(), n, JSON.stringify(results[n])); } catch (e) { console.log(n, 'FAILED', e.message.slice(0, 500)); } }
fs.writeFileSync(path.join(out, 'foot.json'), JSON.stringify(results, null, 1)); console.log('errors', [...new Set(g.errors)].slice(0, 8)); await Promise.race([g.close(), new Promise(r => setTimeout(r, 3000))]); s.close(); process.exit();
