// The opening and the street at each place on the clock. node tools/play/robot.mjs tools/play/dawn.mjs
export default async ({ ev, say, shot, wait }) => {
  for (const k of ['now', 'morning', 'noon', 'golden', 'night']) { await ev(k => { LDN.A.when(k); }, k); await wait(3500); await shot(k); say(k, await ev(() => [LDN.play.day.text, LDN.ui.saved.time, LDN.sky.t.az | 0, LDN.sky.t.el | 0])); }
  say('frames', await ev(async () => { const F = []; let p = performance.now(); for (let i = 0; i < 240; i++) { await new Promise(requestAnimationFrame); const t = performance.now(); F.push(t - p); p = t; } F.sort((a, b) => a - b); return [F[120], F[228], F[239]]; }));
};
