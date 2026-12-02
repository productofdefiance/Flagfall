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
- **Anything beyond the brief, and why:**
- **Checks run and results (paste regression hashes):**
- **Baseline table (rule changes only):**
- **Bot minimum (met / not met, with numbers):**
- **Settings review (brain builds only): settings with no effect found; settings that seem to be missing (with evidence):**
- **Known gaps:**
- **Flags closed / opened:**
- **Pull request:**
