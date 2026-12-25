# On foot, underground and on board

She can walk everywhere, go down into every metro and FGC station, tap her card, and ride trains and buses that run by the real timetable. Cards cost nothing. This page is the agreement between the parts: names and shapes here are fixed; whoever must change one changes this page in the same commit and says so.

## One clock
`src/transit/clock.js`. The city's clock is the real time in Barcelona (`Europe/Madrid`), second by second, never faster: a train that takes 90 s takes 90 s.
- `now()` gives `{ day: 'YYYYMMDD', s }`: the service day and seconds since its midnight. A service day ends about 04:00, so `s` may pass 86400 as in GTFS.
- `at(day, s)`, `skip(seconds)`, `real()` go to another moment and back; `emit('clock', ...)` tells everybody. `hold()`, `step(seconds)`, `hold(false)`: for a camera slower than time (`docs/TRAINS.md`, "For the film"). Everything that moves by timetable is a pure function of this clock: after a jump all stands where it should.
- The menu's times of day are places on this clock (`go(place)`): `Now` (standard), morning 08:30, noon 12:30, golden hour (40 minutes before the real sunset), night 22:00, always today's date. The light follows it and the true sun of that day (`src/play/day.js`).
- Waiting is no fun: on a platform or at a stop a key brings the next departure near (`skip` to 20 s before it, with a short fade). When nothing runs, the sign says when the first one goes, and the same key goes there.
- The hire meter of the bike keeps its own compressed hours (1 s = 30 s); it no longer shows the time of day.

## The data: `public/data/transit/`, made by `tools/transit.py`
From the GTFS files of TMB, AMB and FGC and from OpenStreetMap; packed as the other data. Never shown in one file; zipped: net 160 kB, rails 40, tracks 125, buses 190, their ways 195, each station on its own. How the numbers are packed and how to renew them: `docs/TIMETABLE.md`. Read them through `src/transit/timetable.js`, not by hand.
- `net.json`: lines `{ id: 'L3', op: 'tmb' | 'fgc' | 'amb', kind: 'metro' | 'rail' | 'funicular' | 'bus', name, color, text, stock }`; stops `{ id, name, x, z, y, station?, heading }` in game metres, `y` true metres above the sea of the platform edge (rails) or of the ground; stations `{ id: 'liceu', name, lines, x, z, inside }`, `inside: false` beyond the city's edge; entrances `{ id, station, x, z, yaw, street, kind }`; feeds with name, date of the data and licence, for the credits.
- `rail.json`, `bus.json`: stop lists, run profiles (seconds from the first departure to each arrival and departure), departures of each pattern by service, services by date. Days outside the feed take the same weekday of its last full week.
- `track.json`: for each line and direction the real centre line of its own track, `[x, z, y]` every 10 m or finer in curves, with the metre at which each stop stands, and what surrounds it: `tube`, `box`, `open`, `viaduct`, `cutting`. Depth: ground (`H`) less the known depth of each station, joined with real gradients (metro 45 in 1000, a little more for a few metres where a line changes floors). `y` of a track is the top of the rail; the platform is 1.05 m higher. L9 and L10 have two floors 5.5 m apart in one tube. `path(pattern)` and `track(i)` give it unpacked, `point(way, m)` a place on it.
- `stations/<id>.json`: see "A station" below.

## Who is where: `src/transit/timetable.js`
- `await net()`; `runs(clock, filter?)` gives `[{ id, line, dir, headsign, to, m, v, stop?, open, next: [{ stop, s }], pattern }]`: every vehicle under way, `m` metres along its track with real acceleration (metro 1.0, brakes 1.0, FGC .9, bus 1.1 m/s2), `open` 0..1 how far its doors stand open, `stop` while it stands. The same id for the same trip on every computer, and the same object in every frame. `T.ground` must be given `H` by whoever wants buses at their true height.
- `departures(stopOrStation, clock, n)` for boards; `place(run, back = 0)` gives `{ x, z, y, yaw, pitch }` of a point `back` metres behind its front.
- No frame may take more than .3 ms for this. No drawing here, and no three.js: it runs in tests and in a worker.

