# Roads, pavements and water

`src/ground.js` cuts the map into road, paving, grass and river walls. `src/road/` dresses the streets of Barcelona. `main.js` makes one `Roads` at load and leaves it on `ground.road`.

| File | What it does |
| --- | --- |
| `road/index.js` | `Roads`: puts the parts together and tells the tyres what the nearest street is made of (`streets.wear`) |
| `road/map.js` | `styles()` picks paving, road and age for every street. `RoadMap` draws two pictures from above that follow the rider: which street this is (`tStreet`) and what wears it (`tWear`: kerbs, trees, crossings, drains) |
| `road/stone.js` | bare rock (york, slab, plank), blocks, setts, granite, two kinds of blacktop and dirt, drawn once by the graphics card at load |
| `road/shade.js` | the shaders: asphalt, paving, kerbs, paint, decals, rain and its reflections |
| `road/parallax.js` | the view ray and height search for parallax occlusion mapping |
| `road/kerb.js` | granite kerbs, and the dropped kerbs at crossings |
| `road/ride.js` | wheel heights along those kerbs and ramps, and where the front tyre crosses a kerb |
| `road/paint.js` | all line markings, worked out from the street graph |
| `road/decals.js` | small flat things: ironwork, words, stains, leaves |
| `road/water.js` | the sea, the harbour, rivers, ponds, foam |
| `road/reflection.js` | the mirror picture that the water reads, see [LIGHT](LIGHT.md#the-mirror-of-the-water) |

`tools/kerb-ease.mjs` has been run over the map's `ground.json` before it was cut into cells: where a street changes its width the map made the kerb jump sideways by half a metre to two metres in one step; about 4,800 such steps are now tapers of roughly 1 in 4, in road, paving, kerb and yellow lines alike. Some 1,000 steps are left where the triangles would have folded or something stands beside the kerb. Run it again after `tools/build_map.py`, before the bakes.

Road is y = 0, paving is y = .12. Camber is shading only. At crossings the tyres follow the slope of a dropped kerb. Elsewhere the front tyre has to cross the drawn line, not just change cells on the half-metre surface map. Two samples 65 cm either side tell which way is up.

Try Carrer del Doctor Dou (41.3827, 2.1684) and Carrer dels Àngels nearby. The setts on Doctor Dou rattle the basket and carry through to the rider’s eyes. Standing on the pedals softens the ride. On asphalt the tyres run quietly.

Slabs are not in the pictures of `stone.js`: `flag()` in `shade.js` lays them one by one, and each takes its own piece of bare rock and its own shade (`shade1()`), so nothing repeats. Change course heights and stone lengths there.

## Relief close to the camera

On High and Ultra the road and pavement shaders trace the view into the surface. The first ridge that the ray meets hides the part behind it. Each search takes at most 4, 8 or 12 steps, depending on the depth range. It halves the interval around the first crossing and interpolates the hit. Colour, slope and roughness use that hit with the original pixel footprint, so a change of depth does not select a different mip level.

`tStone` alpha × 25 mm gives the height of square panots, hexagons, setts, bare stone and the two road asphalts. Slab joints have a separate 6 mm bevel. Gaudí’s carving uses the blue channel of `tGaudi`. The effect fades near seams, in wet weather and at grazing angles. It stops at 9 m or a pixel footprint of 18 mm. Low and Medium use the original texture coordinates. Neither the mesh nor the ride changes.

## Barcelona panots

A panot is a patterned cement paving tile. These coordinates point to **game pavement**, not surveyed individual tiles. The sources identify a street, corner or project. The exact patches are approximations. The [nine designs in Panot](https://panot.albertglosada.com/) include five historic square patterns, two hexagons, the Diagonal leaf and tactile ribs.

| Where to look | Pattern | Game latitude, longitude |
| --- | --- | --- |
| [Aribau at Diputació](https://totbarcelona.cat/societat/unic-punt-barcelona-ajunten-quatre-panots-diferents-2-244310/) | Flower, four pads, four circles and concentric rings together | 41.386559, 2.161607 |
| [Dos de Maig between Indústria and Còrsega](https://rocaalbino.cat/Barcelona/Panots.html) | Calavera (four circles around a curved diamond) | 41.410924, 2.176791 |
| [Independència at Còrsega](https://rocaalbino.cat/Barcelona/Panots.html) | Concentric rings | 41.411122, 2.179134 |
| Fontanella | Flower, a historical placement from the reference | 41.387630, 2.171925 |
| [Passeig de Gràcia](https://www.escofet.com/producto/gaudi/), including its side lanes | Gaudí marine hexagons | 41.391907, 2.164931 |
| [Diagonal between Francesc Macià and Passeig de Gràcia](https://www.bimsa.cat/actuacio/obres-de-reforma-de-lavinguda-diagonal-tram-francesc-macia-pg-de-gracia/) | [Plane leaves](https://www.bimsa.cat/noticia/installacio-del-nou-panot-a-lavinguda-diagonal/) across adjacent tiles | 41.392925, 2.145598 |
| [Glòries shopping centre](https://www.escofet.com/producto/poblenou/), Plaça de l’Óssa Menor | Poblenou hexagons, not the whole neighbourhood | 41.405206, 2.191102 |
| Wide pavements at crossings | Tactile ribs leading to the dropped kerb | Set by the crossing layout |

Elsewhere `styles()` in `src/road/map.js` estimates the pattern by street and district. It favours flowers in the Eixample and [four pads elsewhere](https://beteve.cat/societat/el-panot-de-flor-laposta-de-lajuntament-per-a-la-ciutat/). These weights are not census data. `src/road/shade.js` selects local patches by tile centre. `src/road/stone.js` bakes the square designs in eight rows. The two hexagons share one texture layer, each with six rows and a half-row margin on each side.

Switch from Dry to Rain while moving. The shower reaches groups of tiles at different times. Grooves and low tiles collect water first. Paving under trees stays less shiny. Patches stay fixed to the street, not the camera. The rain builds up over about seven seconds and the paving dries over eighteen. Drop ripples stop with the rain. **After rain** holds surface water at 45% without falling drops or an overcast sky. The road retains more water in the wheel tracks and gutter than on the crown. Paint, kerbs and tyre sounds follow the wet surface. **Dry** lets it drain. `Sky.set` sets both states immediately for loading and fixed shots.

`firstDrop()` in `src/road/stone.js` bakes the arrival time of overlapping drops into the unused alpha channel of the dirt normal layer. During soaking and drying, `src/road/shade.js` samples it once near the camera. It combines that time with the existing world noise, tile height and tree cover. No tile state needs to travel with the rider.

## Add one kind of decal

1. Make one file, `src/road/decals/<id>.js`, which exports `kind` (or `kinds`, a list).
2. Run `node tools/catalogue.mjs`. It writes `src/road/decals/index.js`; never edit that by hand. Files starting with `_` are helpers and are skipped. The tool also reports on models: lines saying MISSING scan file only mean the raw downloads are not on this machine. Success is the last line, `5 decal files` (one more than before).
3. Look, from the saddle: make the folder `work/v`, then `node work/look.mjs name "lat,lon,yaw,morning,0"` writes `work/v/name0.png`. `yaw` there is in degrees. For kinds you place yourself, `node work/kinds.mjs name "your_kind:3,morning,0"` finds the third one on the map and photographs it.

```js
import { grain } from './_draw.js';
export const kind = {
  id: 'paint_spill', size: [.9, .6],            // metres along, metres across
  rough: .7, metal: 0, order: 1, far: 60,       // order 0 lies lowest, 3 on top; far: metres at which it is dropped
  scatter: { on: 'lane', every: 160, chance: .3, turn: 'any', size: [.6, 1.4] },
  draw(c, w, h, rnd) { c.fillStyle = 'rgba(205,200,188,.8)'; c.beginPath(); c.ellipse(w / 2, h / 2, w * .4, h * .3, .3, 0, 6.3); c.fill(); grain(c, w, h, rnd, 300); },
};
```

`draw` gets a clear 256 x 256 canvas. The top of the picture points along the yaw. Use `rnd()`, never `Math.random`. Leave a clear edge of a few pixels. Its left to right is the width, so on a long thin decal text must be drawn squeezed; `words()` in `_draw.js` does that.

| Field | Meaning |
| --- | --- |
| `relief(c, w, h, rnd)` | optional height picture: black low, white high. `depth` is metres from black to white |
| `paint: true`, `tint` | road paint: only the alpha of the drawing counts, colour is `tint` (0 to 255), and it wears like the lines |
| `tile: [along, across]` | repeat the picture every so many metres, for things laid at different sizes (blistered paving) |
| `scatter.on` | `'lane'`, `'gutter'`, `'paving'` or `'tree'`. Leave `scatter` out if you place it yourself |
| `scatter.every`, `chance` | metres between tries, and how many tries succeed (0 to 1) |
| `scatter.off` | lane: metres from the middle, `[min, max]`. paving: metres in from the kerb line. gutter: metres out from it |
| `scatter.ranks` | lane only: `[low, high]` street rank, 0 trunk to 5 residential, 7 service |
| `scatter.turn: 'any'` | any direction. Otherwise in line with the street, either way round; `keepWay: true` stops the half turn |
| `scatter.size` | `[min, max]` scale |
| `scatter.keep` | metres to stay clear of crossings (default 7) |
| `scatter.count` | tree only: how many round each tree |

## Place one yourself

`ground.road.add(id, x, z, yaw, { y, length, width, tilt, wear, seed })`. `yaw` is a compass bearing in radians (0 north, clockwise). `length` is metres along the yaw and `width` across it; both default to the kind's `size`. `y` is 0 on the road (the default) and .12 on paving. `wear` is 0 fresh to .5 nearly gone. It can be called at any time after load, but each call sets out one 256 m square again (a few milliseconds), so add in one go, not every frame.

A brand new kind made at run time must be added before the pictures are drawn, so use a file instead.

## What it costs

All decals are one draw call, at most 7000 at once. All paint is one material, one mesh per 512 m block, hidden beyond 420 m. Each kind adds 512 KB of graphics memory, so prefer one kind with `size` variation to five near copies.

## For other systems

`ground.road.bays` lists the painted bays `{ e, line, side, width, length, loading }`: `line` runs along the kerb, and the bay is on the road side. `ground.road.crossings` lists the crossings with their street and the kerb point on both sides. Both help to park cars and stand people in the right place.

## Rules the markings follow

The words BUS STOP run along the cage with their tops to the kerb, LOADING ONLY lies outside its bay, and a 20 sits in the middle of a lane, never on a lane line. Streets of setts get no centre line. Dashed cycle lanes appear on some streets of rank 1 to 3 that are wide enough and have no bus lane; the map itself has no cycleway data. Reflections in rain and on the river come from the previous frame, so what is off screen is missing.
