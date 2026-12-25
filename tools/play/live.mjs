// The living map: pictures from afar and near, a train's card, a station's card, a whole line, night. node tools/play/robot.mjs tools/play/live.mjs
export default async ({ ev, say, shot, wait, tap, p }) => {
  await ev(async () => { const C = await import('/src/transit/clock.js'); self.CLOCK = C; C.at('20270112', 8.6 * 3600); LDN.A.map(); }); await wait(3500);
  say(await ev(() => { const L = LDN.gps.big.live; return { on: !!L, going: L?.going, trains: L?.runs.length }; })); await shot('1-open');
  await ev(() => LDN.gps.big.glide(-200, 200, .1)); await wait(1800); await shot('2-city');
  await ev(() => LDN.gps.big.glide(300, 300, 1)); await wait(1800); await shot('3-near');
  await ev(() => LDN.gps.big.glide(-120, 60, 2.6)); await wait(1800); await shot('4-street');
  await ev(() => { const M = LDN.gps.big; M.glide(-200, 200, .45); }); await wait(1500);
  await ev(() => { const M = LDN.gps.big, r = M.live.runs.filter(r => r.line.id === 'L3' && !r.stop).sort((a, b) => Math.hypot(a.sx - M.x, a.sz - M.z) - Math.hypot(b.sx - M.x, b.sz - M.z))[0]; M.pick({ live: 'run', run: r, label: 'x' }); }); await wait(1600); await shot('5-train');
  await ev(() => [...document.querySelectorAll('.gps-card .go button')].find(b => b.textContent === 'Whole line').click()); await wait(1600); await shot('6-line');
  await ev(async () => { const M = LDN.gps.big, { halts } = await import('/src/transit/live.js'), s = halts().find(s => s.label === 'Passeig de Gràcia'); M.live.whole = null; M.glide(s.x, s.z, .8); M.pick(s); }); await wait(1600); await shot('7-station');
  say('ms a frame', await ev(async () => { const M = LDN.gps.big, out = {}; M.pick(null); for (const k of [.1, .35, 1, 2.6]) { M.glide(0, 0, k); await NAP(1200); const F = [], f = M.live.frame.bind(M.live); M.live.frame = dt => { const t = performance.now(); f(dt); F.push(performance.now() - t); }; await NAP(1500); delete M.live.frame; F.sort((a, b) => a - b); out[k] = [F[F.length >> 1], F[F.length * .95 | 0], F.length]; } return out; }));
  await ev(() => { LDN.ui.saved.time = 'night'; LDN.A.weather(); CLOCK.at('20261225', 22 * 3600); LDN.gps.big.glide(-200, 200, .4); }); await wait(2500); await shot('8-night');
};
