# Brief 038 — Lab: a release run passes only when every release check reported

| | |
|---|---|
| Game version | **none** (tooling; no game file). Add `releases/038.json` (`"bump": "none"`, `"rules": null`, `"brain": null`, `"ui": null`) and `changelog/038.md` |
| Lane | Lab (tooling) |
| Rule set | none |
| Date | 2 Dec 2026 |
| Goal | The lab's release verdict (the pull request comment, the main run, and the "skip, a run with this key already passed" decision) says passed only when every release check of the run reported success. A check that was cancelled, timed out or never wrote its line counts as failed and is named |
| Branch | Any branch your session may push to, started from `brief/038-release-checks-all-report` |
| Flags | Close F033-6 (`flags/033.md`). Open new ones in `flags/038.md` |
| Waits on | none |
| Order | **Can start now.** Must merge before 012 (the Editor, 2 Dec; in 012's Waits on row): Cavalry's release run is the longest yet, and its verdict must be trustworthy |

## Context
Found by brief 033's build (F033-6), confirmed in review (chat FF Cavalry v3.21.00): `checksVerdict` in `sims/lab/release_files.js` judges only the lines present in the run's `tables/checks.csv`. A release check that is cancelled or runs out of time writes no line, so the run is posted as `release-checks: passed`. On pull request #85 this happened three times (the regression-hash check at its 2-hour limit twice, and once cancelled by a sync push), and because of one such "passed", the next lab run skipped the release checks on the synced head. The review had to check every job by hand. The Editor said yes to this fix on 2 Dec.

## Scope
In: the release verdict on pull requests and on `main`; the skip decision that reads it (brief 031-2); the comment's wording; tests.
Out: any game file; which checks run, their time limits, or their order; the release run's games or seeds.

## What to build
1. **The expected list.** The verdict knows which release checks a run should have, from the same source that builds the release-check matrix (`tools/run-tests.js` and the workflow), never a second hand-kept list, so the two can't drift.
2. **Missing = failed.** A run passes only when every expected check has a line and every line is `success`. A check with no line is failed and named as `<name> (no result: cancelled or timed out)`. An extra, unexpected line is reported but doesn't by itself fail the run.
3. **Everywhere the verdict is read:** the pull request comment's machine line and its visible text, the pull request's lab run turning red (031-2's F031-2-2), the run on `main` (the board shows Broken), and the planner's "a run with this key already passed, skip it" (031-2), which must no longer reuse a run with a missing check.
4. **Old comments.** A comment posted before this build that says passed is believed only if its run's `checks.csv` has every expected check; otherwise the key is played again once (say in the Report how many open pull requests that touches; today: #85 if still open).

## Rules it touches
None in the game. Tests (extend the release-files tests, with their `// @test` line):
- All six lines present, all success → passed.
- Five lines, regression hashes missing → failed, naming it with "(no result: cancelled or timed out)".
- A line `cancelled` or `timed_out` → failed (as today), named.
- An extra unknown line, all expected present and success → passed, the extra listed.
- The expected list equals the release-check matrix's names (a test that fails if someone adds a check to one and not the other).
- The planner doesn't skip a key whose only posted run lacks a check; it does skip a key with a complete passed run.

## Bot minimum
n/a: nothing the bot does changes.

## Must not change
- Every game file is byte-identical to `main` (no release run for this build).
- A complete passing run is posted exactly as today.
- Brief 036's push gate and 036-2's job-order wake-up.

## Checks before opening the pull request
- Every check in `README.md` passes (game checks may be skipped locally: no game file changed; say so).
- The new tests pass.

## The Editor's hands-on check
None to play. In the Report, one example of the new comment line for a run with a missing check.

## Report back
- Where the expected list comes from, in one line.
- Which open pull requests (if any) will have a release run played again because of point 4.

---

## Report
*Filled in by Claude Code.*

- **What's in:**
  - **Where the expected list comes from:** the `release-checks` matrix in `.github/workflows/lab.yml` plus each machine's tests from `tools/run-tests.js` (release level), both read as they are at the commit played (`expectedChecks` in `sims/lab/release_files.js`). 56 names today.
  - **Missing = failed.** `checksVerdict(text, expected)` passes only when every expected check has a line and every line is `success`. A missing one is named `<name> (no result: cancelled or timed out)`. An unexpected line is listed and fails the run only if its own outcome isn't success. An expected list that can't be worked out fails the run (fail closed).
  - **Everywhere it's read.** The merge job's "Gather the release checks" step works out the list and adds a `<name>=no_result` line for each check that never reported. From then on every reader sees the gap: the comment (machine line and visible text), the pull request's red lab run, the run folder (`tables/checks.csv` and the Checks line in `SUMMARY.md`), and `main`'s backlog (`filed`, `pending`), which plays the version again and leaves it Broken after two tries (031-2).
  - **The planner's skip.** On a pull request, a key counts as done only with a passed comment judged against the list (`planKeys`).
  - **Old comments (point 4).** A passed comment from before this build carries no `release-expected` line, so it isn't believed and its key is played once more. **Open pull requests touched: none.** #85 has merged; the only open one, #104 (039 UI), has no release comment.
  - Example comment lines for a run whose hashes never reported:
    ```
    <!-- release-key: 0123456789abcdef -->
    <!-- release-expected: 56 -->
    <!-- release-checks: failed (regression hashes (no result: cancelled or timed out)) -->
    ```
    The summary above them reads `**Checks:** FAILED: regression hashes (no result: cancelled or timed out)`.
- **Anything beyond the brief, and why:**
  - The brief assumes six lines (one per machine). `checks.csv` actually has one line per test: 56 at the moment, plus `regression hashes`. The expected list follows the real names. The brief's six-line cases are tested as written.
  - A complete passing comment gets one more **hidden** line, `<!-- release-expected: N -->`. The visible text and the `release-checks: passed` line are unchanged. Without it, the planner can't tell a new pass from an old, unchecked one (point 4).
  - A release run on `main` now turns its lab run red when its checks failed, matching the pull request side (point 3). The board doesn't read it yet: see F038-2.
  - Checked against real filed runs: the list rebuilt at each run's own commit matches v3.23.00 exactly (56 of 56, passed). It finds `regression hashes` missing in v3.21.00 and v3.22.01 (also v3.20.01). Those runs stay judged as filed: see F038-1.
- **Checks run and results (paste regression hashes):** quick `rules` job 39 of 39 pass (session run). `test_release_checks.js` 47 of 47 pass (new 038 cases: six present, five with the hashes missing, cancelled and timed_out, an unknown extra line, expected list equals the matrix, the planner's skip and no-skip, old comments, CLI). `run-tests.js --check` passes. No game file changed (`git diff main -- board/` is empty), so I skipped the regression hashes and the slow, brains, invariants and board jobs locally. No release run for this build.
- **Baseline table (rule changes only):** n/a.
- **Bot minimum (met / not met, with numbers):** n/a (nothing the bot does changes).
- **Settings review (brain builds only):** n/a.
- **Known gaps:** the planner believes a comment's `release-expected` line without re-checking its count (only the lab's own comments are read, so a hand-written one can't fake it). Runs filed on `main` before this build keep their old verdict (F038-1).
- **Flags closed / opened:** closed F033-6. Opened F038-1 (the three old runs with no hashes line) and F038-2 (the board doesn't show `main`'s release verdict).
- **Pull request:** #105 (https://github.com/productofdefiance/Flagfall/pull/105), branch `claude/gracious-johnson-2s5lt2`.
