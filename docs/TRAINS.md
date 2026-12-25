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

## A series
`stock/facts.js` has a page for each: length and number of cars, where the doors are, windows, colours, seats, the shape of the face. `car.js` builds a car from it, `fronts.js` the driver's end, `signs.js` the lettering, screens and the map over the doors, `paint.js` the light. `ON` says which series serve a line and how often each is met; `seriesOf(line, run)` gives the same answer on every computer.

A new series is a new page in `SERIES` and its name in `ON`. Look at it on the stand: `node tools/transit/trains.mjs 9000 out`, `in`, or a camera of your own `"3,2.6,-6 > 0,2,6 @55"`.

- One car is one mesh for its body, one for panes, one for lettering, one for screens; all cars of a kind in a train are drawn together. Doors, bends of the gangway and lamps are moved in the shader.
- Panes are drawn in one pass (`forceSinglePass`): in two, three.js turns `gl_FrontFacing` round, and from inside one would see the platform's reflection instead of the car's.
- `side`: 1 right, -1 left, 2 both. A station whose `layout` is `both` opens both sides.

## Tubes and rails
A tube follows the rails of `track.json`. A station may lay its rails more exactly: it moves the points of `track(i)` before anything is built, sets `settled` on the track, and `stub = { station, ends: [{ x, y, z }, { x, y, z }] }` if it builds the first metres of its tunnels itself; the tube then begins there (`special/urquinaona/rails.js`). Trains, tube and platform must always read the same rails: when they did not, a wall of the tunnel stood in the train.

## The open country
Drawn only while her own track is in the open, in the world below, under the street's sky and with its light. Squares of 512 m, fine beside the track and coarse far away; what a square looks like never depends on where she is, so nothing changes while she looks.
- True: the way and height of the track, the ground wherever the city's grid of heights reaches (to about Sant Cugat and Sant Boi).
- Made up: the hills beyond that grid, and everywhere the fields, woods and houses.
- For a true one: heights of the ICGC along the lines (a strip 6 km wide in steps of 16 m is about 1 MB packed for Terrassa, Sabadell, Martorell, Manresa and Igualada together, an estimate), land use from OpenStreetMap or the ICGC's map of land cover, and the outlines of buildings within 300 m of the track.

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
