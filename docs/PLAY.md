# The game on top of the ride

Everything is in `src/play/`. `src/main.js` makes one `Play` (index.js), calls `before()` ahead of the bike, `step(dt, clock)` after it and `frame(dt, seen)` once a picture. Nothing in `src/bike.js` is changed: `tricks.js` wraps `bike.update`, `bike.camera`, `bike.place`, `feel.frame` and `traffic.hit`, and hands the ride back whenever both wheels are down.

| File | What |
|---|---|
| `tricks.js` | The bike on one wheel, in the air, on an edge, on its side. One method for each: ground, air, wheelie, stoppie, grind, castell, down |
| `poses.js` | The body in each trick, from outside (`poser`, called by `hero.js`) and through her own eyes (`Own`) |
| `course.js`, `spots.js` | Kerbs, benches, and what was set down by hand: 34 ramps, ledges and steps, 14 gaps, 11 runs (five in Sants, Gràcia, Sant Andreu, Carmel and at the Fòrum). Walls and paving are known only where cells stand, so each is settled when the rider comes near. `streets.height` knows them |
| `score.js`, `fare.js` | Sums without pictures. `node tools/play/check.mjs` tests them |
| `deeds.js`, `heat.js` | Points of the city, and the Guardia Urbana |
| `runs.js`, `dares.js`, `lesson.js`, `gaps.js` | Goals. All of them count through `Play.count(what, n, max)` |
| `day.js` | The light: it follows the city's one clock (`src/transit/clock.js`) and the true sun of the day. `DAY.speed`: only for the hire and its meter 1 second is 30 |
| `bus.js` | Events between this and the street (react, honk, thieves). Not ours: see the list at its top |

## Walking, the edge, and where to
| File | What |
|---|---|
| `walk.js` | Walking as its own way to be in the city, beside bike and pigeon (the switch at the bottom right, `Z`, the first screen). It wraps `foot.js`, which says how she moves: mouse, seats, ways round posts, passers-by, steps by what is underfoot, four small lessons. `go('walk' / 'bike' / 'pigeon')`, `free`: no hire runs |
| `trip.js` | Metro, FGC and bus on the maps, and the guide along a journey. The journey itself is worked out by `src/transit/journey.js` (rounds over the real timetable, a few milliseconds at a time) |
| `edge.js`, `expand.js` | The card at the edge of what is built, and the prompt for the next square: `docs/EXPAND.md` |
| `spawn.js`, `spawn-places.js` | Where to start: twelve places with pictures from the game, a search, any point of the map |

Her bike is sunk below the street during a walk, not hidden: its lamp is one of the scene's lights, and one light less makes every material new (35 s).

`node tools/play/robot.mjs tools/play/<script>`: `walk.mjs` the three ways and seats, `stroll.mjs` long walks along real ways (stuck? smooth?), `edge.mjs` card, prompt, chooser, `edges.mjs` the edge by bike, pigeon and from a station, `trip.mjs` a journey, `spawn-shots.mjs` draws the pictures again. `node tools/play/first-screen.mjs walk`; `node tools/transit/journey.mjs` checks journeys against the timetable.

## Rules of the points
Value of a chain = sum of its tricks x how many. Banked .42 s after both wheels are down and nothing else has begun; lost in a fall. The same trick again gives three quarters, never under a fifth. 5,000 points fill the special bar.

## Tariff
Bicing, electric bike, flat rate since 16 January 2026 (bicing.barcelona/tarifes, seen 25 December 2026). Read as: 0.40 for the first half hour as a whole, 1.04 for each further half hour that has begun up to two hours, 5.75 for each hour that has begun after that. So 29 min 0.40, 31 min 1.44, 95 min 3.52, 130 min 9.27.

## Tests
`node tools/play/check.mjs` does the sums without a browser. `node tools/play/robot.mjs <script>` plays the real game with key events and saves pictures and films under `work/tricks/`:
`lesson.mjs` the six steps with keys alone, `tricks.mjs` every trick, `body.mjs` through her own eyes, falls into walls, walking back, `ramps.mjs` all that was set down, `run.mjs` two minutes at the MACBA, `reach.mjs` can everything in a run be ridden to, `hire.mjs` bill, police, the day, `pad.mjs` a gamepad, a dare, milliseconds.
