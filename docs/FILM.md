# The launch film

"Who is riding?" A film of 86 seconds shot inside the real game, in 3840 x 2160 at 60 frames a second. A commuter in a long navy overcoat, scarf and helmet goes through Barcelona; nobody shows us the face until the coat falls. Everything is written down as data and drawn frame by frame, so the same files always give the same film.

The shots: 1 `sea`, 2 `sagrada`, 3 `batllo`, 4 `glories`, 5 `guell`, 6 `spire`, 7 `fall`, 8 `rambla`, 9 `arc`, 10 `macba`, 11 `look`, 12 `pigeon`, 12b `metro`, 13 `interview`, 14 `carmel`, 15 `coat`, 16 `flight`, 17 `wish`.

## Make it again

    node tools/film.mjs final [ids]      3840x2160, 60 fps, 12 slivers of time a frame -> work/film/film.mp4 (--hd: 1920x1080)
    node tools/film.mjs preview [ids]    960x540, 15 fps, fast -> work/film/preview.mp4; with ids only those, e.g. preview-coat-wish.mp4
    node tools/film.mjs still "wish@7.8" [--final]      large single pictures in work/film/stills

Finished shots are kept in `work/film/final` (or `preview`). If the job stops, run it again: only missing or changed shots are drawn. Any change to the game (code or data files) counts, so after a merge every shot is drawn again. `node tools/film.mjs plan` lists what is still to do; naming a shot always films it again.

| Also | |
|---|---|
| `sheet arc 5` | five pictures a second of one shot |
| `check` | cameras or riders through walls, posts and trees |
| `look name "x,y,z>x,y,z@35" --time gold --sun 316,8` | try a camera anywhere; --sun: bearing and height of the sun |
| `still id@1.5 --set '{"ev":.4}'` | try other values without touching the page |
| `node tools/santa.mjs sheet` | the man himself in a studio, without the city (10 s) |
| `node --test tools/film/film.test.mjs` | checks that need no browser |
| `python3 tools/score.py` | the soundtrack of the London film; ours is `tools/score2.py` |

In a browser, `?film` plays the film, `?film=wish` one shot. No film code is loaded without `?film`.

## A shot

A page in `src/film/shots`, named in `index.js`. The music runs at 100 beats a minute (one beat is 0.6 s) and each shot lasts a whole number of beats.

