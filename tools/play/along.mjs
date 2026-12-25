// "Ride along" from the big map, in a train and in a bus. node tools/play/robot.mjs tools/play/along.mjs
export default async ({ ev, say, shot, wait }) => {
  await ev(() => LDN.A.when('night')); await wait(1500); await ev(() => LDN.A.map()); await wait(3000); await shot('night'); await ev(() => LDN.A.when('noon'));
  for (const kind of ['bus', 'metro']) {
    await ev(async () => { for (let i = 0; i < 80 && !LDN.below?.air; i++) await NAP(250); if (!LDN.gps.big.on) LDN.A.map(); }); await wait(2500);
    say(kind, await ev(kind => { const M = LDN.gps.big, { runs } = M.live, p = LDN.bike.pos, all = M.live.hits.map(h => h[0]).filter(r => r.line.kind === kind && r.next.length > 3).sort((a, b) => Math.hypot(a.onMap.sx - p.x, a.onMap.sz - p.z) - Math.hypot(b.onMap.sx - p.x, b.onMap.sz - p.z)), r = all[0]; M.pick({ live: 'run', run: r, label: '' }); [...document.querySelectorAll('.gps-card .go button')].find(b => b.textContent === 'Ride along').click(); return r.id; }, kind)); await wait(kind === 'bus' ? 6000 : 14000); await shot(kind);
    say(await ev(() => ({ map: LDN.gps.big.on, follow: !!LDN.gps.big.live.follow, mode: LDN.mode, car: !!LDN.foot.car, deep: !!LDN.foot.deep })));
  }
};
