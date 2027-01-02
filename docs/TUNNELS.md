# Tunnels

The game has 114 bores: 57 km of road below the street, 36 km of it under a roof and the rest in ramps and open trenches. The player's car, rivals, the police and the cars and vans of the traffic drive through them. Most are one-way, with another bore beside them for the other direction; eight carry traffic both ways. 50 are slip roads that leave or join another bore below the street.

**The ring roads** come from a program, `tools/bores.mjs` (see [Ring roads](#ring-roads)): Ronda de Dalt, Ronda Litoral, the Túnel de Vallvidrera and the shorter underpasses between them. 74 bores, 36 km.

![Ways into Ronda de Dalt, Ronda Litoral and the Túnel de Vallvidrera, and a slip road that leaves Ronda Litoral under the ground](tunnel-rings-look.webp)

**Fourteen tunnels were drawn by hand**, with the look or the shape of the real ones:

- **Plaça de Lesseps**, between Travessera de Dalt and Ronda del General Mitre.
- **Travessera de Dalt**, about 390 m under the rise, with its eastern mouths on Ronda del Guinardó. A slip road leaves the eastbound bore under the ground and comes up beside Carrer de Sardenya.
- **Plaça d'Espanya**, one bore of three lanes under the square, for Gran Via towards the centre only, like the real one.
- **Túnel de la Rovira**, about 1.3 km under Turó de la Rovira, between Ronda del Guinardó and el Carmel. Bus V21 goes through it.
- **Túnel de Mitre**, about 560 m under Ronda del General Mitre, between Plaça de Prat de la Riba and Carrer de les Tres Torres. A slip road leaves the bore towards Lesseps halfway and comes up at Carrer de Can Ràbia. Another leaves the western ramp in the open, passes below the street beside it and climbs along Ronda del Mig.
- **Avinguda de l'Estatut de Catalunya**, two short underpasses below Ronda de Dalt and Passeig de la Vall d'Hebron.
- **Túnel de Glòries**, both directions with three lanes each, 960 m below Plaça de les Glòries. It passes under metro line L1.
- **Carretera de Miramar**, about 100 m under the gardens of Miramar on Montjuïc, one bore for both directions.
- **Túnel de Dante**, about 200 m between Plaça de la Clota and Rambla del Carmel. One lane leaves the southbound bore for Carrer de Beatriu, and one from Carrer de les Lletres joins the northbound one. Buses 102, V21, V23 and N4 go through it.
- **Túnel de Badal**, about 2.2 km of Ronda del Mig under Gran Via de Carles III, Rambla del Brasil and Rambla de Badal. Four slip roads hang on each bore: two that leave it and two that join. Bus V3 uses it between Carles III and Rambla de Badal. It passes over metro line L5 and under L1.
- **Túnel de Maria Cristina**, about 160 m of the same ring road under Plaça de la Reina Maria Cristina and Avinguda Diagonal, just north of that one, both directions with three lanes each. A ramp leaves the way into the Túnel de Badal at Carrer de Sabino Arana, passes under the southbound road and joins the northbound bore. Metro line L3 runs 5.6 m below. In the south its ramps rise slowly and reach the street only where the side roads to and from Gran Via de Carles III split off, as in reality; from there to the Túnel de Badal the road is level with the street.
- **Plaça Cerdà**, Gran Via in both directions: below the roundabout, in an open trench up to Carrer de la Química and under that street's bridge. A slip road comes down and another climbs beside them in the same trench. Depth and width follow the LiDAR heights of the ICGC.
- **Plaça de Borràs**, the road from the Túnel de Vallvidrera to Via Augusta, with two lanes each way. It lies two storeys down: below the roundabout and below Ronda de Dalt, which shows through the opening in the roundabout.
- **Ronda Litoral at Moll de la Fusta**, about 1.8 km towards the Besòs, from Drassanes to Parc de la Barceloneta: a cover of 420 m, 590 m in an open trench along the quay, and a cover of 470 m under Pla de Palau. It has no slip roads and no bus line. The other direction runs beside it under one cover of 1.5 km and comes from the program.

What is left out, and why, is listed under [Ring roads](#ring-roads).

![Lesseps: the ways in from Ronda del General Mitre and from Travessera de Dalt, and the first of them at night](tunnel-look.webp)

![Travessera de Dalt: the ways in from Ronda del Guinardó and from Travessera de Dalt, and the first of them at night](tunnel-travessera-look.webp)

![The slip road to Carrer de Sardenya: the street and the main bore, each before and after; the lane that leaves, and the ramp at night](tunnel-slip-look.webp)

![Plaça d'Espanya: the way in and the way out, each before and after; the inside, and the way in from above](tunnel-espanya-look.webp)

![Túnel de la Rovira: the southern and the northern end, each before and after; the inside, and the southern way in at night](tunnel-rovira-look.webp)

![Túnel de Mitre: the western and the eastern end, each before and after; the fork, and the ramp to Carrer de Can Ràbia](tunnel-mitre-look.webp)

![Avinguda de l'Estatut de Catalunya: the southern and the northern end, each before and after](tunnel-estatut-look.webp)

![Túnel de Glòries: the western and the eastern end, each before and after](tunnel-glories-look.webp)

![Carretera de Miramar: the southern and the northern end, each before and after](tunnel-miramar-look.webp)

![Túnel de Dante: the northern and the southern end, the way in from Carrer de les Lletres and the lane to Carrer de Beatriu, each before and after](tunnel-dante-look.webp)

![Túnel de Badal: the northern and the southern end, the slip roads at Carrer de Conxita Supervia and the one to Gran Via de Carles III, each before and after](tunnel-badal-look.webp)

![Túnel de Maria Cristina: the southern and the northern end, the southern end from above, and the fork at Carrer de Sabino Arana, each before and after](tunnel-cristina-look.webp)

![Ronda Litoral: the way in at Drassanes, the open trench along Moll de la Fusta from the road and from the quay, and the way out at Parc de la Barceloneta, each before and after](tunnel-litoral-look.webp)

| File | What it does |
| --- | --- |
| `src/tunnel/bores.js` | The bores drawn by hand (`HAND`), from OpenStreetMap, and how long the approaches stay level. `BORES` is these and the ring roads |
| `src/tunnel/rings.js` | The bores of the ring roads. Written by `tools/bores.mjs`; do not edit it |
| `src/tunnel/find.js` | Finds the streets that end and begin at the mouths. They are `streets.shut`: nobody is put down there from the ramp on (`sunk()`). Adds one street a bore beyond `S.n`, for the traffic (`S.through`, `S.bores`) and the maps (`src/play/map-tiles.js`) |
| `src/tunnel/bore.js` | The shape in numbers: `at(s, off)`, `find(x, z)`, `floor(s)`. No three.js |
| `src/tunnel/cut.js` | Cuts the ramps out of ground, kerbs and paint; `isOpen(x, z)` |
| `src/tunnel/median.js` | The sunken strip between two ramps that share one cutting, and how far trees and lamps go down with it (`sunk` in `cut.js`) |
| `src/tunnel/build.js` | Draws ramps, walls, roof and lamps. The light inside is worked out once |
| `src/tunnel/level.js` | `apart(a, b)`: do two things on one spot of the map lie at different heights? Only what shares a bore can meet: a bore and its slip roads, or two slip roads of one bore (`related()` in `bore.js`) |
| `src/tunnel/index.js` | Which bore the car is in, and what follows for road height, walls, camera and rain |

**Two roads over each other.** The simulation is flat and knows one road for each x, z. So a car is either in the street or in a bore (`tunnels.on`), and it changes only at a mouth. In a bore `Under.height` returns the bore's road, which lies below the flat town, and only the bore's walls count. Over the roof a car stays in the street.

**Who meets whom.** Everything in a bore or on its ramp has `bore`, and `below` as soon as the street above is out of reach. Whatever compares places on the map asks `apart()` first: vehicles, the player, cars knocked loose. Drivers use `ridersFor(v)` to see only riders on their own level. Pedestrians ignore vehicles below the street.

**Traffic.** Cars and vans turn in like into any street; lorries and bicycles do not. Few would, so up to four a bore, or one for every 170 m of a long one, also start under the roof (`place()`): near the player, but while she is in that bore at least 300 m from her.

**Buses** stay in the street, except the lines in `buses` of an entry in `BORES` and those whose line in the timetable leads through a tunnel where the map has no street (`Way.mend()` in `src/transit/bus/way.js`): 21, V7 and N13. Where a street that a bus used now lies at the bottom of a trench, it takes the streets beside it. Where their street leads into a tunnel, they pass beside its ramp (`beside` in `src/transit/bus/way.js`), and over its roof they go on as before. The timetable gives such a line no street under the hill, so `Way.under()` in `src/transit/bus/way.js` leads it through the bore. The stops behind it come nearer by as much as the way gets shorter. A line that comes in by one slip road and leaves by another of the same bore, as V3 does at the Túnel de Badal, has an entry in `LINKS`: it gets a street of its own along both (`link()` in `find.js`), for which nothing is built and which no other traffic takes. She can ride along: her eye then goes by the land over the bus (`car.land`).

**Slip roads.** An entry in `BORES` with `from: '<id>'` is a road that leaves that bore, one with `into: '<id>'` a road that joins it. `way` is only its own part. The bore it hangs on has to stand before it in the list, and can be a slip road itself. An entry with both, as the ramp at Carrer de Sabino Arana, leads from one bore into another and has no ramp of its own. `forks` holds one end or both of them.

- Its line runs on through the main bore to that one's mouth. So it is a whole bore for the traffic, with one street from mouth to mouth, and a driver picks it at the mouth: for a way out only from the lane beside it.
- Over the last 60 m before the fork (`taper`, if a tunnel is too short for that; two numbers for two forks) it moves over, and the road grows a lane there. `rim` is where its outer wall parts from the main bore, `nose` where the inner one does and the two walls meet. Between them the main bore has a gap in its wall (`gaps`, `runs()`), and only what lies outside the main bore is drawn of the slip road (`span()`).
- Where the map has the slip road too near for two walls, it moves a little away (`#beside()`).
- Up to `nose` both roads lie at one height, and 10 m on the slip road has its own (`joined()`).
- A bore knows the walls of all it is `related()` to (`kin`, `inside`), as far as they stand beside it at its height, so a car can change from one to the other anywhere before the nose (`Tunnels.#where()`). The ramp at Carrer de Sabino Arana and the southbound Túnel de Badal both hang on the same slip road but not on one another, so a car in the ramp does not brake for one in the street it passes under.
- The fork can lie under a roof, on a ramp or in an open trench. In the open a low wall stands between both roads from the nose on, as high as the higher one needs (`median.js`).
- `crossing` marks one whose ramp begins or ends at a crossing instead of in a street.

**Open trenches.** `open` lists the stretches of a bore that lie open between two roofs, `deep` the most metres its road may lie below the street. Where a street beside a trench lies nearer than the wall, its edge juts out over the road, as on the real Ronda de Dalt (`overhang.js`). Between two directions that share a trench lies a strip, with palms if it is wide enough and the entry does not say `bare`. `trench` of an entry drawn by hand says how its open stretch is clad.

**One road in several bores.** Where slip roads join or leave a road that stays below the ground, the road is cut there. `after` names the bore before it, `low` the heights at which it goes on at its two ends; `null` is an end at the street. So every piece runs from junction to junction, and traffic and route guidance can enter at one and leave at the next. A car changes from one piece to the next without coming up (`Tunnels.#beyond()`). `narrow` makes a piece as narrow as its neighbour towards its end.

**Both ways.** An entry with `both` is one bore for the two directions. It hangs between two-way streets, which may be drawn either way on the map. Its extra street is two-way too, so the traffic turns in from either end and keeps to the right of the painted band (`BAND` in `bore.js`) or line in the middle. With three lanes the middle one stays free.

**Straight into a hill.** At Miramar the road hardly goes down: the land rises 11 m over it. So the roof begins only where the hill is high enough, about 20 m further in than in reality at each end. Nothing of the woods grows within 8 m of a cutting, because their undergrowth is drawn from 2.5 m below the ground and would hang through a thin roof.

**Under houses.** The walls of a house go down at least a metre into the ground, and further on a slope. Over a bore that would hang into the road, as at the northern end of the Túnel de Dante, so a house for which `hollow()` in `cut.js` says so ends just below the ground (`LIFT` in `src/buildings.js`), and no window or ledge of it hangs there either.

**Under a pond.** A pond is drawn level with its lowest bank, so on a slope its upper end lies deep. Over the northern end of the Túnel de Badal that would hang through the roof. Where `pierced()` in `cut.js` says so, the water follows the ground instead, and its bank ends just below it (`level()` in `src/ground.js`).

**Under the sea.** The far view draws the sea in coarse pieces that reach under the quays, where Ronda Litoral lies lower than the water. `drain()` in `cut.js` takes it out over every bore that is that low.

**Light.** Lamps and daylight are baked. The player's headlamp is added in the shader (`beam()` in `build.js`) with the sums three.js uses for a SpotLight, so that it goes on through the mouth.

**Under a hill.** Heights in the game count from the land, and over Turó de la Rovira that rises 140 m while the road stays nearly level. So a car's wheels, springs and camera are moved by as much as the land over them changes (`CarBody.carry()`, `Under.land()`), and `Crowd.pose()` in `src/kit.js` leaves out the slope of the land for whatever has `bore`: its `pitch` and `roll` are true ones. A bore longer than 600 m is drawn in parts, and those in the middle only while the player is in it or in a slip road of it; from outside a dark end stands for them.

**Look.** Without `looks` a ramp is plain concrete. At Travessera de Dalt it follows the real one: both directions in one cutting with palms on the strip between them, brown panels with a rust-red edge in the west, green panels with a pale parapet in the east, rust-coloured walls inside. At Lesseps a grey steel deck crosses the cutting aslant on a pillar, over nearly black panels that end in steps. Its slip road comes up between walls of smooth grey concrete. At Plaça d'Espanya the walls are padded in black under panes of green glass, with stone blocks beside the openings, kerbs along the road, and pale walls under amber lamps inside. At the southern end of the Túnel de la Rovira there are two round openings with brown rims in a cream wall, with green slats on one side and grass between the ramps; at the northern end two square ones between walls of rough stone. The Túnel de Mitre has bare concrete walls in the west, bricks over pale concrete in the east, and a low wall with a rail between the two directions; its slip road comes up under slats on posts. At Avinguda de l'Estatut de Catalunya the real street runs between grass banks under a bridge on pillars; in the game the land there is flat, so it goes down between plain walls. At Glòries the walls are concrete with a band of perforated metal sheets, after the western end; the eastern end was behind roadworks in Street View and has the same walls. `under` names what a bore passes below: there its roof stays below the track of L1. `above` names what it passes over. A street that begins on a ramp beside the main one, such as the exit lane at the eastern end, shares the ramp. Carretera de Miramar has a low flat arch in concrete (`spring`: how high the arch begins), walls under a creeper, and a hatched band between the directions. The Túnel de Dante has bricks beside pale concrete in the north, plain walls with planted ground between the ramps in the south, and rough stone along its two branches. The Túnel de Badal has rusty steel sheets and palms between the directions in the north, plain concrete in the south, and concrete under a rusty steel parapet along most of its slip roads. At Plaça de la Reina Maria Cristina both directions lie in one wide cutting of smooth concrete with a heavy edge, pavement and palms between them in the south, green in the north, and amber lamps inside; the real side walls stand further back, under an overhanging slab. The Ronda Litoral has grey concrete at Drassanes, and along Moll de la Fusta stone with arches under a rust-red edge on the town side and steps of stone on the quay side; after Pla de Palau it comes up between bricks. `LOOKS` and `LINING` in `build.js` say how each is clad.

**Roadworks** of the register that lie over a ramp are left out (`src/worksites/index.js`).

**Width.** `half`, `kerb` and `lanes` of an entry in `BORES` make a bore wider than the usual 6.6 m. Cars, the player's too, keep to the road between the kerbs (`drive`). OpenStreetMap gives 7 m for Plaça d'Espanya, but there are three marked lanes; 8.4 m between the kerbs is as much as fits between the streets beside the ramps.

**Side by side.** OpenStreetMap draws the two bores of the Túnel de Mitre closer together than they are wide, so in `BORES` each line is moved aside by up to 2 m under the ground. `aside` moves a ramp sideways, away from a street whose cars would otherwise touch its parapet.

**Shape.** The road is a string pulled tight between both streets and held down wherever a roof must fit. The steepest ramps have 21 and 20 %, on the two slip roads of the Túnel de Badal at Carrer de Conxita Supervia, 19 %, on the way in from Carrer de les Lletres, and 18 % at Avinguda de l'Estatut de Catalunya, where a junction leaves 22 m for it. Most have less than 10 %. `level` says over how many metres a ramp begins level (4 without it), as one number or as one for each end. Clear height is 4.1 m; the earth and slab above are at least .49 m thick. Depth, slope and width are estimates: OpenStreetMap gives only the line, the lanes and the height limit. Along Moll de la Fusta the road lies 5.1 m down; the 5 m terrain of the ICGC has the real one 5.2 to 5.3 m below the ground at both mouths.

**Getting out** inside puts driver and car up in the nearest street. **R** puts the car back in the middle of its bore.

**Route guidance, rivals and police** use the tunnels. The maps draw them pale and broken. Inside, the name and the speed limit on the screen are those of the tunnel, not of the street above. In the modes `car` and `siren` of `src/play/ways.js` a way may lead through one (`deep`), and it ends in one only if the question says so (`under`), because tunnels lie under other streets; `racingLine()` then notes the bore at each place. A police car follows into a tunnel, but it sees only who is in the same one, and nobody new joins the chase there.

**Not there yet:** self-drive does not use the tunnels. Bicycles are stopped at the ramps, and walkers turn round there, as at the real ones.

**Another tunnel** by hand needs an entry in `HAND` whose ends meet streets on the map. The fields are at the top of `src/tunnel/bores.js`, and those that came with the ring roads below. `SPARE` in `src/streets.js` has room for 160 bores and links; 116 are taken.

| Field | What it says |
| --- | --- |
| `above` | What the bore passes over: within `wide` metres of `x`, `z` its road stays above the height `high` |
| `open`, `dip`, `deep` | The stretches between two roofs that lie in the open, as `[from, to]` in metres; over how many metres the ramps go down and up; how far below the street the road lies at most |
| `trench` | How the open stretch of one with `looks` is clad: `look` (`LOOKS` in `build.js`); `bank`, how many metres its right side leans back in steps of stone, from `ease[0]` metres behind the first roof to `ease[1]` before the next |
| `shift` | `[[s, metres], …]`: how far the line is moved to the right at some places, evenly in between |
| `speed` | Its speed limit, if not that of the street before it |
| `round` | How often the line is smoothed, if not `SIZE.round` |
| `over` | The middles of streets above it that lead nowhere now |
| `hold` | For how many metres more a slip road runs on beside its main bore, so that another can join it before |
| `crossing` | `[1, 0]`: its ramp begins at a crossing, `[0, 1]`: it ends at one |
| `bare` | No palms on the strip beside it |

## Ring roads

    node tools/bores.mjs <osm.json>            # writes src/tunnel/rings.js
    node tools/bores.mjs <osm.json> --report   # lists every bore, what is in the way of its ramps, and what is left out

`osm.json` is the answer of the [Overpass API](https://overpass-api.de) to this question (© OpenStreetMap contributors, ODbL; asked in January 2027):

    [out:json][timeout:120];
    area["name"="Barcelona"]["admin_level"="8"]["boundary"="administrative"]->.a;
    (
      way(area.a)["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link|service)$"]["tunnel"];
      way(area.a)["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link)$"]["covered"];
      way(area.a)["highway"~"^(motorway|trunk|motorway_link|trunk_link|primary|primary_link)$"];
    );
    out body geom;

- **In this order:** streets in tunnels become runs; each run gets the widest bore that fits; slip roads join their main bore, and then those that part from another slip road; a ramp that a twin leaves begins as early as it can; at last the trenches open, at the same places in both directions.
- **Ramps.** OpenStreetMap says where the roof is, not where the road goes down. The program lays a ramp of up to 76 m on the street before the roof and behind it, and moves it until it stands in no other street.
- **Ronda de Dalt stays down.** From l'Hospitalet to Vall d'Hebron the real road lies 4 to 13 m below the street all along (LiDAR of the ICGC), and nowhere comes up between two covers. So it does here, for 5.8 km each way, with its nine junctions in the trench (`SUNKEN`, `split()`). Ronda Litoral comes up between its covers here, except along Moll de la Fusta, while the real one stays in walled cuttings for most of the way from the Fòrum to Drassanes ([#294](https://github.com/jcllobet/volta/issues/294)).
- **Bridges.** Where a street or a path crosses an open trench it gets a roof as wide as itself. Both directions open at the same places.
- **Side by side** the bores get narrower or move apart until their walls no longer touch. Where two cross, one goes below the other, or over it if that one lies deep enough.
- **Main roads come first.** Slip roads and small links are added only where they fit. Two that part from one street share its ramp (`twin`), and so do two that share a street at a crossing (`CROSSINGS`).

28 tunnels are left out, 2.0 km. None of them is on the list of tunnels worth building (issue #281):

- Seven end outside the map, among them the last 400 m of Ronda Litoral towards Sant Adrià.
- Short links in the junctions at the edge of the city (Trinitat, the motorway C-58, Gran Via near Rambla de Prim), where the game has all roads on one level, and two in the harbour have no room for a ramp.
- Some are a few metres under a house, and one in the harbour would lie under water.

Service tunnels and passages through houses are never asked for.

## Checks

    node --test tools/drive/tunnel.test.mjs            # every bore hangs in the streets, and a roof fits over it
    node tools/drive/streets.mjs <url> [part] [of]     # can a car get through every street of the city, and a bike through the rest?

The second looks for a gap as wide as a car from one end of each street to the other; what a car knocks over does not count, and a bike may use the pavement. It writes `work/streets/blocked-<part>.json` and ends with 1 if a street is blocked. It goes through the whole city and needs about ten minutes, or four at once with parts 0 to 3 of 4. Streets that remain too tight for a car are lanes of the old town under 3.2 m.