| Field | Meaning |
|---|---|
| `beats`, `take`, `warm`, `clock` | length; a number that picks other traffic and people; unseen seconds of town life before the first frame |
| `time: [[0, 'gold'], [3, 'dusk']]` | hours, blended smoothly: dawn, two, afternoon, late, gold, sunset, dusk, blue, dark, lit, wish. `sun: { az, el }` moves the sun |
| `wet`, `ev`, `haze`, `warmth`, `fade` | rain, exposure in stops, air, colour; a number or `[[t, value], ...]` |
| `cam.keys: { t, p, look, mm, on }` | place, target and lens. `on: 'lead'` or `'bars'` counts `[right, up, ahead]` from the bike; `lk: 1` stands still and looks at the rider. Any key on `'bars'` is seen through the rider's eyes, with gloves and sleeves |
| `cam.snap: [[t, mm, seconds], ...]` | **snap zoom**: at t the lens jumps to mm in so many seconds (.18), swings a little past it and rests |
| `cam.f`, `cam.fine`, `cam.close` | depth of field (0: everything sharp); so many times more slivers, for a wide open lens close up (4); nearest thing drawn, in metres |
| `cam.hand`, `bank`, `log`, `leave` | hand shake, leaning with the bike, falling evenly by height, when the camera leaves the rider's eyes |
| `cam.keys[].stop` | the camera comes to rest at this key, however fast it arrives |
| `sea: 1` | **heights above the sea** in this shot, for camera and flight. Without it every height is metres above the ground at that very place, so a shot on a slope is written as on the flat |
| `cells: { reach, max, ring, add }` | which cells of the city stand: `ring` (1) round lens, rider and `centre`, and all that lie in the picture up to `reach` metres (1500; 3200 from the air), at most `max` (90), the nearest first. All are built before the first frame |
| `marks: { reach, max }` | landmarks in the picture up to `reach` metres (3000) are built in full, at most `max` (70) |
| `cuts: [{ t, cam, from }, ...]` | **quick cuts inside the shot**: from second t another camera, whose keys count from the cut. `from` sets the rider's clock to another second of the story |
| `words: [{ t, len, kind, text, ... }]` | **words on the screen**: `combo` (`times`, `at`), `points`, `passed` (MISSION PASSED, `under`), `stamp`, `say` (`who`), `meter`, `title` (`under`, `y`, `size`; `hold: 1` does not fade). Drawn at the size of the picture: `src/film/words.js` |
| `lead.who` | `'hidden'` (when left out): navy overcoat with its collar up, grey scarf over the chin, wool cap, bike helmet, gloves, face in the shade; `'santa'`; `'rosie'`, the rider of the game |
| `lead.ride: { pts, speed, start }`, `lead.wheelie` | road and speed; the angle of the front wheel, `[[t, degrees], ...]` |
| `lead.air: [[t, [x, y, z]], ...]` or `'pen'` | in the air; `nose`, `tilt`, `along` steer the bike: see `Part.fly` in `lead.js` |
| `lead.ways: [{ air, nose, tilt, lean, road }, ...]` | several flights in one shot, each from the second of its first key. `road: 1`: heights over the ground, and the bike tips with the slope: a run-up and a leap |
| `lead.off` | the second at which overcoat, scarf and helmet fly off and the red cap springs up. They are gone 1.6 s later, about 5 m behind him. `veil: 1`: the wool cap stays on and nothing on his head gives him away |
| `lead.undress: 1`, `undo`, `lid`, `hands`, `foot` | he takes the coat off **with his own hands**: `undo` (0 to 1) opens it, at `off` it leaves the shoulders, half a second later he flings it away, at `lid` the helmet goes. `hands: { L: [[t, place], ...], R }`: places are `bars` and those of `HANDS` in `santa.js` (`lapel`, `wide`, `shed`, `fling`, `helmet`, `away`, `high`, which waves). `foot`: his left foot on the ground |
| `lead.smile`, `laugh`, `wink`, `brow`, `open`, `blink` | 0 to 1.2; 0 to 1 ("ho, ho, ho": jaw, belly and shoulders, 2.6 a second); 0 to 1 (his right eye); brows up; mouth open; the seconds at which he blinks |
| `lead.cuff`, `eye`, `look`, `wave`, `stand`, `wind`, `tray` | a white cuff peeps out; how much he looks into the lens; `[right, up]`; ...; `tray: ['parcel', 'pigeon', 'cap']`. Tracks: a number or `[[t, value], ...]` |
| `key: { p, at, k, c, angle, reach }` | the film lamp, held beside the bike; `off: [east, up, south]` instead of `p` keeps it on one side of the world, however he turns. `p` and `at` may be tracks |
| `free: [x, z]`, `lock` | the nearest hire bike leaves its dock, the lead has it; at second `lock` the lamp of that dock turns from red to green |
| `bird: 1`, `leaves: 0` | the game's own pigeon on the tray; no leaves in the wind |
| `wish: { at, yaw, width, size, drop, times, rider }` | the letters: see `src/film/wish.js` |
| `build` | `heaven` (sky, moon, stars), `flare` (the star with rays), `trail` (sparks behind the bike; `way`, `with` and `clear` for a camera that flies along), `breath` (in the cold), `fairLights` (wheel and tower on the Tibidabo), `ramp`, `folk`, `grade` and more: `props.js`, `heaven.js` |
| `cues`, `crowd`, `pigeons`, `traffic`, `gap`, `empty`, `dress`, `free`, `cloud`, `lights` | vehicles on cue, people in a square, birds and when they rise, how busy, clear road ahead, places kept free, any game model, the dock that is emptied, cloud to fall through, city lights from the air |

