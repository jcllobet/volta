# Keys

One table for the whole game. The menu (Esc, Keys) shows `PAGES` of `src/play/keys.js`: change both together. A key means one thing in one situation; `mode()` as `src/main.js` gives it to `Play` says which situation holds: `ride`, `foot` (also while a question is open), `docked`, `pause`, `fly`.

| Key | On the bike | On foot | In an interview | Big map |
|---|---|---|---|---|
| W S, up down | pedal; brake, at a stop walk back | walk | up and down the answers | arrows move the map |
| A D, left right | steer; in the air spin | walk | slider, sides | arrows move the map |
| Shift | sprint | run | | |
| Space | hop, hold for higher | jump; tackle when the ring is green | say it, go on | |
| E | dock within reach, else get off when standing | the nearest of: open question's first answer, police desk, company door, own bike, a bike at a dock | say it, go on | |
| 1 to 6 | tricks J K L I O U | 1 to 4: answers | 1 to 9: answers | |
| J K L I O U | bar spin, wheelie, grind, no hands, no feet, special | | | |
| F | the finger | | | |
| B | bell | | | |
| C | skid | | | |
| Q | look behind | | | |
| Enter | start a run, end the lesson | | say it, go on | in the search: go to the first |
| X | drop the errand | give up the chase, else drop the errand | | |
| R | back to the street | back to the street | | |
| V | view | view | | |
| M | big map | big map | | close |
| G | forget the goal | forget the goal | | forget the goal |
| / + - | | | | search, closer, farther |
| T P H | time of day, camera, hide the display | the same | | |
| Esc | menu | menu | leave | close |

Who listens: `src/main.js` (CODE, TAP), `src/play/keys.js` (HOLDS, TAPS, gamepad), `src/play/ask.js` (digits, only while a question is open; it stops them there), `src/play/bigmap.js` (G always, the rest while open), `src/play/interview/ui.js` (first in line while an interview runs; `door.js` stops everything it does not use). E on foot is dealt out by `key()` in `src/play/foot.js`, in the order of the table.

Gamepad: A hop, B wheelie, X bars, Y grind, LB feet, RB hands, LB+RB special, LT brake, RT pedal, L3 skid, R3 = E, D-pad up bell, left finger, right view, down look behind, Back run, Start menu.
