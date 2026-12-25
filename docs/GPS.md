# The maps, goals and routes

**For other parts of the play.** `gps.set({ x, z, name, icon, kind, r, id })`, `clear()`, `target`, `add({ id, x, z, icon, label, live, edge, count, logo, vague })`, `remove(id)`. Icons and their order: `ICONS` in `src/play/blips.js`. The bus carries `goal`, `arrived` (both `{ name, kind, id }`), `goalgone {}` and `wantinterview { company, name }`. The last comes from the Interview button when one is within 60 m. From farther off the button sets a goal of kind `interview`, and `arrived` brings the company's id.

**Files in `src/play/`.** `gps.js` goal, guidance, next turn. `blips.js` signs. `minimap.js`, `bigmap.js`, `gps.css` the two maps. `road-line.js` the line on the road. `ways.js` finds the way (no three.js, runs under node). `map-worker.js` runs it and draws the city in tiles of 512 pixels, with `map-names.js` and `map-search.js`. `map-tiles.js` is the page's side of the worker.

**Data.** `gpsmap.json` is the drawn city: houses, planted ground, water, bike lanes, steps, and the towns round about. Make it anew when the map changes: `node tools/gps-map.mjs <folder with buildings, ground and streets.json> <hz-map.json>`. It reads the packs as `build_map.py` writes them, before they are cut into cells. `land.json` (hill shade, contours, climbs) and `companies.json` are used when they are there.

**Ways.** Each metre has a toll (`toll()`): bike lanes .74, big roads without a lane up to 1.6, against a one-way street 7, ring roads 5. Climbing one metre counts as nine metres of way. "Shortest" drops all but the ring roads. On foot both directions are open and quiet streets are liked a little better.

**Check.** `node tools/gps-check.mjs [streets.json]` runs ten trips in all three ways and tests names, search, goals and signs.
