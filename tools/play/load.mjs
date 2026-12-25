// Does loading the timetable beside the game hold up a frame? node tools/play/robot.mjs tools/play/load.mjs
export default async ({ ev, say, wait }) => {
  await wait(12000);
  say(await ev(async () => {
    const m = await import('/src/transit/timetable.js?again=1'), F = []; let p = performance.now(), run = true; const tick = t0 => { const t = performance.now(); F.push(t - p); p = t; if (run) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    await NAP(1500); const quiet = F.slice(5).sort((a, b) => b - a).slice(0, 3); F.length = 0; const t = performance.now(); await m.net(); const took = performance.now() - t; await NAP(300); const during = F.slice().sort((a, b) => b - a).slice(0, 5); F.length = 0; const c = { day: '20270112', s: 30600 }; const a = performance.now(); m.runs(c); const first = performance.now() - a; run = false; return { quiet, during, took, first };
  }));
};
