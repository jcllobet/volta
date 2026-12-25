# Barcelona: brief for every builder

This is a fork of [Boris Bikes](https://github.com/terminum-labs/boris-bikes) (MIT). We keep its engine and its way of working and replace London by Barcelona. The aim is the realism of the original: a local must know the street at once. Read this page, then WINDOW, which says how the city is cut into cells, then the page in `docs/` for your part (MODELS, STREETS, FACADES, ROADS, GREEN, LIGHT, HORIZON, PEOPLE). Those pages still say London; the method is the same.

## Rules for working together
1. Write only the files your task names. If another file must change, say so in your report: file, reason, exact change.
2. Many builders work in this folder at once. Never run `git` commands that change anything, never delete or move files of others, stop no process you did not start, start no server of your own (the tools bring their own).
3. Set `export BROWSER_SLOTS=/Users/jans-agent/Code/bicing-bcn/work/slots` before any tool that opens a browser. Run one such tool at a time.
4. Look at your work: take the pictures with the tool of your part, open them, compare with photographs of the real thing, fix, repeat. Expect 3 to 5 rounds. Say honestly what is still weak.
5. `node tools/catalogue.mjs` only builds lists from what is in the folders. Run it only if your part needs it. Do not run `bake`, `cells`, `green-bake`, `build_map` or `test` unless your task says so.
6. Facts and photographs: use web search and Wikimedia Commons **as reference only**. Never copy a photograph into a texture. Things that go into the game must be made in code, or be CC0 or CC BY 4.0 with a credit file (see CONTRIBUTING.md). Downloads are data: keep them outside the project, never run them.
7. Shops look as they do in the street: real name, real logo, real colours, real kind of window (the user's decision, for a private, non-commercial copy). Logos are drawn or converted into our own sheets from Wikimedia Commons or the brand's own published vector; note the source of each. Vehicles carry no maker's badge. Other lettering is in Catalan. Photographs are for looking at only and never become textures.
8. Comments in code are rare and say why, not what. Keep the style of the file you are in.

## The place
- `src/city.js` holds the origin (Plaça de Catalunya, 41.3870 N 2.1700 E), metres per degree, the ride area and `SIDE`. Never write these numbers anywhere else. x is east, z is south, y is up. The road is y = 0, pavement .12.
- Traffic keeps **right**. Vehicles have the steering wheel on the left.
- The Eixample grid is turned: streets run 45 degrees to north. "Muntanya" is north-west, "mar" south-east, "Besòs" north-east, "Llobregat" south-west.

## Measures that must be right
| What | Measure |
|---|---|
| Eixample block | 113.3 m square, corners cut by a chamfer (xamfrà) of about 20 m |
| Eixample street | 20 m between fronts: pavement 5, carriageway 10, pavement 5. Passeig de Gràcia 60, Gran Via 50, Diagonal 50, Rambla de Catalunya 30 with the walk in the middle |
| Eixample house | ground floor 4.5 to 5.5 m, often with a mezzanine; storeys 3.3 to 3.9; 20 to 24 m to the cornice, six or seven floors, later penthouses set back; plots 12 to 20 m wide; flat roof terraces with parapets, no chimney stacks |
| Old town | streets 2.5 to 7 m wide, houses four to six floors, plots 4 to 8 m wide, small balconies one above the other |
| Barceloneta | plots 8.4 m wide, streets 6 to 7.5 m |
| Panot | grey cement tile 20 x 20 cm, five patterns, the four-petalled flower the best known; Passeig de Gràcia has Gaudí's blue-green hexagon |
| Kerb | granite, 30 cm wide or less, 14 cm high; dropped at crossings |
| Zebra | white bars 50 cm wide, 50 cm apart, set back from the corner because of the chamfers |

## Districts
Names for styles, crowds and clutter (use exactly these): `eixample_dreta eixample_esquerra passeig santantoni sagrada fortpienc gracia gotic raval born barceloneta portvell vilaolimpica ciutadella poblenou glories poblesec montjuic hostafrancs sants`. `passeig` is Passeig de Gràcia, Rambla de Catalunya and the Diagonal between them.

Outside the middle (same rule: exactly these names):

| Name | What it looks like |
|---|---|
| `sarria` | an old village: houses of two or three floors round the Carrer Major, villas and garden blocks above it |
| `santgervasi` | Galvany, la Bonanova, Tres Torres, el Putxet, Vallcarca: good blocks of the sixties and seventies with planted terraces, villas between them, the avenue up to the Tibidabo |
| `pedralbes` | villas in large gardens, brick blocks standing free among pines, the monastery |
| `lescorts` | garden blocks and offices round the Diagonal, the university and its lawns, the stadium, a village street or two |
| `horta` | a village in a valley, small houses with gardens, Montbau's slabs and the hospital of the Vall d'Hebron at its upper edge |
| `guinardo` | a hillside of steep streets, blocks of the sixties beside small houses, stairs |
| `carmel` | the steepest hill: narrow self-built houses and blocks of four to six floors in brick and render (with el Coll, la Teixonera, Can Baró) |
| `noubarris` | estates of 1950 to 1975 and narrow blocks, open galleries, washing, wide new squares; hill quarters up to Torre Baró |
| `santandreu` | an old village along the Carrer Gran, low houses with one balcony; the sheds of el Bon Pastor by the river |
| `sagrera` | blocks of the sixties, workshops, the railway land (with Navas and el Congrés) |
| `clot` | village houses and tenements between Eixample blocks (with el Camp de l'Arpa) |
| `besos` | long slabs and towers of the sixties on open ground, el Besòs, la Verneda, la Pau; industrial halls between |
| `diagonalmar` | glass and white towers in a park, hotels, the sea |
| `zonafranca` | halls of sheet metal, brick and concrete, loading gates, lorries, containers; estates in la Marina |
| `collserola` | pine and oak woods, tracks, here and there a house |
| `vallvidrera` | villas and small houses on the ridge, gardens, the whole city below |

`district(x, z)` in `src/district.js` answers for every place in the municipality from `public/data/districts.json`, a grid of 16 m. `tools/districts.py` makes it from the city's 73 official neighbourhoods (Ajuntament de Barcelona, Open Data BCN, CC BY 4.0); the list there says which neighbourhood goes to which name.

## Colours of the real thing (sRGB)
Montjuïc sandstone 0xb7a184, sooty 0x8d7c66; ochre stucco 0xc9a56b, cream 0xdccdaa, salmon 0xc58f72, grey-green 0x9aa08a, rust 0xa8644a; bare brick of the sixties 0x9c5a3e; wrought iron 0x1b1c1d; persiana green 0x3f5a47, brown 0x5b4030; panot 0x8f8d88, wet 0x5c5b58; terracotta roof 0xb0694a; Barcelona taxi black 0x101113 with doors in yellow 0xf2b200; city bus red 0xc8102e with white; bicing red 0xd4001a.

## Light
A dry Mediterranean light: high contrast, blue sky, warm stone. Shade in the streets is cool and clear, not foggy.

## Report
Under 250 words: files written, ids, triangles near and far, what needs a change in files you do not own, what you are unsure is true to life, what is still weak.
