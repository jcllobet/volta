# Three arrivals at sunrise

A film of 22.7 seconds, 1920 × 1080, 24 pictures a second, path traced in Blender. No picture comes from an image generator, and the sound is worked out by formula from where train and camera are. Two shots for each place:

| Place | Shots | Train |
|---|---|---|
| Montcada, beside the Besòs | `bank`, `flight` | AVE, series 103 |
| Peu del Funicular, and the hill above Sarrià | `station`, `hillside` | FGC, series 113 |
| Estació de França | `arrive`, `beside` | Rodalies, Civia 465 |

`tools/film/arrivals/cut.json` holds the cut: which frames of each shot, samples, and how loud its train is.

## Make it again
Use Blender 5, `uv` and `ffmpeg` on a Mac with a GPU. The film needs local inputs that do not ship with the game. Keep them and the rendered frames under `work/`.

Generate the lettering first: `uv run --no-project --with fonttools,svgelements,pillow,numpy python tools/trains/marks_make.py`. This writes `work/trains/marks.json` from local fonts. The default is plain text. For authorised artwork only, pass a directory containing `renfe_ave.svg` or `fgc.svg`. Do not commit the fonts, artwork or generated outlines.

1. The trains: `blender -b --factory-startup -P tools/trains/make.py -- s103 work/trains/s103.blend`, the same for `fgc113` and `civia`.
2. Plants and surfaces: `python3 -I tools/film/arrivals/fetch.py work/arrivals/assets`. The sky: `sky.py`. The people: textures of Microsoft Rocketbox in `work/arrivals/people/<name>/`, the GLB files in `work/arrivals/rocketbox/` or the directory set by `ROCKETBOX`.
3. A place: `scan.py`, then `town.py`. Each file says at its top what it needs. The sites are `montcada.json`, `sarria.json` and `franca.json`; the tiles of the laser scan are those under their boxes. Put the local track extracts in `work/arrivals/sarria/track.json` and `work/arrivals/montcada/track.json`. Coordinates are `[easting, northing]` in EPSG:25831. Sarrià needs two polylines, `one` and `two`. Montcada needs two southbound polylines in `tracks`, a `[distance from tunnel mouth, elevation]` profile in `height`, the `river` polyline and its matching `river_height` values, `pylons` as points and `cables` as polylines. Distances and elevations are in metres.
4. Sounds of the game: `node tools/film/game_sounds.mjs work/arrivals/game blackbird0 blackbird1 blackbird2 blackbird3 sparrow gull0 gull1`.
5. The film: `python3 tools/film/arrivals/film.py`. It keeps the frames it finds, so it can be stopped and started. `--only bank --size 640x360 --spp 20` is a quick look at one shot.

One picture: `blender -b --factory-startup -P tools/film/arrivals/franca.py -- beside work/arrivals/test 60 --size 1280x720 --spp 48`, then `grade.py`, which adds sky, haze, glow, tone and grain.

## Things to know
- Trains keep to the right. Track 2 leads to Barcelona on both lines, track 1 away from it (`railway:preferred_direction` in OpenStreetMap): `west` in `montcada.py` and `two` in `sarria.py` are track 2.
- Run Blender and the game separately. A concurrent render can cause the browser to lose its graphics context.
- Shots in the open are drawn without sky and with their distance, and `grade.py` lays sky and haze. Under a roof the sky stays in the picture: behind glass and hair the cover of a pixel is noisy.
- Houses within 260 m of the camera of `hillside` have real windows and balconies (`facade.py`); all others are painted.
- The pits, platforms and furniture of Peu del Funicular are built after photographs, not surveyed.

## In the game
`tools/trains/game.py` builds the [FGC 113 and 114 cab](TRAINS.md) without Blender, film inputs or lettering. The [stationary trains at Barcelona Sants](TRANSIT.md#barcelona-sants) have their own walkable interiors. The film does not add intercity services.

## Credits
- Laser scan and its colours: LiDAR Territorial, Institut Cartogràfic i Geològic de Catalunya, CC BY 4.0.
- Local house outlines, tracks, river and power lines: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
- Sky "The Sky Is On Fire" by Greg Zaal and Rico Cilliers, plants and surfaces: Poly Haven, CC0.
- People: Microsoft Rocketbox avatar library, MIT licence (`docs/licences/rocketbox-MIT.txt`).
