// The cut: shots in order. Each lasts a whole number of beats, so every cut falls on the music.
// A new page is added by importing it here, in its place. `id` names the shot, `file` its page.
import eyes from './01_eyes.js'; import sea from './02_sea.js'; import sagrada from './03_sagrada.js'; import fall from './04_fall.js'; import rambla from './05_rambla.js'; import arc from './06_arc.js'; import macba from './07_macba.js';
import way from './08_way.js'; import pigeon from './09_pigeon.js'; import metro from './10_metro.js'; import window from './11_window.js'; import panel from './12_panel.js'; import phone from './13_phone.js'; import stairs from './14_stairs.js';
import offices from './15_offices.js'; import interview from './16_interview.js'; import carmel from './17_carmel.js'; import coat from './18_coat.js'; import flight from './19_flight.js'; import turn from './20_turn.js';
// Pictures for the first screen of the game: single stills, not in the cut. `node tools/film.mjs still key_bike@1.5` draws them; docs/FILM.md, "Key art".
import keyBike from './key_bike.js'; import keyPigeon from './key_pigeon.js'; import keyWalk from './key_walk.js'; import keyStreet from './key_street.js';
// PROTOTYPES of the proposals: single stills, not in the cut.
import opt2a from './opt_2a.js'; import opt2b from './opt_2b.js'; import opt2c from './opt_2c.js'; import opt9a from './opt_9a.js'; import opt9b from './opt_9b.js'; import { PROTO } from './proto_bells.js'; import PITCH from './pitch_faces.js';
export const KEYART = [keyBike, keyPigeon, keyWalk, keyStreet, opt2a, opt2b, opt2c, opt9a, opt9b, ...PROTO, ...PITCH]; for (const s of KEYART) s.at = 0;
export const BPM = 100, BEAT = 60 / BPM, SHOTS = [eyes, sea, sagrada, fall, rambla, arc, macba, way, pigeon, metro, window, panel, phone, stairs, offices, interview, carmel, coat, flight, turn];
let at = 0; for (const s of SHOTS) { s.at = at * BEAT; at += s.beats; }
export const LENGTH = at * BEAT;
