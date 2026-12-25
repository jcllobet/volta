// The first five seconds of the game at night and in the morning: node tools/play/opening.mjs
import { play } from '../game.mjs'; import fs from 'node:fs'; import path from 'node:path'; import { ROOT } from '../serve.mjs';
const out = path.join(ROOT, 'work/tricks/opening'); fs.mkdirSync(out, { recursive: true });
for (const clock of process.argv[2] ? [process.argv[2]] : ['night', 'golden']) { const g = await play({ w: 1600, h: 900, land: false, now: true, cold: true, wait: 200000, saved: { clock } }); for (let i = 0; i < 4; i++) { await g.p.screenshot({ path: path.join(out, `${clock}-${i}.png`) }); await g.p.waitForTimeout(900); } console.log(clock, await g.p.evaluate(() => [LDN.play.day.text, LDN.ui.saved.time, LDN.ui.saved.clock])); if (g.errors.length) console.log([...new Set(g.errors)].slice(0, 5)); await g.close(); }
process.exit();
