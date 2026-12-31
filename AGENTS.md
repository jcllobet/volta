# Volta

## Testing

Verify changes in the running game. Run only the checks relevant to the change. Use `npm test` for a quick check across systems. See [CONTRIBUTING.md](CONTRIBUTING.md) for targeted checks.

Do not add tests by default. Add one for critical behavior, complex logic or a recurring regression. Extend an existing check when possible. Do not lock in creative choices or duplicate the same scenario across suites.

The [portrait studio](docs/HEAD-MOTION.md#portrait-studio) runs separately from the game. With its local packed scene present, run `node tools/people/studio/serve.mjs` from the root and open http://127.0.0.1:4782/. Drag either head and check that both turn together. With **Neutral**, the mannequin must have no motion points and show 0.0 mm. Open both hair galleries. Check **Bald** in rain with **Clean shave**, then switch to **Samurai knot** and **Full beard**. Change color and watch the jaw while smiling. Check **Wink** at 50% and **Smile** before and after **Cycles** replaces the portrait preview. Zoom to 2.5×, wait for **Cycles · 2400 px**, pan to both temples and check that the saved PNG has a transparent background. Rebuild the local scene after a groom or palette change.

With the separate local `work/characters/Second/` profile installed, start it on port 4783 as described in the portrait studio guide. Open **Show all 14** and switch between **Short**, **Medium** and **Long**. Check **Pixie**, **Beach waves** and **Twin braids**. Collapse the strip and confirm that the selected cut stays visible. Check the nose stays in view at both profiles, **Wink** at 50%, **Hold for neutral**, **Wet hair**, and a 2400 px save. The default portrait must still open on port 4782 with its own cache and appearance controls.

## Pull requests

Before you change the code, decide who benefits, how to show the improvement and what could get worse. Record a baseline on the base branch. Repeat the same scenario on your branch and check for regressions. If the change could affect game performance, measure it even when speed is not the goal.

Follow the [pull request guide](CONTRIBUTING.md#opening-a-pull-request). Show the before and after evidence in the PR body. Explain whether the benefit is worth the cost. Report regressions and gaps in verification.

## Deploy after merging

After a merge into `jcllobet/volta`’s `main`, deploy the site and the `volta` Cloudflare Worker to https://tourbarcelona.live. Never deploy from a pull request, a fork or a local branch with unmerged changes.

1. Use a clean checkout of the latest upstream `main` and the Node version in `.nvmrc`. From the repository root, run:

   ```sh
   npm ci && SITE_URL=https://tourbarcelona.live PUBLIC=1 npm run build -- --outDir dist-public
   ```

2. If the build passed, confirm `HEAD` still matches the upstream `main` tip. If it moved, rebuild from the new tip. Run `bash deploy/put.sh dist-public` to check the public files, stamp the page and publish. Never publish the default build or bypass a failed check.
3. Verify with `curl -fsS https://tourbarcelona.live/ | cmp - dist-public/index.html`. Report the deployed commit and whether the live page matched.

Use an authorized local Wrangler login. If access is missing, stop and report the blocker. Never print, commit or paste credentials, `.env` contents or private check output into logs, issues, pull requests or chat.
