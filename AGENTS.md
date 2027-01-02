# Volta

## Testing

Verify changes in the running game. Run only the checks relevant to the change. Use `npm test` for a quick check across systems. See [CONTRIBUTING.md](CONTRIBUTING.md) for targeted checks.

Do not add tests by default. Add one for critical behavior, complex logic or a recurring regression. Extend an existing check when possible. Do not lock in creative choices or duplicate the same scenario across suites.

For [Passeig de Gràcia](docs/PASSEIG.md#ride-the-avenue), check the bike view from Plaça de Catalunya to Casa Fuster, including the Jardinets beyond Diagonal. Compare the same 18-second stretch in each light and measure frame times separately from recording.

For [first-person hands](docs/HERO.md#seen-from-half-a-metre), check the grip on all four hire bikes. Steer both ways and brake with a T-shirt and a jacket. Switch between the bike and chase views. Check both the Low and Ultra lever meshes.

For [Barcelona Sants](docs/TRANSIT.md#check-sants-in-the-game), run `node --test tools/transit/sants.test.mjs` for platform and train regressions. Use `tools/transit/sants-walk.mjs` with a route in `tools/transit/sants/` to verify actual gameplay in development and compiled builds. Use a fresh output directory for each run. A same-station boarding check does not verify a metro journey.

The [portrait studio](docs/HEAD-MOTION.md#portrait-studio) runs separately from the game. With its local packed scene present, run `node tools/people/studio/serve.mjs` from the root and open http://127.0.0.1:4782/. Select **Inspect**, drag either head and check that both turn together. With **Neutral**, the mannequin must have no motion points and show 0.0 mm. Open both hair galleries. Check **Bald** in rain with **Clean shave**, then switch to **Samurai knot** and **Full beard**. Change color and watch the jaw while smiling. Check **Wink** at 50% and **Smile**. The mannequin must move immediately. Keep the last finished portrait on screen and hide **Save PNG** until the new Cycles image is ready. Zoom to 2.5×, wait for **Cycles · 2400 px**, pan to both temples and check that the saved PNG has a transparent background. Rebuild the local scene after a groom or palette change.

With `Second-match/` installed beside the first packed scene, check that **Portrait II · Reference** is the only version of Portrait II in the character shortcuts and **+ New**. It has only **Silk fringe**. Compare **Skeptical** and **Eyes shut** on the mannequin and in Cycles. Save a copy with changed eye spacing, switch to **Original** and back, and check the lashes at half wink. Check **Hold for neutral**, **Wet hair** and a 2400 px save.

With the [GNM Head 4.0 model](docs/HEAD-MOTION.md#portrait-studio) installed, open `/?base=reference&generate=467` twice. Check that the face and hair match. Select **Generate** for another draft. On both fitted heads check six starting shapes, 35 face controls and **Peak 0.0 mm** in neutral. Compare seeds 467, 801 and 2115 from the front and turned, smiling and at half wink. Set freckles and skin texture high, then low. Check that only the latest finished Cycles frame replaces the portrait. Check that changing shape keeps age lines and iris settings. **Vary face** and **Original face** must keep the hair. With no model, check eight local shape controls, ten appearance controls and an older recipe.

For [Game actor](docs/FACES.md#character-studio), install the local MakeHuman data, run `node tools/people/studio/serve.mjs --create` and open http://127.0.0.1:4784/. No Blender scene is needed. Compare the six starting faces in neutral and smiling. Check the brows, lines around the eyes and mouth, and lash roots at half wink and eyes shut. Check seed 92011 with **Bald** turned to −70° and tilted 3°. Both views must show a clear profile. Enter an age, change one ancestry influence and check that the others stay fixed. Change nose shape, select **Relative**, undo, then save and reopen the recipe. Check that the cast exports match. Build a temporary `film-` cast and run `node tools/people/faces-check.mjs <id>` before removing the temporary files.

To [check the library](docs/FACES.md#private-mac-library), run `CREATOR_CYCLES=1 node tools/people/studio/serve.mjs 127.0.0.1 4784` with both heads installed. For isolated saves set `VOLTA_STUDIO` to a temporary directory and pass the trusted heads directory as the last argument. Use **+ New** with each fitted head and **Game actor**. In **Create**, edit the face and hair. Switch to **Reference** and use **Back**. Check the edits, open panel and undo history. Repeat with browser Back and Forward. Select **Save as…**. Restart the server. Open **Library**, load each name and verify its settings. Keep the same pose while switching. Hold for neutral and verify **Peak 0.0 mm**. In **Game actor**, switch quickly between starting faces. Check that the portrait clears on a seed change, no intermediate 3D face appears, and **Save PNG** gives the selected actor’s transparent 1200 px Cycles image. The base heads must stay unchanged.

For a [static study](docs/STATIC-STUDY.md), run `tools/people/portraits/capture.py` from the root with private photos, a ZIP or a short clip and a new output directory. Reserve one view for `check`. Reopen `Character.blend` after the importer removes its temporary textures. Render the portrait and inspect the eyes, neck join, profile, feet and `Side-by-side.png`. With `expression_mix` or `gaze`, compare the pupils, lash roots and lip contact in the portrait and front views. Check the chest below the collar for `crewneck`. For either dress, install GNM Body. Check the shoulder seam and ponytail in profile for `evening`. For `crosswaist`, check the straps under the waves, the hands beside the skirt and both heels. With `occlusions`, check the skin at both temples and cheeks. Keep the originals and output outside Git. No game or studio server is needed.

To [tune a static study](docs/STATIC-STUDY.md#tune-against-the-fitting-photos), use `--tune` and read only `Tuning.png` and `measurements.json`. Never tune against the reserved photo. After each change, run `before_after.py` on the two runs and check that only the intended part changed. Keep `GNM_BODY` the same: two identical runs must show 0%. Stop after five rounds without a clear gain.

For [age changes](docs/STATIC-STUDY.md#make-the-same-person-younger-or-older), use `--source-age 49 --age 29 49 69 --neutral --portrait-only`. Check that the mouth stays at rest and the eyes, nose, lip edges and camera do not move. Rebuild a target from a different age's saved recipe and the original photos. Compare the geometry and packed skin maps with the first build.

## Before opening a pull request

When the PR is ready to open, review the final diff once. What gets better, for whom, and what could get worse? Reuse the checks you already ran. Only run extra comparisons if needed to show the benefit or check a likely regression, including game performance. Follow the [pull request guide](CONTRIBUTING.md#opening-a-pull-request) to show the results and any trade-offs in the PR body.

## Deploy after merging

After a merge into `jcllobet/volta`’s `main`, deploy the site and the `volta` Cloudflare Worker to https://tourbarcelona.live. Never deploy from a pull request, a fork or a local branch with unmerged changes.

1. Use a clean checkout of the latest upstream `main` and the Node version in `.nvmrc`. From the repository root, run:

   ```sh
   npm ci && SITE_URL=https://tourbarcelona.live PUBLIC=1 npm run build -- --outDir dist-public
   ```

2. If the build passed, confirm `HEAD` still matches the upstream `main` tip. If it moved, rebuild from the new tip. Run `bash deploy/put.sh dist-public` to check the public files, stamp the page and publish. Never publish the default build or bypass a failed check.
3. Verify with `curl -fsS https://tourbarcelona.live/ | cmp - dist-public/index.html`. Report the deployed commit and whether the live page matched.

Use an authorized local Wrangler login. If access is missing, stop and report the blocker. Never print, commit or paste credentials, `.env` contents or private check output into logs, issues, pull requests or chat.
