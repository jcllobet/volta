# Stores: shops everybody knows

One file each, `src/stores/<id>.js`, with a front, glass and a lit room of its own. `src/stores/mostra.js` is the example. All other shops get their look by data (`public/data/brands.json`, `src/facade/brands.js`).

```js
export const meta = { id, name, names: [/^apple store$/i], at: [[lat, lon, face]] or null, width: [min, max], floors: 1, source: 'where the look was checked' };
export function build(k, detail, { W, H, seed }) { return { parts: { paint: [...], clear: [...] }, extra: [k.decal(...)] }; }
```

- **Place.** `at` is a point at the front, within 5 m of the wall. `face` (optional) is the compass direction the front looks to (0 north, 90 east); give it at corners: then up to 9 m. The store takes the nearest straight stretch of wall there, whatever `shopnames.json` says. `at: null` puts it on every shop whose name fits `names`.
- **Width.** The hole is cut in whole bays of the house, at least `width[0]` where the wall is long enough, never more than the wall. `W` is the width you get, at most `width[1]`; what is left of the bays is filled with plain wall. Draw for the `W` and `H` given: they differ from house to house.
- **Axes.** Origin on the pavement in the middle of the front, y up, the street towards -z. So seen from the street **+x is on the left**, and flat lettering needs `rot: [0, Math.PI, 0]`.
- **Space.** From z = -1.2 (awnings, blade signs; nothing below 2.4 m further out than .35) to z = 2.5. The wall is gone from the pavement to `H` over the whole of `W`: draw everything, also the strip of wall between the sign and `H`, the floor, the sides, the back and the ceiling of the room. Behind z = 2.5 there is nothing.
- **Light.** Everything behind z = .12 in the ordinary slots is lit from within by day and night. `signal` shines always and `glow` at night only: keep them for lamps and small panels, in greyish colours (0xb8ab98, not white), or they burn out.
- **Slots** are those of docs/MODELS.md. `paint metal gold matte cloth glass window stone plain brick chrome rubber leather flesh timber glow signal` melt into one draw call; every other slot and every decal costs one more. Use `clear` for shop glass.
- **Weight.** Near (detail 0, up to 84 m): under 20,000 triangles, under 8 draw calls, under 30 ms to build. Far (detail 1, to 210 m): front, colours and sign only, under 1,500 triangles.

`node tools/store.mjs <id>` takes the pictures (alone in a made-up street); `--photo x.jpg` puts a photograph beside them; `--street` goes to the real place in the game.
