# Interviews for every company

`src/play/interview/make.js` puts an interview together for any company and any of its jobs. The ten written by hand (`src/play/interview/scripts/`, format in `docs/INTERVIEW.md`) stay as they are.

    hello (firm) > advert, or why you rang (common) > case (firm) > question (kit) > task (kit) > pressure (kit) > doubt (firm) > pay (common) > your questions (firm) > yes or no (firm)

| File | What it holds |
|---|---|
| `public/data/interviews/<id>.json` | the firm: two invented people, its own scenes, its open jobs |
| `src/play/interview/kit/<family>.js` | one kind of work: 3 questions, 3 tasks, 2 moments of pressure |
| `src/play/interview/kit/common.js` | the advert, ringing without an advert, pay |

    node tools/interviews.mjs                    checks all
    node tools/interviews.mjs <id> --read        one whole interview as text (--job 2 --try 1)
    node tools/interviews.mjs --kit <family>     every piece of a kit once

The same firm, job, number of tries and memory give the same interview. `progress.scenes` counts the scenes a player has had; those had least often come first.

## A piece

`{ goal?: { text, flag }, nodes: { q: {...}, a: {...} } }`. The first node begins. A node without `then`, options or task goes on to the next piece; so does an option without `then`. Nodes are those of `docs/INTERVIEW.md`: `who` is `a` (leads, would be your boss) or `b` (a colleague), `say` up to 220 letters, `do`, `shot`, `options` (text up to 130 letters after the words in braces are filled in; `tone`, `add`, `sets`, `secret`, `then`), `seconds`, `task`.

Options of a node: 3 to 5. The best ones add 8 to 13 in all, the worst take 5 to 9 away, the average is about +2. Meters: `craft` (can do it), `fit` (good to work with), `nerve` (stands their ground). Safe phrases lose, brave and concrete ones win, the joke wins `fit` and sometimes costs `craft`.

## Words in braces (kits and common only)

`{firm}`, `{role}`, `{trade}` (what somebody of the kit is called), `{product}`, `{customer}` (one, with article), `{customers}` (many), `{mishap}` (a clause: "the invoice went out twice"), `{a}` `{b}` first names, `{aHe}` `{aHis}` `{aHim}` and the same with b. With a capital first letter the word gets one, too: `{Customer}`.

Use them in places where every firm fits: "It happens to one customer in five hundred that {mishap}." `{customers}` may be hotels, patients, players or cities.

## Doors, bells, map

- `src/play/interview/door.js` finds the wall of each company, `bells.js` hangs sign and bell on it (a post where there is no wall), `families.js` names the kinds of work, `src/play/map-work.js` is the list on the big map.
- `LDN.A.door.jump(id)` sets her down beside a bell. Companies outside the city limits are left out.

## New jobs

1. The adverts of a company go into `jobs` of `public/data/interviews/<id>.json`; without any, `jobs: []` and `open: [families]`. Only jobs in or round Barcelona, or remote from Spain; no "open applications".
2. `uv run --with 'pillow>=12' python -I tools/firms.py` brings them into `companies.json` and takes the colour from the logo.
3. `node tools/interviews.mjs` must end with 0 mistakes.

State of the jobs: 25 December 2026. Facts that nobody could confirm: whether Inari, XRHealth and Harmonix have an office in Barcelona; the site of RawData; everything beyond one sentence about gamestry, Ukio, wipass, Danelfin, fregata space, buscoresi and Smart Point.
