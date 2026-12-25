export default async ({ ev, say, shot, wait, film }) => {
  await ev(() => { LDN.ui.saved.play.taught = true; LDN.play.lesson.end(true); LDN.traffic.density = .4; LDN.bike.setView(1); });
  const ids = await ev(async () => (await import('/src/play/spots.js')).RUNS.map(r => r.id));
  await ev(() => LDN.play.runs.finish(true));
  // every block: does the bike ride up and fly?
  say(await ev(async () => { const { SETS } = await import('/src/play/spots.js'), out = []; for (const b of SETS) { const fx = Math.sin(b.yaw), fz = -Math.cos(b.yaw), T = LDN.play.tricks; LDN.A.to(b.x - fx * 11, b.z - fz * 11, b.yaw); LDN.fly = null; await NAP(500); LDN.traffic.density = 0; const f = T.falls; let top = 0, air = 0, g = 0, t = performance.now(); LDN.bike.v = 7.5; KEY('KeyW'); if (b.kind === 'ledge') { await NAP(330); KEY('Space'); await NAP(260); KEY('Space', false); KEY('KeyL'); } while (performance.now() - t < 2700) { await NAP(16); top = Math.max(top, LDN.bike.y); if (T.mode === 'air') air++; if (T.mode === 'grind') g++; } KEY('KeyW', false); KEY('KeyL', false); out.push(`${b.id}: top ${top.toFixed(2)} m, ${air ? 'flew' : 'did not fly'}${g ? ', ground' : ''}${T.falls > f ? ', FELL ' + T.why : ''}`); await NAP(b.kind ? 300 : 0); if (T.mode === 'down') await NAP(1500); } return out; }));
  say(await ev(() => LOG.slice(-60)));
  // wall tap, and the fall from outside
  await ev(() => { LDN.go(41.38163, 2.17589, 132); LDN.fly = null; }); await ev(async () => { const B = LDN.bike, S = LDN.streets; const [fx, fz] = B.fwd(); for (let o = 0; o < 12; o += .1) { const q = { x: B.pos.x - fz * o, z: B.pos.z + fx * o }; if (S.resolve({ ...q }, .5)) { B.pos.x = q.x + fz * .9; B.pos.z = q.z - fx * .9; break; } } B.yaw += .32; B.camYaw = B.yaw; B.v = 7; await TAP('Space', 300); KEY('KeyL'); }); await film('wall', 7); await ev(() => KEY('KeyL', false)); say(await ev(() => LOG.slice(-4)));
  await ev(() => { LDN.go(41.39153, 2.16569, 317); LDN.fly = null; LDN.bike.v = 7; LDN.bike.setView(1); }); await wait(300); await ev(() => LDN.play.tricks.fall('test')); await film('fall', 14); 
  await ev(async () => { LDN.bike.v = 4; (await import('/src/play/hats.js')).wear(LDN.bike.hero, 'barretina'); LDN.bike.look = 2.4; LDN.I.looking = true; }); await wait(700); await shot('cap'); await ev(() => { LDN.I.looking = false; });
};
