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

The same firm, job and number of tries give the same interview; another try gives other questions.

## A piece

`{ goal?: { text, flag }, nodes: { q: {...}, a: {...} } }`. The first node begins. A node without `then`, options or task goes on to the next piece; so does an option without `then`. Nodes are those of `docs/INTERVIEW.md`: `who` is `a` (leads, would be your boss) or `b` (a colleague), `say` up to 220 letters, `do`, `shot`, `options` (text up to 130 letters after the words in braces are filled in; `tone`, `add`, `sets`, `secret`, `then`), `seconds`, `task`.

Options of a node: 3 to 5. The best ones add 8 to 13 in all, the worst take 5 to 9 away, the average is about +2. Meters: `craft` (can do it), `fit` (good to work with), `nerve` (stands their ground). Safe phrases lose, brave and concrete ones win, the joke wins `fit` and sometimes costs `craft`.

## Words in braces (kits and common only)

`{firm}`, `{role}`, `{trade}` (what somebody of the kit is called), `{product}`, `{customer}` (one, with article), `{customers}` (many), `{mishap}` (a clause: "the invoice went out twice"), `{a}` `{b}` first names, `{aHe}` `{aHis}` `{aHim}` and the same with b. With a capital first letter the word gets one, too: `{Customer}`.

Use them in places where every firm fits: "It happens to one customer in five hundred that {mishap}." `{customers}` may be hotels, patients, players or cities.