## Santa, and the coat that hides him

`src/film/santa.js`, on the bones and poses of `src/hero` (rig, body, `ride`). Made by `tools/film/santa_bake.py` (45 s): body and clothes are distance functions, some 400,000 hairs of beard, fur and nap are single curves; velvet, wool, knitting, leather, snow and the eyes are worked out in the shader, so nothing gets coarse in a close-up. The face is a character of the Rocketbox library (`santa_head.py` takes it out with Blender), made kinder in `kinder()` (round, full cheeks, broad nose, larger eyes) and painted in `paint()` (red cheeks, fine veins, laughter lines).

- **Expressions**: `faceMove()` in `santa.js` is one field for smile, wink and jaw. Skin, beard, moustache and every hair go through it, so they stay together. Lids and brows are bones.
- **Coats** are modelled with lifted arms (`UP2`, `LOW2`) and carried back to the rest pose by `lowered()`; `spread()` lets the weights run along the cloth. So there is cloth under the arm, and no crease when he waves.
- **What hides him** is `cloak`, `scarf`, `toque`, `helmet`; `FLY` says how each leaves him.
- The title's address: `ADDRESS` in `src/film/shots/17_wish.js`.

    blender -b --factory-startup --python tools/film/santa_head.py -- Male_Adult_03.fbx head.npz
    python tools/film/santa_bake.py head.npz folder/of/Male_Adult_03

`tinyCap()` is the pigeon's cap: put it on any bird's head, its foot is at the origin.

## The letters

