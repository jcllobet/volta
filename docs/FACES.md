# People seen from half a metre

The people of the interviews. The street crowd (docs/PEOPLE.md) has 7,000 triangles and one small picture for a whole body; at a table one sees every lash. So these people have a finer grade of their own: same body, same tailor, same poses, but another head, other eyes, other hair, and a face that moves.

| File | What it does |
|---|---|
| `tools/people/cast/<id>.mjs` with `fine: true` | **One person**, in words and numbers. Read only by the build tool |
| `tools/people/fine/wardrobe.mjs` | Ready clothes: `shirt`, `tee`, `jumper`, `polo`, `suit`, `over`, `hoodie`, `labcoat`; `hoops`, `neckphones` |
| `tools/people/fine.mjs`, `tools/people/fine/*` | The builder: `head` (mesh, movements), `skin` (paint), `zones` (where hair grows), `strands` (hair), `glasses` |
| `public/data/people/<id>.json` | The finished person, 1.6 to 2.5 MB |
| `src/people/face.js` | Loads and draws them |
| `tools/people/faces.mjs` | Photographs them |

## Use

```js
import { face } from '../people/face.js';
const ana = face('recep_woman'); scene.add(ana); await ana.ready;    // a THREE.Group; feet on y 0, faces -z
ana.pose({ sit: .45, L: 'table', R: 'talk', gest: 1, lean: -.05 }); // all that solve() in src/people/pose.js takes
ana.set({ jaw: .4, wide: .3, smile: .5, brow: .3, lookX: .2 });     // where the face goes; it gets there by itself
ana.tick(dt);                                                       // every frame
```

`set` takes `jaw`, `wide`, `round`, `press`, `smile` (a number, below 0 sad, or `[left, right]`), `sad`, `grin`, `brow` (-1 down to 1 up), `frown`, `blink`, `squint`, `open`, `lookX` (1: to the right as seen by whoever faces them), `lookY` (1: up). 0 is rest, 1 as far as people go. `set(o, true)` jumps. `eyes()` gives the place of the eyes in the world. Blinks and small darts of the eyes come by themselves, unless `face(id, { lively: false })`. `{ detail: .4 }` draws 40 of 100 hairs, wider ones. `{ copy: true }` makes a second one of the same person. `dispose()` when done.

Whoever works out the bones himself (`src/play/interview/actors.js` does) may put his own function in place of `pose`: write `skeleton.boneMatrices`, set `fresh = true`; the eyes, lids and mouth are done by `apply()` after it. `d.b` is what `solve()` needs.

Hair writes alpha -1 into the picture: the sign for `src/light/finish.js` to leave it its own shade. Draw through that pass (or any target that is copied without alpha), or the canvas has holes where the hair is.

## Add or change a person

