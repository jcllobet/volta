export default async ({ ev, say, shot, wait }) => {
  const st = () => ev(() => { const L = LDN.play.lesson; return { i: L.i, c: L.c, t: +L.t.toFixed(1), v: +LDN.bike.v.toFixed(1), mode: LDN.play.tricks.mode, falls: LDN.play.tricks.falls }; });
  await ev(() => { LDN.traffic.density = 0; LDN.traffic.clear(); LDN.go(41.39153, 2.16569, 317); LDN.bike.setView(1); }); await wait(700); say(await st()); await shot('l1');
  const until = async (i, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { const s = await st(); if (s.i !== i) return s; await wait(100); } return { late: await st() }; };
  await ev(async () => { KEY('KeyW'); await NAP(1500); KEY('KeyA'); await NAP(500); KEY('KeyA', false); await NAP(200); KEY('KeyD'); await NAP(550); KEY('KeyD', false); await NAP(400); }); say('1', await until(0)); await shot('l2');
  await ev(async () => { KEY('KeyW', false); KEY('KeyS'); await NAP(900); KEY('KeyS', false); KEY('KeyW'); await NAP(1900); KEY('KeyC'); await NAP(800); KEY('KeyC', false); }); say('2', await until(1)); await shot('l3');
  await ev(async () => { await TAP('Space', 60); await NAP(900); await TAP('Space', 520); await NAP(1100); }); say('3', await until(2)); await shot('l4');
  await ev(async () => { KEY('KeyW', false); KEY('KeyK'); }); await wait(1300); await shot('l4b'); say('4', await until(3)); await ev(() => KEY('KeyK', false)); await wait(300); await shot('l5');
  await ev(async () => { KEY('KeyW'); await NAP(1200); KEY('KeyW', false); await TAP('Space', 450); await NAP(120); await TAP('KeyJ'); await NAP(1400); }); say('5', await until(4)); await shot('l6');
  await ev(async () => { await TAP('KeyB'); await NAP(400); await TAP('KeyF'); }); await wait(500); await shot('l7'); say('6', await until(5)); await wait(1200); await shot('l8'); await wait(2500); say(await st(), await ev(() => ({ taught: LDN.ui.saved.play.taught, took: LDN.play.lesson.took, t0: LDN.play.lesson.t0 })));
  say(await ev(() => LOG));
};
