# The trains

Every train stands where the timetable has it (`docs/TIMETABLE.md`), is of a series that runs on that line, and can be ridden from any stop to any other without a cut. Part of `docs/TRANSIT.md`.

| File | What it does |
|---|---|
| `src/transit/trains.js` | all trains near her: which are drawn, where, which doors open, what she walks on in them |
| `src/transit/ride.js` | waiting, getting on, the voice as captions, stations built ahead, the sound, `ridealong` |
| `src/transit/aboard.js` | who sits and stands in a train, gets on and off |
| `src/transit/say.js` | every sentence of the voice in Catalan; `script()` lists them for a recording |
| `src/transit/tunnel.js` | the tubes between stations |
| `src/transit/country.js` | the open country beside the FGC and the funicular of Vallvidrera |
| `src/transit/stock/` | the trains themselves |
| `tools/trains/` | the trains of the film [Three arrivals](ARRIVALS.md), and what the game takes from them |

## A series
`stock/facts.js` has a page for each: length and number of cars, where the doors are, windows, colours, seats, the shape of the face. `car.js` builds a car from it, `fronts.js` the driver's end, `signs.js` the lettering, screens and the map over the doors, `paint.js` the light. `ON` says which series serve a line and how often each is met; `seriesOf(line, run)` gives the same answer on every computer.

A new series is a new page in `SERIES` and its name in `ON`. Look at it on the stand: `node tools/transit/trains.mjs 9000 out`, `in`, or a camera of your own `"3,2.6,-6 > 0,2,6 @55"`.

- The driver's end of the 113 and 114 comes from the film: `front: 'cast'` in `facts.js`, set down by `cast.js`. After a change in `tools/trains/fgc113.py` run `uv run --no-project --with numpy,scipy python tools/trains/game.py fgc113 public/data/transit/stock/fgc113.json`. Lamps, wiper, horns and all that shines are drawn in `cast.js`. Windows can be listed one by one (`window.list`) and have a metal rim (`window.rim`).
- One car is one mesh for its body, one for panes, one for lettering, one for screens; all cars of a kind in a train are drawn together. Doors, bends of the gangway and lamps are moved in the shader.
- Panes are drawn in one pass (`forceSinglePass`): in two, three.js turns `gl_FrontFacing` round, and from inside one would see the platform's reflection instead of the car's.
- `side`: 1 right, -1 left, 2 both. A station whose `layout` is `both` opens both sides.

![FGC 113 from the same platform camera before (left) and after (right). The new cab has a lower wiper, paired lamps and a wider windscreen.](fgc-look.webp)

## Tubes and rails
A tube follows the rails of `track.json`. A station may lay its rails more exactly: it moves the points of `track(i)` before anything is built, sets `settled` on the track, and `stub = { station, ends: [{ x, y, z }, { x, y, z }] }` if it builds the first metres of its tunnels itself; the tube then begins there (`special/urquinaona/rails.js`). Trains, tube and platform must always read the same rails: when they did not, a wall of the tunnel stood in the train.

## The open country
Drawn only while her own track is in the open, in the world below, under the street's sky and with its light. Squares of 512 m, fine beside the track and coarse far away; what a square looks like never depends on where she is, so nothing changes while she looks.
- True: the way and height of the track, the ground wherever the city's grid of heights reaches (to about Sant Cugat and Sant Boi).
- Made up: the hills beyond that grid, and everywhere the fields, woods and houses.
- For a true one: heights of the ICGC along the lines (a strip 6 km wide in steps of 16 m is about 1 MB packed for Terrassa, Sabadell, Martorell, Manresa and Igualada together, an estimate), land use from OpenStreetMap or the ICGC's map of land cover, and the outlines of buildings within 300 m of the track.

## For the film
`src/transit/stage.js` puts her on a platform at a chosen second before a train comes in. From then on nothing moves by itself: the clock stands between pictures and goes on by `step()` only, so a picture may take as long as it likes.
```js
const S = await LDN.below.trains.stage({ station: 'urquinaona', line: 'L4', to: 'La Pau', series: '9000', before: 12, hour: 18 });
LDN.foot.view = 0;                          // her eyes; 1: the camera behind her
S.stand(S.doors[6], 1.5, -.35 * S.side);    // metres behind the front of the standing train, metres from the edge, radians from the way it runs (none: she faces the track)
S.camera([4, 1.1, 1.5], [40, -.6, 1.2], 38) // a camera of its own: from, at (both [behind the front, from the edge, above the platform] or { x, y, z } in true height), angle
for (let f = 0; f < 60 * 14; f++) { S.step(); keep(S.draw()); }   // 1/60 s, then the picture as a data URL; draw(null) leaves it on the canvas
S.camera(null); LDN.K.go = true; S.step(1.5); LDN.K.go = false;   // through the open door by the same key as a player
await S.ready();                            // before a cut or now and then: next stations and trains stand
S.end();
```
- `S.left` seconds until it stands (below nought: it is there), `S.open` its doors 0..1, `S.aboard`, `S.leaves - S.arrives` how long it stays (14 s at Urquinaona), `S.to(8)` back to 8 s before. `S.whole` is false if something was not built within a minute.
- The timetable is that of `day` (`'YYYYMMDD'`, else today): give one, and the same train comes every time. Which people sit in it follows from the train too.
- Seen at Urquinaona: with `before: 12` the lamps show in the tunnel at once, 8 s before it stands the front is in the hall, the doors open 1 to 2 s after it stands.
- `node tools/transit/stage.mjs 9000` (or `2100`) does the whole ride this way as an example, pictures in `work/film/stage-9000`.
- The picture is the game's own (`below.render`), at the size of the window; the print of `src/film/look.js` does not know the world below yet. Sound follows real time and has to be laid under it.

## Tests
`BROWSER_SLOTS` as for all tools. `node tools/transit/ride.mjs <run>`:
- `ride`: by keys from Urquinaona to Jaume I, `SERIES=2100` or `9000`.
- `film`: a picture a second from Urquinaona to Barceloneta: `NAME`, `SERIES`, `VIEW` (radians from the way of the train), `AT=x,z`, `CAR`; pictures in `work/film/<NAME>`.
- `leave`: from a station out of the hill: `LINE=S1 FROM=peu-del-funicular`.
- `land`: the country with and without the train: `OPEN='S1,1671'` (line, length of the open piece), `HOUR`, `MOUTH=1` beside a tunnel's mouth.
- `hitch`, `cost`: long frames, and what a frame costs. `line`: aboard on any line, `LINES=L1,L3`.

## Not yet
- The floors of the two funiculars lie as steep as the track; the real ones go up in steps. The train of Vallvidrera was made without a photograph.
- All lines have the rail for the current above; the narrow lines of the Llobregat run on the wide gauge inside tunnels.
- L10 Sud on its viaduct and the short open pieces of L1 and L5 pass through the made-up country, not through the city's own streets.
