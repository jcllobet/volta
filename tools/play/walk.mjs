// The walk as a way of its own, with real keys: node tools/play/robot.mjs tools/play/walk.mjs [part ...]   Parts: ways, seat, long
export default async ({ p, tap, hold, key, wait, shot, ev, say, args }) => {
  const want = n => !args.length || args.includes(n), state = () => ev(() => ({ way: LDN.walk.way, free: LDN.walk.free, mode: LDN.mode, meter: LDN.foot.meter, bike: LDN.bike.root.visible, x: +LDN.bike.pos.x.toFixed(1), z: +LDN.bike.pos.z.toFixed(1), surface: LDN.streets.surface(LDN.bike.pos.x, LDN.bike.pos.z) }));
  await ev(() => { LDN.play.lesson.seen = true; LDN.play.saved.taught = true; LDN.play.lesson.end(true); }); await wait(1500);
  if (want('ways')) {
    await shot('1-bike'); await hold('w', 1500); await tap('z'); await wait(1200); say('walk', await state()); await shot('2-walk'); await hold('w', 2500); await shot('3-gone'); await tap('v'); await wait(700); await shot('4-eyes'); await tap('v'); await tap('m'); await wait(900); await tap('m'); await wait(500);
    await tap('Tab'); await wait(4000); say('pigeon', await state()); await shot('5-bird'); await tap('Tab'); await wait(3500); say('back on foot', await state()); await shot('6-back'); await tap('z'); await wait(1800); say('bike', await state()); await shot('7-bike'); await p.click('.swap button[aria-label=Walk]'); await wait(1000); say('switch', await state());
  }
  if (want('seat')) for (const [n, lat, lon, yaw] of [['ramblacat', 41.39158, 2.1626, 134], ['born', 41.38737, 2.18329, 135]]) {
    await ev(async ([a, b, c]) => { LDN.go(a, b, c); await LDN.there(); LDN.walk.begin(true); LDN.walk.learnt(); }, [lat, lon, yaw]); await wait(1500);
    const s = await ev(() => { const P = LDN.traffic.people, p = LDN.bike.pos; let b = null, bd = 150; for (const s of P.spots.near(p.x, p.z, 150)) { if (s.how !== 'sit' || P.p.some(q => q.spot === s.id)) continue; const d = Math.hypot(s.x - p.x, s.z - p.z); if (d < bd) { bd = d; b = s; } } if (!b) return null; p.x = b.x + Math.sin(b.yaw) * .7; p.z = b.z - Math.cos(b.yaw) * .7; LDN.foot.yaw = b.yaw; return b; }); say(n, s); await wait(1200); await shot('s-' + n + '-0'); await tap('e'); await wait(1600); await shot('s-' + n + '-1'); await tap('v'); await wait(500); await shot('s-' + n + '-2'); await tap('v'); await tap('e'); await wait(1200); say(await state()); await shot('s-' + n + '-3');
  }
};
