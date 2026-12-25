// Gathers what every ride must know about streets that are worked out cell by cell: parked.json { rows: parked cars of the whole city, used: how many of each thing there are, cells: which cells are worked out }.
//   node tools/parked.mjs [public/data]      tools/cells.mjs and tools/bake.mjs call it at their end
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
export function parked(dir) {
  const D = path.join(dir, 'cells'), rows = [], used = { things: {} }, cells = [], n = p => Math.floor(atob(Array.isArray(p) ? p[0] : p).length / 8); for (const k of ['street_lamp', 'park_bench', 'bollard', 'litter_bin', 'traffic_light']) used[k] = 1; // cells that are not worked out still show these
  for (const f of fs.readdirSync(D).filter(f => f.endsWith('.street.json')).sort()) { const L = JSON.parse(fs.readFileSync(path.join(D, f))).layout; cells.push(f.slice(0, -12)); rows.push(...L.rows); for (const k in L) if (!['docks', 'rows', 'things'].includes(k)) used[k] = (used[k] || 0) + n(L[k]); for (const k in L.things) used.things[k] = (used.things[k] || 0) + n(L.things[k]); }
  fs.writeFileSync(path.join(dir, 'parked.json'), JSON.stringify({ rows, used, cells })); return { rows: rows.length, cells: cells.length };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) console.log(parked(process.argv[2] || 'public/data'));
