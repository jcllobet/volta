// The cut: shots in order. Each lasts a whole number of beats, so every cut falls on the music.
// The storyboard has 17 shots; a new page is added by importing it here, in its place. `id` names the shot, `file` its page.
import rambla from './08_rambla.js'; import arc from './09_arc.js'; import macba from './10_macba.js'; import look from './11_look.js'; import pigeon from './12_pigeon.js'; import interview from './13_interview.js'; import leap from './15_leap.js'; import moon from './16_moon.js'; import wish from './17_wish.js';
export const BPM = 100, BEAT = 60 / BPM, SHOTS = [rambla, arc, macba, look, pigeon, interview, leap, moon, wish];
let at = 0; for (const s of SHOTS) { s.at = at * BEAT; at += s.beats; }
export const LENGTH = at * BEAT;
