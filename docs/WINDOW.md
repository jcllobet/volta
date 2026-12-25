# The moving window

The city is cut into cells of 512 m (2 x 2 tiles), named by `floor(x / 512)` and `floor(z / 512)`. Only the 5 x 5 cells round the rider are built. Everything else is the horizon's (`docs/HORIZON.md`), and it draws the same places as boxes until a cell stands. So the size of the city costs disk, not memory.

## Files
| File | What is in it | Made by |
|---|---|---|
| `public/data/streets.json` | the street graph of the whole city, names, quarters, signals, docks, water for the small map, list of cells | `tools/cells.mjs` |
| `public/data/cells/<cx>_<cz>.json` | ground, crossings with their kerbs, water's edges, houses, points, shop names of one cell: one pack in the format of `tools/build_map.py` | `tools/cells.mjs` |
| `public/data/cells/<cx>_<cz>.street.json` | what is worked out for the cell: docks, rows of cars, everything with `meta.place` (`layout`), trees and plants (`green`) | `tools/bake.mjs` |
| `public/data/parked.json` | rows of parked cars of the whole city (drivers need them), which models are used, which cells are worked out | `tools/parked.mjs`, called by both |

    node tools/cells.mjs <folder with ground, buildings, streets, shopnames .json>   # two seconds
    node tools/bake.mjs                    # all cells: half a minute for the middle, under two minutes for the municipality
    node tools/bake.mjs 0_1 0_2            # after a change in one quarter: only these cells, beside what their neighbours have

    node tools/cells-check.mjs <folder>    # was anything lost in the cut?
    node tools/window-test.mjs             # jumps, broken-off windows, and whether anything is left behind; two minutes

`DATA=folder` before a tool lets it use another map than `public/data`. A house belongs to the cell of its middle, and all parts of one house go with the first. A cell also carries the houses close beyond its rim (`head.own` says how many are its own), so that party walls, shade and light come out alike on both sides. Without a `.street.json` a cell shows what the map knows: lamps, benches, trees, bins, signals, docks.

## A system that has something in a cell
`main.js` registers it with `cells.use(name, part)`. A part has

- `*add(c)`: builds. Every `yield` is a place where the frame may go on, so put one after each piece of 1 to 2 ms.
- `*remove(c)`: takes away. It must also work for a cell that is half built.
- `shown(c)` (optional): the cell has just become visible.

The cell: `c.cx, c.cz, c.key`, its middle `c.x, c.z`, `c.pack` (`get`, `lines`, `head`), `c.street`, `c.K` (points by kind), `c.L` (the layout), `c.cross`, `c.put(mesh)`. Shapes given to `put` are sent to the graphics card first, some each frame, and show when the whole cell stands, in the same frame in which the horizon takes its boxes away. They are disposed of with the cell. Walls and posts made with `streets.wall` and `streets.post` during `add` go with the cell by themselves.

Rules:
- **Chance hangs on the place**, on `o.id` or on the index within the cell's own list, never on the order of loading.
- A material is made once, for all cells, with one hidden speck of it in the scene (`seed`), or its shader is compiled in the middle of a ride.
- No closure made in `add` may stay on a mesh: it would keep the whole cell alive.
- Crowds (`Fleet`, `Still`, `Clutter`, `Forest`) are made once, empty; cells `join` and `leave`.
- The graph answers everywhere (`streets.nearest`, `where`, `game.path`). What lies underfoot and what is solid is known only in the window: `streets.surface` says -1 outside.

Landmarks are not in the cells: all stand from the start (`src/world.js`), the near version of one is built when the rider comes close built in a worker where that can be (`src/mason.js`: the materials it uses near by must be those of its far version, and nothing on it may move) and handed to the graphics card piece by piece (`ship`). `src/footing.js` says how high each stands and builds the stone under it where the hill falls away.

What the game sets down by hand (runs, ramps, police stations, company doors) asks `isReady(x, z)` of `src/outline.js` before it looks for walls and paving, and looks again when the cell has come back. A docked bike finds its slot again by its place (`keep()` in `src/play/foot.js`).

## Maps that wrap round
The light map (`src/light/town.js`) and the ears' height map are as wide as the window and wrap round: a cell always lies on the same dots and overwrites the one five cells away. Nothing moves when the window does.

## For tools
`await LDN.there()` builds the whole window round the rider, or round the camera after `LDN.shot`, at once. `LDN.cells.stats` counts cells built and dropped and names the longest single piece of work.
