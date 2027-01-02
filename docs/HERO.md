# The lead character

**Rosie**, invented. Mustard jacket with the hood down, black fine-ribbed crew-neck, dark jeans turned up over rust socks, white trainers with a tan heel, olive rucksack with leather straps. Short fair hair with a long fringe combed to her right, grey-blue eyes, no make-up, no jewellery. No helmet in the film; `hero.helmet(true)` for the game.

Rosie uses [GNM Body 4.0](PEOPLE.md#gnm-source) for the face and exposed body surfaces. Her head keeps the UVs, hair and expressions of Microsoft Rocketbox Female_Adult_13 (MIT). The game and interviews share `public/data/heads/rosie.bin` and the four `rosie-*.webp` textures.

`node tools/people/scan/build.mjs rosie` refines the animation mesh twice, fits it to the registered GNM head, and bakes the shading, eyelid attachments and movement deltas. The contact lines of the lips and lids keep their original motion. Colour, relief and hair use 2048px images. The 1024px mask packs gloss, hair coverage and the two components of strand direction. The renderer paints pores and expression folds on the fitted mesh.

`tools/hero-bake.mjs` fits exposed skin to GNM in the rider’s rest pose before it lays out and paints the clothes. The film and play versions share the full detail jacket, jeans and trainers when worn together in Rosie’s cut. The first-person handlebar grips remain separate.

| file | what |
|---|---|
| `src/hero.js` | class `Hero`, and `HERO` (name, line, colours of sleeve, cuff, hands: `glove: null` means bare) |
| `src/hero/rig.js` | the bones: name, parent, place in cm |
| `src/hero/body.js` | bends the skeleton: spine, arms, legs, fingers round a bar, face |
| `src/hero/acts.js` | what she does: riding pose and film actions, as plain functions of time; `blink` |
| `src/hero/face.js` | her head on the bones of the body: neck, wind in the hair, expression |
| `src/hero/helmet.js` | the helmet and its straps |
| `src/hero/skin.js` | material of clothes and hands, their colours, loading; `handSkin` for the hands over the bars |
| `src/rider.js` | her bare hands, knitted cuffs and sleeves as the game shows them over the bars; `load()` fills them |
| `src/hero/finish.js` | wear and rain on the bike she rides (`wear(meshes)`); the bikes at the docks keep the plain materials |
| `src/hero/wet.js` | rain drops (GLSL), the tile of scratches, the tile of pores and threads |
| `tools/hero/grip.mjs`, `grip-bake.mjs` | the hand on the grip, sculpted -> `hero-grip.*` (45 s) |
| `tools/hero/sleeve-bake.mjs` | cloth settled on an arm, in two poses -> `hero-sleeve.*` (1 to 2 min; `--keep` only paints again) |
| `tools/hero/*.mjs` | the sculpt of clothes and hands (distance functions), its colours and weights |
| `tools/people/scan/groom.mjs`, `dress.mjs` | what is changed on the library's person for her: softer jaw, neck and nose, even skin, hair roots; her jacket in the interviews |
| `tools/hero-bake.mjs` | sculpt to `public/data/wear/` (`--half` for a quick half size pass) |

## Somebody else

Players can choose any rider in `src/together/people.js` ([TOGETHER](TOGETHER.md)). The film always uses Rosie. Pass the initial choice to `new Hero(scene, { person, top, bottom, shoes, helmet })`. Later, `hero.become(look, prepare)` switches the face and outfit together once the requested pieces are ready.

- The two cuts share a skeleton. Each top and bottom has a broader variant with the suffix `-m`. Shoes fit both. The two jumpers share a mesh and use separate colour maps.
- The skirt includes fitted cycling shorts in the same colour. The raincoat hides the upper section of the bottoms to keep the fabric from showing through when the rider bends.
- Each piece takes a style and an RGB colour. The dye mask in the colour texture leaves details like laces and zips intact. `src/hero/clothes.js` combines the three pieces into one skinned mesh per detail level. The skin tint follows the face, including exposed arms in first person.
- **Helmet** (`src/hero/helmet.js`): slots, a dark rim, straps laid round the jaw of whoever wears it. Hair is pressed in under it and comes out wide again below the rim (`PRESSED` in `face.js`).
- **Necks.** `fitNeck` draws every neck into the collar; the library's painted shade of other clothes is taken off the nape (`bright`).

## Use

```js
const hero = await new Hero(scene).load('play');   // 'film' for close shots; may be called again later to raise it
hero.attach(bike);                                 // the game: follows bike.pose, setView, rider and camera by herself
const at = hero.play('hire', t, { frame: { x, y, z, yaw }, eye: [x, y, z] });
hero.release();                                    // back to the game
```

`play` depends only on `t` (seconds), so it can be scrubbed, slowed or reversed. `frame` is where the bike stands when the action begins, yaw a compass bearing in radians. `eye` is whom she looks at, in that frame: x right of the bike, y up, z behind it. It moves the attached bike too and returns its place, so the next action can start there: `{ x, y, z, yaw, pitch, lean, steer, roll, crank, v, len }`.

| action | seconds | |
|---|---|---|
| `hire` | 12.5 | walks up from behind on the left (0 to 3.1), takes the bar and saddle (4.0), pulls the bike out backwards and round to `side` 1 right or -1 left (4.5 to 7.8), steps over (9.3), settles, looks at `eye` and smiles with closed lips (10.7 to 12) |
| `go` | 7 | follows `hire` with the same `frame` and options: pushes off, wobbles, stands on the pedals, sits, rides away at `speed` |
| `wheelie` | 3.9 | front wheel up .3 to .85, held to 2.75, lands at 3.1 and she laughs; `speed` |
| `wave`, `bell`, `ride`, `idle` | 3.2, 1.4, 8, 8 | `wave` works stopped or with a `speed`; `ride` takes `lean`, `steer`, `stand`, `look`, `brake` |

To cut the walk, start `hire` at t = 3. Each foot is set down once and stays.

Through her eyes: `hero.show(true); hero.eyes(true)`, put the camera at `hero.eye()` and hide `bike.hands` and `bike.arms`. Her arms, coat and legs stay, her head is left out. Look down about 35 degrees at a wide angle to see both hands.

## Head

- **On the body.** `Face` (`src/hero/face.js`) takes `head('rosie')` of `src/people/head`, leaves its clothes away and hangs the rest on three bones: head, neck, chest. `EYES` and `SCALE` say where and how large. `fitNeck` moves the library's neck two centimetres back and draws it in, so that it stands in the ribbed collar; what lies below the collar is cut. If the collar changes shape, change `collar()`.
- **Expression.** A pose has a `face` (`acts.js`), with `look` in radians or `at`, a point in her own frame for both eyes; `Body.face` keeps it as `mood`, and after each pose `Face.follow` turns it into the library's shapes. `face.smile` 0 to 1.15: up to .76 the lips stay shut, above it they part; `crook` (.07) lifts her left corner a little more. `ease` in `looks.js` is her own look at rest: a hint of a smile, no frown, eyes awake.
- Blinks come every two to six seconds, about 18 a minute, some double, some halfway.
- **Near and far.** One head for all distances: fine to four metres (times half the lens), then the library's lighter one. More than 26 away the face stands still.
- **Through her own eyes** only the head's shadow is there, as one of the meshes of `parts()`.
- Pores are drawn by the graphics card between two pictures, never during one (`renderer` in `Face`): drawing inside a picture leaves the outer one's textures unbound, and she turns black.

- **Ready before the start.** `warm()` in `src/main.js` compiles only what the opening flight can see and leaves the rest for later. She is hidden while it looks, so all her materials (`hero.worn`) are added by name; pores are painted there too. If one of them is late, none of her is shown until all are there. A new material on her belongs under `hero.root`. Check a cold start without waiting for `LDN.warm`: after it every material is there, and a missing head cannot be seen.

## Hair

- Photographed cards of the library over hair painted on the head. `airy` in `looks.js` lights both as one round thing, lets light through at the edge and leaves out corner shade (alpha below 0, see `light/finish.js`).
- Which part of the picture is hair and which is skin is drawn by hand for her (`ROSIE_SKIN` in `dress.mjs`): fair hair and fair skin are too alike to tell apart. Where the line is wrong, grey or red patches show between the locks.
- `frayRoots` (`groom.mjs`) lets the cut ends of the cards run out in single strands, or steps show on the crown.
- Wind (`loosen` in `face.js`) moves the ends, not the roots: `loose` is the distance from the root of each lock. The cards throw no shadow; the head below them does.
- Under the helmet the cards above its rim are left out, the rest is pressed to the head (`uHelm`).

Rosie’s default close outfit has about 29,000 triangles. Her head file has about 44,000 near skin triangles before the collar cut, and 2,774 for the far skin.

## Measures

Height 1.78 m, a little more with hair. Hip to ankle .86, arm .54. On the saddle the hips sit at 1.158, .322 behind the crank line. When the bike stops she comes forward off the saddle with her left foot on the ground, as the saddle is too high to sit and reach.

The numbers for the bike are in `BIKE` in `acts.js`. **If the model of the bike changes its bars, pedals or saddle, change them there.**

## Checks

```
node tools/hero/check.mjs                                   # feet, hands, knees in numbers, no browser
node tools/hero.mjs turn film        node tools/hero.mjs face film
node tools/hero.mjs act film hire 12 1 9.6                  # 12 frames from two sides, from 1 s to 9.6 s
node tools/hero.mjs pose film ride 2 '{"stand":1}' "az,el,distance,x,y,z,fov"
node tools/hero.mjs look film .72 golden .95 name           # six sides of head and hair: smile, morning | golden | night, distance (.95 close)
CORES=5 node tools/hero-bake.mjs                            # bake all garments
node tools/hero/street.mjs                                  # in the real game, with draw calls and cost
```
Pictures go to `work/hero`.

## Seen from half a metre
- The hand is one sculpt, mirrored for the left. `thin` on each point says how much light comes through. The thumb and three fingers wrap around the rubber. The index finger rests on the blade. `src/hero/grasp.js` solves the two joint angles at full pull once. `src/rider.js` builds that pose when the mesh loads. Each frame, `bike.brake` moves the blades and blends the hands towards that pose.
- `src/hire/grip.js` holds the shared dimensions in metres. After changing them, run `node tools/hero/grip-bake.mjs`. If the wrist changes size, also run `node tools/hero/arm-bake.mjs` and `node tools/hero/sleeve-bake.mjs` with `work/hero` present. Look down while turning in both directions. Check the join with a T-shirt, jacket and raincoat. Check the index pad against the blade from the front while squeezing and releasing the brake.
- `src/hero/reach.js` turns the elbow with the wrist and lets the shoulder roll forward without stretching the arm. Skin and cloth follow the same forearm and upper arm. The cuff stays with the hand.
- The sleeve blends between two settled cloths, `bike.arms.fold` (left, right): 0 bars straight, 1 arm drawn in. `folds()` in `src/bike.js` sets it from steering, braking, pedalling and bumps. Its relief sheet holds both poses, x y and x y.
- `model('bicing_bike', -1)` is the fine version of the bike, for her alone and only at high quality. `fine()` in `src/bike.js` picks it. Medium and low use `RIDE_LOW`, the ordinary shape with the same wear and moving levers. Parked bikes keep the blades fixed to the fork.
- Through her own eyes she has a body. `Hero.lap()` shows three extra meshes made by `parts()`: legs, coat hem and chest cut from the play body (drawn only when the view is turned down), and her whole far shape and her head, unseen, that only cast the shadow. They hang on the bike's root, so whoever hides the bike hides them. `own()` in `acts.js` seats her a little further back for this view, puts the left foot down when stopped, and `stoop()` lets her shoulders sink below the lens; `OWN` has the measures.
- `inside()` watches the camera: while it is still on its way down from the map she is drawn whole, and the sleeves take over at 1.7 m. Looking over the shoulder, coat (1.45 rad) and sleeves (1.85 rad) are left out. In the film the game's bike is put away by layers; `inside()` must then keep her hidden too, or two Rosies stand in the shot.
- The sleeve goes on over the shoulder and down her back (`OVER` rings in `src/rider.js`), so looking down or aside never shows an open end.
