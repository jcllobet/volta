// The cut: shots in order. Each lasts a whole number of beats, so every cut falls on the music.
// The storyboard has 18 shots; a new page is added by importing it here, in its place. `id` names the shot, `file` its page.
import sea from './01_sea.js'; import sagrada from './02_sagrada.js'; import batllo from './03_batllo.js'; import glories from './04_glories.js'; import guell from './05_guell.js'; import spire from './06_spire.js'; import fall from './07_fall.js';
import rambla from './08_rambla.js'; import arc from './09_arc.js'; import macba from './10_macba.js'; import look from './11_look.js'; import pigeon from './12_pigeon.js'; import metro from './12b_metro.js'; import interview from './13_interview.js';
import carmel from './14_carmel.js'; import coat from './15_coat.js'; import flight from './16_flight.js'; import wish from './17_wish.js';
export const BPM = 100, BEAT = 60 / BPM, SHOTS = [sea, sagrada, batllo, glories, guell, spire, fall, rambla, arc, macba, look, pigeon, metro, interview, carmel, coat, flight, wish];
let at = 0; for (const s of SHOTS) { s.at = at * BEAT; at += s.beats; }
export const LENGTH = at * BEAT;
