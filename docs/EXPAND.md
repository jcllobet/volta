# Beyond the edge: building another square

The city ends at the line in `public/data/outline.json`: the municipality, its harbour and 300 m of sea. Whoever walks, rides or flies over it, or comes up from a station beyond it, sees a card (`src/play/edge.js`) with the name of the town and a prompt for a coding agent, made for that very square (`src/play/expand.js`). This page says the same for people. **Whoever changes a step here changes it there.**

A square is 1024 m wide, two by two cells of `docs/WINDOW.md`, and touches the city. The map is one graph, so the tools work out the whole city again, not only the square: about a quarter of an hour of computing.

## What to fetch
Into a folder `raw` that git does not see. Downloads are data: never run them.

| what | where |
|---|---|
| `cataluna-latest.osm.pbf`, 270 MB | https://download.geofabrik.de/europe/spain/cataluna-latest.osm.pbf (OpenStreetMap contributors, ODbL) |
| `cadastre_bu_08900.zip` and the same of the town | addresses in https://www.catastro.hacienda.gob.es/INSPIRE/buildings/08/ES.SDGC.bu.atom_08.xml (Dirección General del Catastro). The Cadastre numbers towns in its own way: Cornellà is 08072 there, 08073 elsewhere. The prompt has the right one |
| `admin/`, `trees/`, `objects/`, `shops/` | Open Data BCN, CC BY 4.0: `admin/0301100100_UNITATS_ADM_POLIGONS.json`; `trees/arbrat-viari.csv`, `-zona.csv`, `-parcs.csv`; `objects/bancs.csv`, `semafors.csv`, `infraestructures-inventari-pas-vianants.csv`; `shops/cens_2024.csv` |
| `station_information.json` | the GBFS feed of Bicing |

The Cadastre's server uses a certificate of the Spanish mint (FNMT) that macOS and curl may not know. Do not switch the check off: Mozilla's list has it, `curl --cacert "$(python -m certifi)"`.

Python needs `osmium numpy scipy shapely pyproj mapbox_earcut pillow`.

## The steps

    python -I tools/outline.py add 3072 -5120 4096 -4096                       # the square, x0 z0 x1 z1. It says what the box in src/city.js must be if that is too small
    python -I tools/extract.py raw/cataluna-latest.osm.pbf work/osm.pkl        # 4 minutes
    python -I tools/cadastre.py raw/cadastre_bu_08900.zip raw/cadastre_bu_08193.zip work/cadastre.pkl
    python -I tools/build_map.py work/osm.pkl work/cadastre.pkl raw raw/station_information.json work/world   # 3 minutes
    node tools/kerb-ease.mjs work/world
    node tools/map-check.mjs work/world                                        # must end with "the map is whole"
    python -I tools/land.py raw/tiles work/world/streets.json                  # fetches the heights itself, 40 MB
    node tools/land-level.mjs
    node tools/cells.mjs work/world
    node tools/bake.mjs 6_-10 7_-10 6_-9 7_-9                                  # the new cells, then those round them

Then `docs/HORIZON.md`, "Make the data again": the horizon still has boxes where the new houses stand.

## Making it a place
- `src/district.js` gives every spot outside the 73 neighbourhoods the style of the nearest one. Look up how old and how high the houses there are; choose a style of `docs/BARCELONA.md` or add one.
- The one or two buildings everybody there would name get a model (`docs/MODELS.md`). All is made in code; photographs are for looking only.
- The city's lists of trees, benches, crossings and shops end at the municipality. Beyond it there is what OpenStreetMap knows.

## Checking
Walk, ride and fly over the old edge at three places: no seam, no step, streets go on, names are right. Then

    node tools/cells-check.mjs work/world
    node tools/window-test.mjs
    npm run build && node tools/smoke.mjs

and compare five spots with photographs. Say in the pull request which square it is, which data with date and licence, what you checked and what is weak, with two pictures from eye height and one from the air.

`REPO_URL=https://github.com/you/barcelona npm run build` puts "Open the repository" on the card.

`public/data/beyond.json` has the towns round the city: `tools/beyond.py`.

## What has been tried
On 25 December 2026 all steps but the horizon were run for the square x 3072 to 4096, z -5120 to -4096: Sant Adrià de Besòs beyond the Rambla de Guipúscoa, with the river. On an M-series Mac with 12 processes: OpenStreetMap 4 min, Cadastre 25 s, map 3.5 min, heights 2.7 min at one picture a second, cells 1 s, the nine cells of `bake.mjs` 20 s. `map-check` and `cells-check` were content; halls, blocks, shops, lamps and the river park stood; a walker crossed the old edge in three streets without a seam and without the card. It is not part of the game: nobody has yet given it styles, landmarks and a horizon.

What went wrong on the way, and is mended in the tools: the coast was cut exactly at the frame, missed it by a hair, and the whole land counted as sea, seen as `198 tiles failed`; `cadastre.py` took one town only.

What still needs a hand: the drawn map (M) shows houses and gardens from `gpsmap.json` (`docs/GPS.md`, Data); the grid of `districts.json` ends at x 4960; `land.py` asks six pictures at a time, `ThreadPoolExecutor(1)` is kinder.
