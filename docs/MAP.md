# The map: the whole municipality

    B=/path/to/data/raw      # OpenStreetMap extract, Cadastre, Open Data BCN
    python -I tools/extract.py   $B/cataluna-latest.osm.pbf work/osm.pkl        # 4 minutes
    python -I tools/cadastre.py  $B/cadastre_bu_08900.zip work/cadastre.pkl
    python -I tools/outline.py   work/osm.pkl $B                                # public/data/outline.json
    python -I tools/build_map.py work/osm.pkl work/cadastre.pkl $B work/stations.json work/world   # 3 minutes
    node tools/kerb-ease.mjs work/world      # once after every build
    node tools/map-check.mjs work/world      # must end with "the map is whole"

`outline.json` is the edge of the ride area for everybody: the municipality, its harbour, 300 m of sea, and the road to Santa Creu d'Olorda. The ground goes on for 100 m beyond it. No house stands further out than that; there the horizon begins. `src/city.js` has only the box round it.

What `streets.json` has beyond the numbers the game always read, one entry for each edge unless it says otherwise:

| section | type | meaning |
|---|---|---|
| `nobike` | uint8 | 1: ring road or motorway, for cars only. Routes and errands must leave it out |
| `layer` | int16 | OpenStreetMap's layer: 0 on the ground, 1 and more on a bridge, below 0 in a cutting. Two edges that cross without a common node on different layers do not meet |
| `steps` | lines | flights of steps, not in the graph. A line climbs, where the map knows which way is up |

- Edges of rank 11 are tracks and paths: `flush` is 1, the surface is gravel, 1 to 5 m wide. No cars, lamps, signals or stop lines.
- Tunnels are left out, so a ring road ends where its tunnel or cover begins and starts again behind it.
- Trees in the woods, on the scrub and in private gardens are placed by rule (steady for each place); all others come from the city's inventory.
- Gardens: ground round houses that stand apart, up to the pavement. In Sarrià-Sant Gervasi and Pedralbes all ground between such houses that the map says nothing about.

**Logos.** `public/data/logos/<id>.webp`, 96 px, 177 companies: the icon each shows on its own site. `python3 -I tools/logos_fetch.py public/data/companies.json raw/` fetches them, `node tools/logos.mjs raw/ public/data/logos sheet.jpg` draws them small and makes a sheet to look at (throw out wrong, blank and 16 px ones by hand); `logo` in `companies.json` names the file. A company without one keeps the plain sign.
