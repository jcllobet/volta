// The living city from the air, by day and by night, and from the back of a real flight. node tools/play/robot.mjs tools/play/air.mjs
export default async ({ ev, say, shot, wait }) => {
  await ev(async () => { for (let i = 0; i < 80 && !LDN.below?.air; i++) await NAP(250); const C = await import('/src/transit/clock.js'); C.at('20270112', 12.5 * 3600); self.AIR = LDN.below.air; AIR.always = true; }); say(await ev(() => [!!AIR, AIR?.on]));
  const V = { '1-low': [41.3835, 2.1745, 170, 330, -28], '2-mid': [41.3780, 2.1790, 420, 330, -34], '3-high': [41.3650, 2.1800, 1300, 335, -36], '4-hill': [41.4130, 2.1400, 500, 150, -24] };
  for (const n in V) { await ev(v => LDN.shot(v[0], v[1], v[2], v[3], v[4] * Math.PI / 180, 55), V[n]); await wait(4200); await shot(n); say(n, await ev(() => [AIR.k, AIR.cars.count, AIR.hits.length])); }
  say('ms', await ev(async () => { const F = [], f = AIR.after.bind(AIR); AIR.after = (a, b) => { const t = performance.now(); f(a, b); F.push(performance.now() - t); }; await NAP(2500); delete AIR.after; F.sort((a, b) => a - b); return [F[F.length >> 1], F[F.length * .95 | 0], F.length]; }));
  await ev(() => { LDN.shot(41.3780, 2.1790, 420, 330, -34 * Math.PI / 180, 55); }); await wait(1500); await ev(() => { const t = AIR.hits.filter(h => h[0].pattern && !h[0].pattern.bus && h[1] > 300 && h[1] < 1300 && h[2] > 200).sort((a, b) => a[4] - b[4])[0][0]; AIR.pick({ live: 'run', run: t, label: '' }); }); await wait(900); await shot('5-card');
  await ev(() => { AIR.turn(AIR.card.run); }); await wait(900); await shot('6-line'); await ev(() => { AIR.pick(null); LDN.A.when('night'); }); await wait(4500); await shot('7-night');
  // a real flight, with the hand of a player on a train
  await ev(async () => { AIR.always = false; LDN.A.when('golden'); LDN.ride(); LDN.pigeon.go('pigeon'); const { bird } = await import('/src/pigeon/bird.js'); await NAP(2500); for (let i = 0; i < 40; i++) { bird.pos.y = Math.max(bird.pos.y, 60 + i * 3); bird.vel.y = Math.max(0, bird.vel.y); await NAP(60); } self.BIRD = bird; }); await wait(900); await shot('8-bird'); say('bird', await ev(() => [BIRD.on, BIRD.pos.y, AIR.k, AIR.hits.length]));
};