## Two worlds: `src/transit/below.js`
Under the street a second scene, `below.scene`, stands in **true height** (metres above the sea) and in the same x and z. Materials there are `aloof` (`docs/LAND.md`). While the eye is under the ground only this scene is drawn, with the same renderer and `Finish`: the street costs nothing then, and 60 frames hold. On open tracks and viaducts the trains stay in this scene too, and `src/transit/country.js` lays the land, the sky and the light of the hour round them.
- `below.enter(entrance)`, `below.leave(entrance)`, `below.on`, `below.need(stationId)` (loads and builds beside the game, resolves when it can be walked), `below.drop(id)`. At most three stations and the tunnels between them stand at once.
- No black screen, no loading screen: she walks down real steps from the pavement, and light and sound change on the way.

## Floors: `src/transit/floor.js`
`Foot` (`src/play/foot.js`) asks a **floor** what is underfoot instead of the streets while she is not in the street:
`{ height(x, z, y) , resolve(p, r, y), sound(x, z, y) }`: the walking height nearest below `y + .6`, pushing `p` out of walls, and what a step sounds like (`stone`, `metal`, `rubber`, `wood`). `Floors` is made of flat pieces, ramps, stairs, escalators (`carry`: metres a second along them), walls as segments with a bottom and a top, and `gates` that open.
A **carrier** is a floor that moves: `{ matrix, floor, seats: [{ x, y, z, yaw }], doors: [{ x, z, w, side, open }] }` in its own frame. `foot.board(carrier)`, `foot.alight(floor)`; while aboard her place is kept in the carrier's frame, so that she stands still in a moving train, walks through it, sits (`E` at a seat) and holds a bar. One step over a door's threshold passes from one floor to the other.

How it is done (CORE):
- `foot.land(floor, x, z, y, yaw)` stands her on a floor, `foot.land(null, x, z)` in the street. `foot.away`: on a floor or aboard. `foot.deep`: `foot.y` is a true height; in the street and aboard a carrier with `flat: true` (a bus) it is that of the flat town.
- `below.use({ update(dt), frame(dt, camera) })`: `update` runs before she moves. Put your matrices there, or she trembles in a moving train; `frame` comes once before each picture.
- A carrier goes into `foot.cars` while it is near and comes out afterwards. Its frame: -z forwards, +x its right, y 0 its floor. `matrix` in true height for trains, in the flat town with `flat: true` for buses. `floor` is a `Floors` without a frame, whose walls leave a gap at each door; `doors`: x at the wall, z the middle, w the width, side 1 right or -1 left, `open` 0..1: from .6 she can pass, below it the gap is shut. `seats`: y above the floor, yaw in the carrier's frame, `taken`. She gets on and off by walking; `emit('board' | 'alight', { car })`.
- The rim of a platform is a wall with `{ edge: true }`: it lets her through only before an open door. The gap between rim and train may be up to 1 m; there she keeps her height.
- `foot.more.push({ key(k), hint() })`: keys and hints of others while she is on foot.
- A tie between two pieces of floor goes to the one that slopes.

## A special station: `src/transit/special/<id>.js`
In `special/` itself lie stations only: the kit loads them by name, so the build takes each file there for one, and a test page among them once broke the whole game into 725 pieces. Listed in `special/list.js`: `whole` builds everything itself, `more` adds to what the kit has built.
- `frame(facts, below)` (only `whole`) gives `{ x, z, y, yaw }`: the middle of the platforms in game metres, the true height of the platform floor, and the way the tracks run. In that frame y 0 is the platform, -z along the track, +x its right hand.
- `add(k, S)` (may be async) builds. `k`: `{ THREE, Shape, Finishes, surface, COMMON, Floors, station }`. `S`:
  - `S.finishes.add({ kind, color, joint, gloss, size: [cm, cm], gap, bond })` gives the number of a finish. Kinds: plain tile panel mosaic concrete brick terrazzo tactile glow ribs stone metal ballast glass wood.
  - `S.room(light, shape => { ... })` makes one mesh with one light: `{ box: [x0, y0, z0, x1, y1, z1], tubes: [[x, y, z, x, y, z, power, warm]], amb, room, day, map, glow, clear }`, at most ten tubes. Join a row of tubes into one long one. `map`: a picture (lettering, art made in code) laid by uv 0..1; `clear`: glass.
  - `shape`: `quad box floor ceil wall rod pipe sweep at dye` (`kit/shape.js`). uv are metres along the surface by themselves, so tiles run on round corners.
  - `S.floors`: what she can walk on, in the same frame. `S.world(x, y, z, yaw)`: a place in the world. `S.start = S.world(...)`: where one stands after a jump here.
  - `S.group` for meshes of your own (materials `aloof`), `S.ticks.push(dt => ...)`, `S.readers`, `S.seats`, `S.lifts`, `S.mouths`, `S.spots` (where people stand).
