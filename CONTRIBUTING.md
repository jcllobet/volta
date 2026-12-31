# Taking part

Pull requests are welcome.

1. `npm install`, then `npm run dev`. See the [README](README.md) for how to find your way around, and `docs/` for how each part works.
2. Try the change in the game. Run the relevant checks below and say which you ran.
3. [Show what changed](#opening-a-pull-request) in the pull request.

## Opening a pull request

Give the pull request a title that names the result. See [#279](https://github.com/jcllobet/volta/pull/279) for an example of how to describe a change and show it in the game.

- **Why:** What was missing or wrong? Where would a player notice it?
- **Before / After:** For visible changes, put labelled screenshots side by side in the PR body. Use the same place, camera angle and lighting on the base branch and your branch. Use short clips for motion. For changes you cannot see, compare the old and new behaviour with the same input.
- **What changed:** Describe the main differences in a few bullets. For example, say which vehicles now use a tunnel and which stay on the surface.
- **Checked:** Say what you tried in the running game, which checks you ran and what happened.
- **Known limits:** Call out missing details and cases you did not test.

## Checks

- `npm test` runs the fast checks for gameplay rules, driving, shadows and multiplayer without a browser or server.
- For a single feature, run its file directly, for example `node --test tools/drive/sound.test.mjs`. `npm run test:all` runs the gameplay rules and all `*.test.mjs` files, including the [local multiplayer Worker](docs/TOGETHER.md) via Wrangler.
- For startup or rendering changes, run `npm run build && node tools/smoke.mjs`. This checks the built game and its shaders in Chrome without a graphics card.
- For gameplay changes, run `node tools/test.mjs <suite>` in Chrome with a graphics card. Run it without a suite to list the choices.
- For art changes, run `node tools/art/check.mjs`. For [visitor counter](docs/COUNTER.md) changes, run `node --test tools/counter.test.mjs`.

## Measure driving performance

On Windows or macOS, run `npm run build` then `npm run preview -- --host 127.0.0.1 --port 4514 --strictPort`. In a second terminal:

```sh
node tools/drive/speed.mjs http://127.0.0.1:4514/ diagonal 201 time --quality high
```

This runs at 1280 × 720 in installed Chrome. Use `--browser msedge` for installed Edge, `--quality low|auto|high` (default `high`) and a different `--out` folder to keep each `run.json`. Check `renderer` and `backend` before comparing runs. Software rendering is rejected. `fps` counts game frames, `p95` is the 95th percentile of frame intervals in ms, and `over60Pct` is the percentage over 60 ms.

## Build another square of the city

The game ends at the city's edge. Walk over it, and a card offers a prompt for a coding agent, made for that very place: which square, which data, which tools in which order. [docs/EXPAND.md](docs/EXPAND.md) says the same for people. One square of about a kilometre is one pull request; say what you compared with photographs and what is still weak.

## Licence

What you contribute is published under the [MIT licence](LICENSE), like the rest of the code.

## Things made by others

Only add models, pictures, sounds or data that are CC0 or CC BY 4.0, and add their credit in the same pull request (`src/credits/`, `src/credits.js`). Use authorised badges, logos and brand names where they appear on the real vehicle. See [Models](docs/MODELS.md).

## Keep private things out

No passwords, keys, `.env` files, or paths and addresses from your own computer. Settings come from environment variables: `SITE_URL` when building; the secret `STATS_PASSWORD` of the Worker for the counter.
