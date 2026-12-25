# Interviews

A job interview is played as a small film: a script of nodes, people at a table, choices, tasks, three meters, hired or not.

| File | What it does |
|---|---|
| `src/play/interview/scripts/<company>.js` | One interview: people, lines, choices |
| `src/play/interview/rules.js` | The rules: meters, memory, tasks, verdict; the checker; runs without a picture |
| `src/play/interview/engine.js` | `play(companyId)`: the whole film from the door to the big words |
| `room.js`, `sets.js` | The five rooms; street door, stairs, reception, bar, terrace |
| `actors.js`, `camera.js`, `ui.js`, `score.js` | People, shots and lens, words and choices, sound |
| `src/play/interview/people.js` | `REAL`: the one switch between real and made-up names |
| `tools/interview.mjs`, `tools/interview.html` | Checks, reads, photographs and plays a script |

## Try a script

    node tools/interview.mjs <script>                 mistakes, dead ends, nodes nobody reaches, share of blind players hired (aim: 25 to 45 %)
    node tools/interview.mjs <script> --read --seed 3 one way through as text; --tone honest,bold prefers those answers
    node tools/interview.mjs <script> --serve         prints an address where you can play it (&from=node begins there)
    node tools/interview.mjs <script> --shots a,b     photographs nodes into work/interview/<script>/ (--shots all; also door, title, reception, bar, passed, failed, desk)

`<script>` is a name in `src/play/interview/scripts/` or a path. Code 1 means something is wrong.

## The script

```js
export default {
  company: 'example', name: 'Barana', color: '#c8102e',            // id in companies.json; name as shown; colour of its screens and posters
  role: { title, team, url, seen: '2026-12-25' },
  people: { ana: { cast: 'office_woman', name, title, voice: { gender: 'f', age, accent, mood }, invented: true } },   // 1 to 3; invented: true keeps the name when REAL is false
  room: 'loft' | 'glass' | 'garden' | 'lab' | 'factory',
  posters: ['Three short', 'sentences for', 'the walls'], boardTitle: 'Who pays when?',
  receptionist: { cast, name },                                     // optional
  goals: [{ text: 'Do not say synergy', flag: '!synergy' }],        // shown at the start, ticked at the end; '!' = must not have happened
  hints: [{ id: 'knows_lift', where: 'poster' | 'demo' | 'desk' | 'bar', text }],   // what somebody prepared finds out before; each opens options with secret: 'knows_lift'
  start: 'hello', pass: { total: 60, floor: 35 },
  nodes: { ... }, ends: { ... }, dream: { ... },
}
```

### A node

| Field | Meaning |
|---|---|
| `who` | a key of `people`, `'you'`, or `'both'` |
| `say` | the words. Up to 320 letters; under 220 is better |
| `says: [{ needs, say }]` | other words for those who said something earlier; the first that fits is used, else `say`. This is how they remember |
| `do` | one or two of `sit stand lean point laugh frown write coffee shake phone nod talk think` |
| `shot` | `wide them you two board close over screen`; without it the camera chooses |
| `then` | next node, or `'end'` |
| `routes: [{ needs, then }]` | sends the talk elsewhere before anything is said |
| `add`, `sets` | meters and flags when this node is heard |
| `options` | 2 to 6 of `{ text, tone, add: { craft, fit, nerve }, sets: 'flag', needs, secret, say, then }`. `text` up to 130 letters. `say`: the full words you speak, if longer than the choice |
| `seconds`, `late`, `lateAdd` | a clock on the choice; where silence leads (default: like the last option, nerve -8; the flag `silent` is set) |
| `task` | instead of options, see below |
| `end: 'hired'` or `'failed'`, `why` | ends the interview there and then, whatever the meters say |

`needs`: `'flag'`, `'!flag'`, `{ craft: 55 }` (at least), `{ nerve: -40 }` (at most), or a list of these (all). Meters begin at 50 and stay between 0 and 100; steps of 3 to 9 are usual. Hired: the average is `pass.total` or more and no meter is under `pass.floor`.

### Tasks

`task: { kind, ask, seconds?, good, ok, bad }`; each of the three may have `{ add, sets, then }`. Good from 85 % right, ok from 45 %. Indices count from 0.

| `kind` | Fields |
|---|---|
| `order` | `items`, `right: [1, 2, 3, 0]` (first thing first), done at the whiteboard |
| `spot` | `lines` (code or a contract), `right: 8`, `near: [2]` |
| `pick` | `items`, `right: [0, 3]`, `count: 2` (what to cut from the release) |
| `match` | `left`, `right`, `pairs: [2, 0, 1]` (for each left its right) |
| `slider` | `min max step start unit`, `best: [50, 62]`, `fair: [42, 70]`, `faces: [{ to: 38, do: 'frown', say: 'Pol looks worried.' }]` while you move it |

### Endings

`ends: { hired: [{ needs, then }], failed: [{ low: 'craft', then: 'kindno', why: 'They liked you, but ...' }] }`: the first that fits. `low` is the lowest meter. Follow with as many nodes as you like; the last one has no `then`. Without `ends`, nodes called `hired` and `failed` are used.

### The dream startup

`dream: { start, nodes, people?, room?, goals?, ends?, pass? }` lies over the script when it is played as the last challenge: its nodes replace or join the others. Harder by itself: total 66, floor 40.

### Voices

`public/data/voices/int/<company>/<node>.mp3`; words from `says` number k: `<node>.<k>.mp3`; what you say for option k: `<node>-<k>.mp3`. List the names without `.mp3` in `public/data/voices/int/<company>/index.json`. Lines without a file are timed subtitles, and the lips follow the letters.
