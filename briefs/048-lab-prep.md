# Brief 048 — Version tags on main, and a failed release run shows

| | |
|---|---|
| Game version | none (no game file changes; the number is counted at merge) |
| Chat name | FF Build 048 Lab Prep |
| Lane | Lab |
| Rule set | none (tooling) |
| Date | 13 Dec 2026 (chat FF Main v4.01.02) |
| Goal | Every published version of main carries a git tag vX.YY.ZZ, older ones included; a release run that fails before filing its results marks main Broken on the status board |
| Branch | Any branch your session may push to, started from `brief/048-lab-prep` |
| Flags | F044-4 (close it) |
| Waits on | none |
| Order | Can start now, alongside 046 and 047. 047 touches `night-checks.yml`, `capacity.json` and `flag-automerge.yml`; this build shouldn't need those files. If both touch one file, whichever merges second syncs once |

## Context
The Editor, 13 Dec: get both done before any tooling freeze, so nothing on the coaching kit's path needs a tooling build later. Version tags were his ask of 12 Dec (Roadmap, coaching kit): each published version tagged vX.YY.ZZ, older ones tagged from merge order, so Flagfall Seasons (and any later "replay an old match on its own version" work) can fetch the game at a pinned version. F044-4 (flags/044.md, brief 044): the status board's "main is broken" (F038-2) only sees a release run whose folder reached `results/` with `tables/checks.csv`; one that failed before filing (cancelled, or its delivery pull request never merged) leaves main looking healthy while the checks workflow on main still catches the rest.

## Scope
In: the two items below, their tests, and the docs lines that describe them. Out: any change to how versions are counted (`tools/stamp-version.js`'s counting stays exactly as brief 031 made it), any status page layout change beyond the existing Broken row, the night window (brief 047), anything that touches a game file.

## What to build
1. **Version tags on main.**
   - When main is published (`play-links.yml`, the job that already stamps the counted version), tag the commit that produced each new game version as `vX.YY.ZZ` (lightweight or annotated, your choice; say which) and push the tag. A version is new when the count changes (`stamp-version.js --print` before and after, or its `--history`).
   - Backfill once: every version in `stamp-version.js --history` since `releases/BASE.json` gets its tag on the main commit that first produced it. Versions before the baseline: tag only those the history can name exactly; list any it can't in the Report, don't guess.
   - Tags never move and are never deleted. If a tag already exists on another commit, stop and raise an `ASK` (it would mean the count changed).
   - A revert or follow-up keeps the rule of brief 031 (its own releases file, its own new version): no retagging.
   - A test (`// @test` line, quick) that checks the tag names `--history` would produce against the tags pushed, in a fixture repo, and that a second run pushes nothing.
2. **F044-4: a failed release run shows as Broken.**
   - When a release run on main fails or is cancelled before filing its results, the status board's "main is broken" row shows it, with a link to the failed run, using brief 044's existing Broken row and wording. It clears when a later release run for the same or a newer version passes, as the row clears today.
   - Do it the simplest way that doesn't add a workflow: either the lab files a small stub run folder for the failed release (`run.json` with the version, `status: failed`, the run link; no games) that the board already reads, or the board reads the lab workflow's last release run result directly. Say which and why.
   - A test with a fixture for each case: release passed, release failed before filing, release cancelled, a later pass clears it.
3. Docs: one line each in `CLAUDE.md` (version tags exist, never moved, written by publishing only) and in `results/README.md` if a stub folder is added.

## Rules it touches
None in the game. In the tooling: publishing and stamping (brief 031), the status board's Broken state (briefs 038 and 044), results delivery (`deliver.sh`, brief 027). Each keeps its existing tests.

## Bot minimum
n/a: nothing the bot does changes.

## Primer
none: no rule, unit or action changes.

## Must not change
Every preset plays and replays identically (no game file touched; the replay hashes equal main's). The counted version, build number and date of every existing version are unchanged (`stamp-version.js --history` before and after the build match exactly). No existing results folder is edited.

## Checks before opening the pull request
- Every tooling check in `README.md` passes (`sims/lab/test_*.js`, `sims/status/test_*.js`, `test_workflows.js`, the version tests); no slow simulations.
- `stamp-version.js --history` output pasted before and after: identical.
- The backfill run on a copy of the repository: the list of tags it would create, pasted in the Report.

## The Editor's hands-on check
After the merge: the repository's Tags page (github.com/productofdefiance/Flagfall/tags) lists the versions, newest v4.02.00 or later. Nothing to play.

## Report back
The tag list, which tagging and which F044-4 approach was chosen and why, and any version the backfill couldn't place.

---

## Report
*Filled in by Claude Code.*

- **What's in:**
- **Anything beyond the brief, and why:**
- **Checks run and results (paste regression hashes):**
- **Baseline table (rule changes only):** n/a
- **Bot minimum (met / not met, with numbers):** n/a
- **Primer (lessons added or changed, or none):** none
- **Settings review (brain builds only):** n/a
- **Known gaps:**
- **Flags closed / opened:**
- **Pull request:**
