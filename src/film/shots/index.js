// The cut: shots in order. Each lasts a whole number of beats, so every cut falls on the music.
// The storyboard has 18 shots; a new page is added by importing it here, in its place. `id` names the shot, `file` its page.
import sea from './01_sea.js'; import sagrada from './02_sagrada.js'; import batllo from './03_batllo.js'; import glories from './04_glories.js'; import guell from './05_guell.js'; import spire from './06_spire.js'; import fall from './07_fall.js';
import rambla from './08_rambla.js'; import arc from './09_arc.js'; import macba from './10_macba.js'; import look from './11_look.js'; import pigeon from './12_pigeon.js'; import metro from './12b_metro.js'; import interview from './13_interview.js';
import carmel from './14_carmel.js'; import coat from './15_coat.js'; import flight from './16_flight.js'; import wish from './17_wish.js';
// Pictures for the first screen of the game: single stills, not in the cut. `node tools/film.mjs still key_bike@1.5` draws them; docs/FILM.md, "Key art".
import keyBike from './key_bike.js'; import keyPigeon from './key_pigeon.js'; import keyWalk from './key_walk.js'; import keyStreet from './key_street.js';
// PROTOTYPES of the proposals: single stills, not in the cut.
import opt2a from './opt_2a.js'; import opt2b from './opt_2b.js'; import opt2c from './opt_2c.js'; import opt9a from './opt_9a.js'; import opt9b from './opt_9b.js'; import { PROTO } from './proto_bells.js';
export const KEYART = [keyBike, keyPigeon, keyWalk, keyStreet, opt2a, opt2b, opt2c, opt9a, opt9b, ...PROTO]; for (const s of KEYART) s.at = 0;
export const BPM = 100, BEAT = 60 / BPM, SHOTS = [sea, sagrada, batllo, glories, guell, spire, fall, rambla, arc, macba, look, pigeon, metro, interview, carmel, coat, flight, wish];
let at = 0; for (const s of SHOTS) { s.at = at * BEAT; at += s.beats; }
export const LENGTH = at * BEAT;