- A station of kind `more` may also export `facts(f)` (mends the facts before anything is built), `platform(S, part, V, sheet, zone)` (takes the place of `kit/platform.js`; `special/clones/platform.js` puts one together piece by piece) and `dress(S, hall, place)` (adds to a hall the kit has built; `special/clones/halls.js`), and `passages`: `[{ from, to, half }]` with the names of two halls. The kit leaves a doorway in the paid part of both and tells where in `S.doorways`; `special/clones/corridor.js` builds the way between them.
- Halls furnish themselves (`kit/things.js`): ticket machines in a row, the window of the staff beside the gates, help posts, lit frames, screens, drinks, plans, bins, the black beam over the gates. The facts of a hall may say how: `things: ['advert', 'info', ...]` in the order wanted, `machines` how many, `office: 'no'`, `gateAt` 0..1 where the row of gates stands across the hall (0 left as one walks out), `wide` metres at least, `open: true` glass instead of a wall beside the gates, `light` as for a room.
- Floors mirror the room: `kit/mirror.js` draws it once more, small, from the mirrored eye, and every floor of `surface()` at the height she stands on shows it (how much: `gloss` 0..1; above 1 it is polished stone, 2 a black mirror). Nothing to do for a new station but to give its floors the right gloss. Off at quality 0, on stairs and in trains.
- A `more` file may also export `stage(K, S, P, cut)`: it builds the platforms P in place of `P.finish` (openings of the halls: `cut`); `halls(K, S, below)`: it builds halls and ways itself (`K.halls` is the kit's own); `annex(K, S, below)`: it adds halls of its own after those of the kit. `special/clones/{stage,usual,hall}.js` have the pieces: rims, trays, bands, cabinets, benches, halls with a plan of their own. `facts.halls[i].ways = [{ side, at, half }]` leaves doorways in a hall of the kit, `S.built[zone]` tells where it stands, `parts[i].reach` (in the facts) where the tunnels begin if not at the end of the platform. `tools/clones.mjs <id>` lays the station beside its photographs.
- People under way (`src/transit/flow.js`): they walk `S.routes` both ways, choose a gate, tap (only their own gate opens), take the moving stairs that run their way, buy at spots with `{ buy: 1, look }` and go on along `S.routes2`. They come and go only where `flow.seen()` says that she cannot see it. `tools/transit/people.mjs <id> [route] [time]` counts them and those who break that rule.
- For the people and the robot: `S.routes.push({ door, zones, part, side, pts })`, `pts` in the world from the platform to the pavement; `S.spots` and `S.seats` carry the `zone` they are in. `S.mouths`: a hole in the pavement, `{ id, station, door, x, z, yaw, top, zone, S, open, half }`.
- Zones: `S.floors.in('p0')` before a room and its floors, `S.floors.link(a, b)` for each doorway. Names begin with p (platform), h (hall), e (way to the street); a passage from hall to platform is h0s0. Only rooms at most three doors away are drawn, and walls count only in the zone she is in.
- `beside(facts)` (only `whole`) gives `{ facts, skip, after }`: the lines the kit should build next to it, the doors that are not theirs, and `after(Q, { passage, flights, Way })` for ways between the two. All stand on one floor (`S.beside` is the kit's part). A hall of the facts with `door: { wall: 'left' | 'right', at, w }` leaves an opening there; its place is in `Q.doors[<hall id>]`.
- `kit/tubelight/` (first made for Urquinaona, free for all): `light.js` the material for tiles, enamel, steel, slats and mosaic under long tubes (`material`, `K`, `shades`, `GAIN`), `mesh.js` bags of faces with soft shade (`Bag`, `board`), `parts.js` stairs, moving stairs, rails, gates, machines, panels, tubes.
- Steel: `STEEL` of `kit/surface.js` (`{ ...STEEL, size: [w, h] }`) is stainless steel in brushed sheets: kind `metal` with `sheet: 1` (grain level) or `2` (upright). Lamps run out across the grain, and the bright and dark of the room slides over it. `wave` is corrugated metal, its folds along v (`size: [pitch in cm, how steep]`), `granite` polished stone, `mix: 1` gives panels in greys that differ. Glass: `shape.pane(..., glass, edge)`, its narrow sides in green; `light.pane` gives an escalator sides of glass; `facts.lit` puts a line of light under the handrails.
- A part of the facts may bring `look(P, cut, { gone, cuts })`: it draws all that is seen of the platforms, the kit lays what one walks on. `special/l9.js` has the deep platforms of L9 and L10 (`look`), their wells (`well`), corridors to them (`link`, `head`, `gatehouse`, `landing`) and floors that mirror (`mirror`); `special/sides.js` platforms along the walls or islands with profiles of their own; `special/fgc.js` what FGC stations share.
- `part.sides: [1, -1]` for two floors one over the other: on which side of its track each platform lies (trains read it too). `part.lines`: all lines that stop there. `part.pair: [a, b]`: between which two tracks of the station an island lies, counted as the timetable lists them. `hall.gaps: [{ wall: 'left' | 'right', at, half }]` leaves an opening for a corridor, `hall.part` says which part it serves; `annex(K, S, below)` of the station's file runs after the halls (the kit's, or its own `halls`) and before the platforms are finished (`P.holes`).
- `S.lifts.push({ inner: ['Down to L9', 'Up to L1'], y0, y1, zone, way, light, up })`: a lift between two floors of one well, without a box in the street.
- `node tools/transit/wells.mjs <station>[:views]` lays pairs with photographs (cameras: `wells.json`); `core.mjs tour:<id>` walks `S.tour`, `inner:<id>` rides the lift of a well.
- See it: `below.enter({ station: '<id>' })`. `kit/testhall.js` is a small one to copy from, `tools/transit/core.mjs` drives her through it.

## Buses: `src/transit/buses.js`, `busride.js`, `bus/`
- `ways.json`, made by `tools/ways.py`: the way of every line as a chain of our own streets. It names streets by number, so run it again whenever `streets.json` or the timetable is made anew.
- `G.buses.v`: every bus about. `v.run` its trip, `v.route` its way, `v.late` seconds behind the timetable (less than nothing: early), `v.at` the stop it stands at, `v.open` its doors. The traffic drives them; buses of chance no longer exist. A bus beyond our streets follows the line of the timetable by itself (`rails`).
- Who is over 55 s off is put right only where `hid()` says that nobody sees it: behind the eye, or beyond 225 m. No bus leaves a stop before its time, unless somebody waits behind it.
- After a jump of the clock of 45 s or more all buses are set down anew; the one she is in drives on, its trip moved by the same time.
- Within 44 m a bus gets an inside (`bus/real.js`, at most three). Its glass is the painted one of the far bus and clears between 35 and 15 m (`veil` in `src/models/tmb_bus.js`), so that nobody sees the change.
- Aboard, she is no obstacle for the traffic, her bus is never dropped, and one that stands in a knot of cars squeezes out of it after 12 s.
- Tests: `node tools/transit/buses.mjs drive | look | stops | inside | ride | far | kinds | edge | perf`.

## The card: `src/transit/card.js`
A T-mobilitat card in her hand. `await tap(reader)`: the hand lifts the card to the reader, one beep, green light, glass opens. No money, no balance, no way to fail. TMB: in only; the way out opens by itself. FGC: in and out. Bus: the reader beside the driver. `emit('tap', { op, station | line })`.

## A station: `stations/<id>.json` and the kit `src/transit/kit/`
The survey writes the facts (`work/transit/facts/<id>.json`), the kit builds from them, and what is unique gets a file of its own, `src/transit/special/<id>.js`, exporting `add(k, S)`.
```
{ "id": "liceu", "name": "Liceu",
  "parts": [{ "line": "L3", "layout": "side | island | both | single | stacked", "shape": "vault | box | columns | shaft | open | viaduct", "length": 90, "platform": [3.2, 3.4], "depth": 7, "columns": null | { "every": 5, "size": .5, "round": true, "color": "#..." },
     "wall": [{ "from": 0, "to": 2.4, "kind": "tile | panel | enamel | mosaic | stone | concrete | brick | glass | paint", "color": "#...", "size": [30, 60], "joint": "#...", "gloss": .6 }],
     "ceiling": { ... }, "floor": { ... }, "band": { "at": 2.3, "color": "#...", "style": "how the name stands on the wall" }, "bench": { "kind": "...", "color": "#..." }, "lights": "two rows over the edges", "doors": false }],
  "halls": [{ "id": "nord", "at": "end | middle", "depth": 4, "gates": 4, "entrances": ["E.32801"], "wall": [ ... ], "note": "" }],
  "entrances": [{ "id": "E.32801", "lat": 0, "lon": 0, "street": "", "kind": "stairs | escalator | lift | building | canopy", "rail": "how its parapet looks", "direction": "which way the steps go down, degrees" }],
  "links": [{ "from": "L3", "to": "L4", "length": 170, "note": "corridor under Passeig de Gracia" }],
  "own": ["what makes this station itself, one sentence each: art, murals, odd corners, colours"], "sources": [{ "url": "", "what": "" }], "sure": { "depth": .8, "layout": 1, "finish": .9 } }
```

## The way down (CORE)
- `public/data/transit/doors.json`, `[station, x, z, yaw, kind, id, street]`: every way down of the municipality on a free piece of pavement, found in the real game by `tools/transit/doors.mjs`. The street shows these and no others (`src/transit/doors.js`, `wells()` in `src/props.js`). Run it again when facts of the entrances change.
- Within 75 m the station is built beside the game. All that is built below shares one slot of 4.5 ms after each picture: write `await breath()` (`kit/breath.js`) between two pieces of work, none longer than a few ms. `below.ready(o)` before anything is added to `below.scene`: it makes the shaders, sends pictures and shapes up and draws all of it once in secret (`above.js`), which also keeps the street ready over her head. Then the painted card of the well goes, a stencil opens the pavement and the real steps show through it (`src/transit/entrance.js`).
- `below.mode`: `street`, `mouth` (eye under the ground, the opening may be in the picture: first the street, then this world over it), `below` (this world only; street, traffic and birds rest).
- `kit/halls.js` fits a hall between the platforms and the stairs and gives each corridor the way that is short and crosses nothing. Where nothing fits, or a station lies above the street, the door is a lift.
- Tests: `node tools/transit/facts.mjs` brings the survey in; `node tools/transit/core.mjs all` builds every station and walks every route both ways (30 s); `plan:<id>`, `look:<id>`, `hall:<id>`, `walk:<id>`, `lift:<id>`, `train:<id>`, `seam:<id>:<time>`, `pace:<id>`, `prof:<id>` for one.

- **A lamp may never be hidden, added or lost with the thing it hangs on**: every lit shader of the city knows their number and all are built again, 17 to 37 s of standstill. A stolen bike hands its lamp to the street (`Bike.show`). `node tools/transit/shaders.mjs [built game]` stands guard: down, aboard, up, bike stolen, bus.
- From line to line (`kit/links.js`): `links` of the facts, and whatever would lie apart else, get a corridor (zones `k0`, `k1`) between two halls, found so that it crosses no room and no track. A platform with no stairs of its own gets a small hall without gates and leads out through the other line's. `S.links`: `{ from, to, zones, pts }`.
- Pace: `node tools/transit/pace-ride.mjs <built game> <name> liceu passeig-de-gracia/L3 universitat/L2` rides in real time and measures every frame; with `src` and `--prof` it names the work inside the long ones, `--film` keeps small pictures. Sound: `node tools/transit/sound.mjs` tapes stairs, hall, platform, train, aboard and bus.

## Files and who owns them
| Part | Files |
|---|---|
| CORE | `src/transit/{index,below,floor,card,entrance,doors,lifts,riders,echo}.js`, `src/transit/kit/`, movement in `src/play/foot.js` |
| TIME | `tools/transit*.py`, `tools/transit-check.mjs`, `public/data/transit/`, `src/transit/{clock,timetable,live,live-air}.js`, `src/play/day.js`, the line on the map |
| TRAINS | `src/transit/{trains,tunnel,ride,aboard,say,country,stage}.js`, `src/transit/stock/` (`docs/TRAINS.md`) |
| BUSES | `src/transit/{buses,busride}.js`, `src/transit/bus/`, buses in `src/traffic.js`, `src/models/parada_bus.js` |
| WALK | how a walk begins and ends (`src/play/walk.js`, the menu, the first screen), `src/play/edge.js` (the city's edge), `src/play/spawn.js`, `src/play/trip.js` and `src/transit/journey.js` (go there by metro) |

`src/transit/index.js` starts the parts: each adds one line there.

Everything of this folder loads after the first ride has begun, never before: the start may not grow by more than 100 kB.

## Nothing new comes into the picture unprepared

The first drawing of a material can stop the graphics card for half a second on a computer that has never run the game. `src/firsts.js` makes each one ready in secret, one at a time, and waits while somebody jumps or does a trick (`brace()`). Whoever adds things to a scene during the game calls `await LDN.firsts.ready(object, scene)` first. What comes without it is left out of the picture until it is ready.
