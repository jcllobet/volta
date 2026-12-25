# Keys

One table for the whole game. The menu (Esc, Keys) shows `PAGES` of `src/play/keys.js`: change both together. A key means one thing in one situation; `mode()` as `src/main.js` gives it to `Play` says which situation holds: `ride`, `foot` (also while a question is open), `docked`, `pause`, `fly`.

| Key | On the bike | On foot, in the street, a station or on board | In an interview | Big map |
|---|---|---|---|---|
| Z | on foot, at once and free | back to a bike: from the station she stands at, else one comes | | |
| Tab | the pigeon | the pigeon, and back again | | |
| W S, up down | pedal; brake, at a stop walk back | walk | up and down the answers | arrows move the map |
| A D, left right | steer; in the air spin | turn; while the mouse is held by a click into the picture, walk sideways | slider, sides | arrows move the map |
| Shift | sprint | run | | |
| Space | hop, hold for higher | jump; tackle when the ring is green | say it, go on | |
| E | dock within reach, else get off when standing | the nearest of: open question's first answer, police desk, company door, own bike, a bike at a dock, a bench or a chair of a terrace; at a bus stop wave, on board tap the card and sit | say it, go on | |
| 1 to 6 | tricks J K L I O U | 1 to 4: answers | 1 to 9: answers | |
| J K L I O U | bar spin, wheelie, grind, no hands, no feet, special | | | |
| F | the finger | | | |
| B | bell | at a stop the next bus sooner; on board ask to get off | | |
| C | skid | walking pace or jogging | | |
| Q | look behind | | | |
| Enter | start a run, end the lesson | | say it, go on | in the search: go to the first |
| X | drop the errand | give up the chase, else drop the errand | | |
| R | back to the street | back to the street | | |
| V | view | view | | |
| M | big map | big map | | close |
| G | forget the goal | forget the goal | | forget the goal |
| / + - | | | | search, closer, farther |
| T | time of day | the same; on a platform the next train sooner | | |
| P H | camera, hide the display | the same | | |
| Esc | menu | menu | leave | close |

Who listens: `src/main.js` (CODE, TAP), `src/play/keys.js` (HOLDS, TAPS, gamepad), `src/play/ask.js` (digits, only while a question is open; it stops them there), `src/play/bigmap.js` (G always, the rest while open), `src/play/interview/ui.js` (first in line while an interview runs; `door.js` stops everything it does not use). `src/play/walk.js` (Z, C, Tab and Enter on foot, the mouse, seats). What stations, trains and buses know of keys stands in `foot.more`. E on foot is dealt out by `key()` in `src/play/foot.js`, in the order of the table.

Gamepad: A hop, B wheelie, X bars, Y grind, LB feet, RB hands, LB+RB special, LT brake, RT pedal, L3 skid, R3 = E, D-pad up bell, left finger, right view, down look behind, Back run, Start menu.
