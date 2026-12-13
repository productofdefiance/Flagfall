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
  - **Version tags.** New `tools/tag-versions.js`, run by `play-links.yml` on every publish of main, as a last step after the publish (push only; skipped when the publish was overtaken, and the next one catches up). It takes the versions and their commits from `stamp-version.js`'s count (the same history `--history` prints; the counting is untouched), tags each version `vX.YY.ZZ` on the first main commit that produced it, and pushes all new tags in one atomic push, never forced. **Annotated tags**, chosen because the Tags page then shows what each version was ("Flagfall: Arena v4.02.00 · Brief 043 · YY · Build 39"), dated with the commit's own date so they list in merge order. A tag already on the right commit is skipped, so a second run pushes nothing. A tag on another commit stops the step red, pushes nothing and asks for an `ASK`. **Backfill:** no separate script. The first publish after this merges (adding `releases/048.json` triggers it) finds all 16 tags missing and pushes them. **Baseline (F048-1, the Editor: yes):** v3.20.00 is tagged on 94acfcb, the commit `releases/BASE.json` names, with the message "baseline (Brief 031)".
  - **F044-4.** The status board now reads the lab workflow's own runs on main (GitHub's API; the board already does this for the checks workflow). If main's newest finished lab run failed or was cancelled, and some version had neither a release folder nor a same-games line in `results/` when the run started, that version's release run failed before filing. It shows in brief 044's Broken row: "v4.02.00's release run failed before filing its results." (or "was cancelled"), with "Open the failed run" linking to the run, and in BOARD.md as "(release run failed)". It clears when a later lab run passes, or when the version's folder reaches `results/` (its own checks then decide, as in 044), or when a filed pass for the same or a newer version exists. **Why not a stub folder:** the lab's planner reads `results/` to decide which versions still need a release run, so a stub would either be counted as filed (and never replayed) or need special cases in the planner, `index.js`, Trends and the results README. A stub would also travel by the same delivery pull request that can fail. Reading the API needs no new file, no new workflow and no change to results.
  - Docs: one line in `CLAUDE.md` (version tags). `README.md` checks list gains `node tools/test_tag_versions.js`. `results/README.md` unchanged (no stub folder).
- **Tags the backfill will create** (dry run against main after 047 merged, `node tools/tag-versions.js --dry-run --ref origin/main`):
  v3.20.00 on 94acfcb (baseline), v3.20.01 and v3.20.02 on aaa7a0f (031 and 032 merged in one commit, so both tags sit on it), v3.21.00 5a73feb, v3.22.00 5d88529, v3.22.01 38ed9b8, v3.23.00 97c320e, v3.24.00 6f20e4e, v3.25.00 7edf331, v4.00.00 c5816ab, v4.00.01 9c531c8, v4.00.02 da438df, v4.01.00 d8a284e, v4.01.01 c84cd13, v4.01.02 dc803b0, v4.02.00 49c4fbd. 16 tags. This build's own bump is `none`, so it adds no new version.
- **Versions the backfill couldn't place:** everything older than v3.20.00. `--history` starts at the baseline, so it can't name the commit that first produced them, and they stay untagged. v3.20.00 is tagged on the baseline commit (F048-1).
- **Anything beyond the brief, and why:** a check in `sims/lab/test_workflows.js` that the tag step runs only on main's publish, after the publish, with no force or delete. It guards "tags never move" in the workflow as well as in the script.
- **Checks run and results (paste regression hashes):** all pass: `sims/lab/` self_test, test_stall, test_lead, test_capacity, test_deliver, test_workflows, test_cancel, test_release_checks, test_sideturn; `sims/status/` test_board (164 checks, 14 new for F044-4), test_page, test_trends, test_flag_guard; `tools/` test_tools, test_count_git, test_tag_versions (new, 14 checks), test_workflows_yaml; `run-tests.js --check`; `check-release.js` on this pull request (OK, bump none). `stamp-version.js --history` before and after the build: byte-identical (`cmp`), latest entry v4.02.00 · Build 39 · 043 · 49c4fbd. Replay hashes: **not run**. The build changes no file in `board/` (`git diff origin/main -- board/` is empty). Synced with main once after 047 merged; no overlapping files, so they can't differ; the slow run was skipped as CLAUDE.md's Process rule allows. GitHub's "version check and replay hashes" passed. GitHub's first rules run caught a gap in the new tag test: it relied on the session's git identity, which GitHub's test machine doesn't have. The test now sets its own identity, and GitHub's checks are all green on the fixed commit. Live check: the new board function run against main's real lab runs and `results/` gives "not broken" (newest finished run passed), and with the in-progress v4.02.00 run pretended cancelled it gives "v4.02.00's release run was cancelled before filing its results" with that run's link.
- **Baseline table (rule changes only):** n/a
- **Bot minimum (met / not met, with numbers):** n/a
- **Primer (lessons added or changed, or none):** none
- **Settings review (brain builds only):** n/a
- **Known gaps:** a release run whose delivery pull request never merges is still not shown (F048-2). A failed lab run on main counts as the oldest unfiled version's failed release even when the failure was in a study it also played. That is deliberate: the release wasn't filed either way. Between a failed lab run that did deliver and its delivery pull request merging (minutes), the row can show Broken briefly. Tagging runs only on main's publish, so the tags appear after this merges (the Editor's Tags page check).
- **Flags closed / opened:** closed F044-4 (flags/044.md). Opened two in flags/048.md: F048-1 (tag the baseline v3.20.00) is closed, the Editor said yes and it's built here; F048-2 (stuck delivery pull request) is OPEN, agreed for the next lab build.
- **Pull request:** #145, branch `claude/loving-gates-mnbjdc`, started from `brief/048-lab-prep` with main merged in (already up to date).