`tools/film/letters_bake.py` turns the outlines of Great Vibes into triangles and finds the way of the pen (`WAY`: the points each letter's stroke passes). `Print.fine` in `look.js` draws them apart from the town, at every sliver, and lays them over the finished print: no glow, grain or film curve touches their edge. Anything else that must stay razor sharp can be added to `Print.fine`.

## People, a pigeon and a room (shots 8, 10 to 13)

| | |
|---|---|
| `set: 'office'` | a stage of its own instead of the town: `src/film/office.js`, the interview. `SETS` in `src/film.js` names them. The set moves everything itself; `look` is its film stock, `play` its parts |
| `['players', [{ id, at, yaw, look, L, R, smile, brow, ... }, ...]]` | people of the fine grade (`docs/FACES.md`) for close shots: `src/film/player.js`. `look: [[t, place], ...]`, hands from `HANDS`, `lines` move the lips, `holds` a thing until a second, `v` and `side` metres gone, `fall`, `splash`, `from` |
| `lead: { who: 'pigeon', ways: [...] }` | the pigeon flies the shot. Each way is a flight of its own on the story's clock; a cut reaches it with `from`. `flap`, `fold`, `brake`, `fan`, `sits`, `watch`, `food`, `size`: tracks. Keys on `'bars'` look through its eyes |
| `['tray', {...}]`, `['drop', {...}]` | the pigeon in the rider's tray, and what it lets fall: `src/film/pigeon.js` |
| `['slip', {...}]`, `['macba', { at, bearing }]` | something that slips out of a hand (`folk.js`); the white front of the museum with its plinth and steps (`macba.js`), for the map has only a plain block there |

**Whose office it is (shot 13).** `BRAND` at the top of `src/film/office.js`: `'amazon'` (standard) or `'none'`: the same room, poster, parcels and jackets without any mark, other words on the poster (the motto is Amazon's too), and NIT DE REIS LOGISTICS on the glass. Change the word, film the shot again; nothing has to be built. The mark belongs to Amazon. Its letters and the smile are strokes and curves in `src/film/amazon.js`; no picture of it is in the project. The jackets are cut by `courier()` in `tools/people/fine/wardrobe.mjs` in white cloth; `src/film/jacket.js` draws on them, from the place of each spot on the hanging jacket, the blue yoke, the reflecting band, seams, zip and signs, so these follow every fold and stay sharp in 4K.

**A shot that is not there yet.** `"off": true` in `tools/score2.cut.json` keeps it out of the score; `tools/score2.py with=<id> out=<name>` plays it all the same.

**Under the ground (shot 12b).** `set: 'metro'` is `src/film/metro.js`: the true Urquinaona (`src/transit/special/urquinaona`) and a train of the 2100 series, built for the film alone, without the game's clock, player or passengers. Places are those of the station's own frame (`urquinaona/plan.js`). `play.parts` says which part of it plays from which second (`steps`, `gate`, `platform`, `doors`, `ride`, `leave`); `train: { in, v, stop, lamps }` is the second its front leaves the tunnel, its speed there, where it stands and how bright its lamps fall on the tiles; `others` are people who wait. The ride stands still: the tunnel goes by, 5 m a lamp. The hall's shader has room for ten lines of light and uses them all, so the train borrows the one farthest from the lens. `alone: 1` on a camera leaves the guest out. The gate he taps is `src/film/gate.js`: a finer machine that stands over the station's own, with steel that mirrors the hall (filmed once from the reader's place), the lamp, the edges and red discs of the wings, the card, and the yellow panels of the way down. He gets off at Maragall: most stations of the line have a wall between the tracks, and one would see only black through the window. `him` in `look` is the place of his eyes.

**One table for words.** `lines` of a shot in `tools/score2.cut.json`: who says what, from which second, how long at most. `tools/score2.py` leaves the places for the voices there, the subtitles read it, and

    uv run --with numpy tools/film/mouths.py

measures how loud each line is, sixty times a second, for the lips (`public/data/film-voices.json`). Put a recording at `work/film2/voices/<id>.wav` and run it again: until then the Mac's own voice stands in. A shot's page must not import anything of the game: `tools/film.mjs` reads it outside a browser.

Invented faces: `film-marta`, `film-oriol`, `film-calb`, `film-avi`, `film-lladre` in `tools/people/cast`.

## How it works

- **The city.** `Film.views()` looks through the camera at 33 moments; `Town.stand()` pins the cells these see (`cells.pin`, `cells.stand`), `Town.landmarks()` builds the monuments, `Town.fronts()` the mouldings and shops along the way. Nothing arrives while the camera runs. The Sagrada Família, which in the game fetches its fine pieces as one comes near, has them all from the first frame (`FILM` in `src/models/sagrada_familia.js`). The light map is 16 cells wide with `?film` (5 in the game).
- **Heights.** The game is flat and lifts things when it draws. The film's camera is worked out in true heights and handed over as height above the ground, with the ground in `camera.userData.hold`. `q.out()` gives true heights too, so lamps, sparks and lenses agree on a hill; `q.y` stays the height above the ground.
- `src/film.js` stages a shot and draws it. `track.js`: curves and roads. `camera.js`: lens, snap zoom, cuts. `look.js`: hours and the print. `lead.js`: where the rider is. `santa.js`: who it is. `heaven.js`, `wish.js`: night sky and letters. `town.js`: a settled, detailed town. `actors.js`, `folk.js`: extras.
- The game steps at exactly 1/60 s. Camera, rider and extras are plain functions of time, and traffic is read between two steps, so each final frame is the average of 12 moments with the shutter open for half the frame. The same 12 pictures give smooth edges and a real lens blur.
- `Star` in `lead.js` is the only place that knows `src/hero.js`.
- `tools/score.py` reads the cut, so music and street sound follow when a shot changes length. Every shot opens a bar, so any whole number of beats works. Voices: work/film/voices/README.md.

## Extras with a part, and the film stock
`build` also takes these (`src/film/folk.js`, `src/film/props.js`):
- `['folk', [{ who, at: [x, z], yaw, L, R, has, wear, see, v, y }, ...]]`: people of the crowd posed for the shot. `L`/`R` are arms from `HOLD` in `src/people/pose.js` or from `ARMS` in `folk.js` (point, up, call, offer, arm, film, wide, clap, cheer, wave, toss, shoo); `has` also knows `tulips`, `tulipsL`, `pinks`; `wear` changes colours by slot; `see` is a place or a function of time; `y: 0` stands on the road.
- `['gulls', [[x, y, z, heading, speed, bank], ...]]`, `['board', x, z, yaw, [big word, lines...]]`, `['prune', [[x, z, radius], ...]]` (street trees out of the camera's way).
- `['grade', { con, sat, cool, warm, bloom, key }]`: the look of this shot, and an eye that settles at once, so that exposure does not depend on how fast the machine draws. `sun: { az, el, si, exp }` also sets the sun's strength and the exposure. Any of them may be a track, `[[t, value], ...]`. The eye brightens a dark picture at most 2.3 times (`src/light/finish.js`): where it is at that limit, a higher `key` changes nothing and only `ev` does.
- `['mirror', [x, metres up, z]]`: the canopy of the Encants as a true mirror of what stands round that place. `['trail', { ..., seen: [from, to] }]`: sparks drawn only between two seconds, so that a cut does not land in the middle of them.

## The second film: its sound

    uv run --with numpy,scipy,numba,pillow tools/score2.py video

writes `work/film/score.wav`, `score.png` (spectrogram, loudness) and `score-scratch.mp4` (a card for each shot, on the beat). `tools/score2.cut.json` is the only table: length of each shot in beats, and cues such as `lock`, `splat`, `stamp` in beats from its start (negative: from its end). Change a number and music, noises and places for voices follow. `interview=34 out=other` tries another length without touching the table.

- `score2_band.py`: instruments and rooms. `score2_city.py`: noises. `score2.py`: the score, the places for voices, the mix.
- The carol is "Fum, fum, fum" as printed in *Segona serie de cançons populars catalanes* (1909). Its first line is heard far away in shot 14 and gets no answer. When the coat leaves his shoulders (beat 4 of shot 15, after half a beat of silence) it begins again, whole, and he winks on the third "fum" (beat 10). The second half, with the whole band, starts when the wheels leave the ground (`lift`, beat 4 of shot 16); "n'és nat en una establia" is sung twice, and the last three "fum" fall on beats 7 to 9 of shot 17, counted from 0, together with "Ho, ho, ho".
- The lines and their times go to `work/film2/voices.json`. Put recordings at `work/film2/voices/<id>.wav` and run it again: the interview then takes the real length of each line.

## Key art

The pictures behind the game's first screen, one for each way to go: `key_bike`, `key_pigeon`, `key_walk` (the platform) and `key_street` (the hill at blue hour). They are pages like any other but stand in `KEYART` in `src/film/shots/index.js`, not in the cut: `still` finds them, length, score and tests do not.

    node tools/film.mjs still key_bike@1.5 --final --subs 40 --fps 240     3840x2160; --fps 240 shortens the shutter, so faces stay sharp
    node tools/keyart.mjs <folder> key_bike@1.5=bike key_pigeon@0=pigeon key_street@1.1=walk key_walk@3.25=metro

`tools/keyart.mjs` lays a graduated filter over the logo's side (`SHADE`), takes specks out of the sky's photograph (`SPECKS`) and writes png, two sizes of webp and a tiny one in base64. `src/film/keyart.js` holds what the pages build: `sunglow`, `motes`, `lamp`, `birds`, `terraces`, `plumes` for the pigeon, and `strike`, which reads `lead.pose` (face, head, chest, hands of Rosie). `lead.gust` and `sway` blow her hair; `lead.walk` with `from: 99` has her on foot. A shot's `halation`, `grain` and `stars` (0 to 1) turn down the red glow of film, its grain and the drawn stars; `sun` may also carry any other field of an hour, such as `hor` or `pg`.

## Credits

- Face: "Male_Adult_03", Microsoft Rocketbox avatar library, MIT licence (`docs/licences/rocketbox-MIT.txt`).
- Letters: Great Vibes, The Great Vibes Pro Project Authors, SIL Open Font License 1.1 (`docs/licences/great-vibes-OFL.txt`).
- Moon: NASA's Scientific Visualization Studio, CGI Moon Kit (Lunar Reconnaissance Orbiter), public domain.