1. Copy the cast file nearest to what you want. Everything on the head is described on the **average head**, so numbers mean the same on every face. Heights in decimetres: eyes 7.285, brows 7.45, nose 6.92, mouth 6.635, chin 6.17, hairline 7.98, top 8.49; `x` 0 is the middle, .31 the pupil, .5 the outer corner of the eye.
2. `body.face`: any MakeHuman face target with an amount (`targets/` in its data: head, forehead, eyebrows, eyes, nose, mouth, cheek, chin, ears, neck). `plain: true` starts from the average head, otherwise the seed draws a face. `sculpt: [{ at, r, d }]` pushes softly where no target does.
3. `hair`: `len` { top, side, back } in metres, `lift` and `sideLift` (how far it stands off), `quiff`, `comb` [x, y, z] (x: to the person's right, z: back), `part`, `curl` and `turns`, `mess`, `clump`, `recede`, `front`, `thinTop` (bald), `burn`, `nape`, `fade`; long hair `hang: 1`, `to` (below the eyes), `tuck`, `fringe`; tied hair `gather: { at, knot | tail, plait }`. `loose: [{ at: [x, y], len, n, out }]`: strands that hang by themselves in front of the face. `beard`: `style` (full, short, goatee, moustache, chin, soul), `len`, `chin`, `mous`, `n`, `bed` (how dark the skin under it). `skin`: `tone`, `red`, `age`, `tired`, `shave`, `freckles`, `moles`, `lips`, `rim` (how red the edge of the lids is, .4; less for eyes that stay shut). `rest`: the face they have when nothing happens.
4. `MH=... node tools/people/build.mjs <id>` (35 s alone, 60 s with eight at once; `DEBUG=1` leaves the pictures in `work/people`, `--face` keeps the clothes of the last build and makes only the head).
5. `node tools/people/faces-check.mjs <id>` looks at it in numbers: do the lids meet, does the jaw open, do both corners smile, is any picture not a painted one. It has found lids that stopped short and lids that went too far, which no front view shows.
6. `node tools/people/faces.mjs <id>`: `-turn` (all round, day and lamp), `-near` (60 cm), `-say` (every movement), `-table` (seated). `--one '{"az":20,"d":.4,"set":{"jaw":.7}}'` any single view, `--cost` milliseconds a frame.

## How it is made

- **Head**: MakeHuman's own head with mouth, teeth, tongue and sockets, rounded once (Catmull-Clark, `mesh.mjs`) and thinned to 15,000 triangles where it is flat and still. The movements are MakeHuman's expression units, mixed in `MOVES` in `head.mjs`, and rounded together with the shape. Beard, brows and lashes carry the movement of the spot they grow from; lashes that of the base's own lash cards.
- **Lids**: each blink is stretched for this very face until the lids meet (`shut()` in `head.mjs`; `LIDS=1` prints it).
- **Skin**: colour 2048, relief 1024 (tilt, roughness, open light), painted in the base's uv; pores from the tile in `src/hero/wet.js`. Red light creeps furthest into the shade, ears glow with light behind them (`thin`), as on the lead character.
- **Eyes**: a ball with a cornea; the iris lies behind it and is seen through it bent, so it has depth from the side. Shade from the lid follows the lid.
- **Hair**: ribbons that turn to the eye. Each shows some five hairs of its own, each hair with its own end. They are grown in guides that lie on the skull (without the ears), others follow the nearest guide.
- **Clothes and hands**: the crowd's baker with a 1024 picture and up to 18,500 triangles, the head taken away (`out.split`), and the waist of the trousers cut away under the shirt.

## Real people

Rules: work/briefs3/common3.md, in short: a friendly likeness as in a good caricature, from public press pictures that are **looked at only**. No photograph is in this project, none is a texture, no face was computed from one. All that is known about a face here is the words and numbers in its cast file. Whoever has `made up` in the first line is nobody. With `REAL = false` in `src/play/interview/people.js` use other ids for the founders: the made up ones, `eng_man` and `recep_woman`.

## Measures

A person has about 34,000 triangles in body, head and mouth, 5,000 in the eyes, and 33,000 to 152,000 in hair (`detail` takes them down). Two people side by side, moving and talking, full HD on the Mac: 3.2 ms a frame. A file is 1.6 to 2.7 MB, most of it hair and movements.

## Still unlike

Seen beside the press pictures, front and three quarters:

| | near | still off |
|---|---|---|
| Jordi Romero | beard, curls, high forehead | grey at the sides too even; beard ends in points instead of a round edge |
| Bernat Farrero | beard, short hair, smile | only one small picture found; hair too dark |
| Evan Floden | hair, brows, moles, stubble | face a little too narrow, hair wilder than his |
| Paolo Di Tommaso | cropped grey hair, tuft, lines | face a little too full, tuft too long |
| André Bastié | jaw, hair | his shirt is a dense print of many colours, ours has small yellow flowers on purple |
| Marc Assens | glasses, hair, stubble | jaw too broad |
| Alexandre Guinefolleau | hair, nose, open white shirt | hair stands off too far at the sides |
| Emmanuelle Guinefolleau | hair and its two colours | wears a blouse and trousers instead of the wrap dress; small picture |
| Oriol Fuertes | hair, glasses, collar | dimples hardly show; glasses should be clearer |
| Kai Brandt | hair in two waves, colour of skin | ends of the hair too straight; no stripes on the collar of the polo |
| Jaume Sanpera | bald head, grey sides, ears, blue eyes | brows a little stern at rest |
| Marco Guadalupi | glasses, curls, lines | frame too round at the corners |
| Jacinto Roca | shaved head, glasses, stubble | shadow of the hair has too sharp an edge at the temple |
| Kirill Bigai | hair, stubble, jaw | the wide smile is his: it needs `smile: .9` from the script |
| Dmytro Voloshyn | hair, beard, ears | hair a little too yellow in strong light |
| Avi Meir | beard, brows, short hair | made from the writers' words alone: no public picture could be opened |

For all of them: thin hairs flicker a little beyond 3 m; the neck of open shirts shows a darker inner edge; watches, bracelets, belts and lanyards are not made; seated, a long coat (Aina) lets the thighs through. Which of the two on the Happy Scribe picture is André and which is Marc rests on the order of names in its caption alone.
