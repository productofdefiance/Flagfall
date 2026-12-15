# Brief 047-3 — Night tooling: the board starts a late night, machines at night only, stuck results refresh

| | |
|---|---|
| Game version | **none** (tooling only) |
| Chat name | FF Build 047-3 Night Tooling |
| Lane | Lab (workflows) |
| Rule set | none |
| Date | 15 Dec 2026 (chat FF Main v4.03.00) |
| Goal | The night starts on time on any evening with activity, a late night never eats the Editor's day, and a results delivery stuck on main's old failure fixes itself |
| Branch | Any branch your session may push to, started from `brief/047-3-night-tooling` |
| Flags | closes F047-2-1, F047-2-2 (in `flags/047-2.md`) and F044-3-1 (in `flags/044-3.md`); open new ones in `flags/047-3.md` |
| Waits on | none |
| Order | Can start now; alongside 050 (different files: this one touches only `.github/workflows/`, `sims/lab/` and `sims/status/`, never a game file) |

## Context
The Editor ruled yes on all three on 15 Dec 2026. GitHub starts this repository's scheduled runs hours late (F047-2-1: the 14 Dec night start ran 13.7 hours late; 047-2 made a late night safe and visible, not on time). A late night start also arrives in the Editor's day and the lab runs behind it take all 20 machines (F047-2-2). And a lab results pull request whose checks failed only because of main's own tests gets no new check run after main is fixed, so it waits for a person (F044-3-1, as #148).

## What to build
1. **The board starts the night (F047-2-1).** Whenever the status board workflow runs inside the lab's window (hours from `capacity.json`) and no night checks have run tonight, it starts them by hand: `gh workflow run night-checks.yml --ref main` (a hand start runs at once, and 047-2's once-a-night check counts it, so a later scheduled start stands down).
   - "Tonight" and "has run" follow `sims/lab/night_once.js` exactly (same window start, a queued, running, finished or failed run counts, a cancelled one and a pull request one don't). Reuse it; don't write a second definition.
   - New small script `sims/lab/night_start.js` (pure `decide(runs, now, settings)`, then a CLI that reads the runs with `gh api` and starts the workflow). A new step in `status-board.yml` runs it after the board is built. That file's `actions: read` becomes `actions: write`, nothing else widens.
   - At most one start a night, whatever triggered the board. Never outside the window. If the runs can't be read, start nothing (the scheduled lines are still there).
   - New setting `boardStartsNight: true` in `capacity.json` (off switch). The step writes one line to its summary saying what it did and why.
2. **All 20 machines only inside the window (F047-2-2).** In `capacity.js`, the nightly chain (`workflow_run`) takes the night share only when `isNight(now)`. Outside the window it takes the daytime share like any run (quiet, busy or big-busy, with waves). `rush` is unchanged (still all machines), and a run started inside the window keeps the share it chose at its start.
3. **Stuck results delivery fixes itself (F044-3-1).** In `sims/lab/refresh.sh`, a `lab/*` pull request that is behind main with no conflict, and whose latest `checks` run on its head has failed, gets main merged in, pushed, its checks restarted through `start_checks_unless_key` and auto-merge turned on again, like the conflict case already does. A delivery that is behind main with passing or running checks stays left alone, as now. The existing guard stays: if the result differs from main outside `results/` and `studies/`, leave it and warn. A merge happens once per move of main (after it the branch is up to date), so a delivery that really fails cannot loop.
4. **Tests.**
   - `test_night_start.js` (new, with an `@test` line): in the window with no run → start; with a queued, running, finished or failed run → no; only a cancelled run → start; outside the window (both edges: 6:59 pm and 4:00 am ET, winter and summer time) → no; switch off → no; runs unreadable → no; a hand start counts for `night_once` so a later scheduled start stands down.
   - `test_capacity.js` gains: the nightly chain at 8:49 am ET with a busy repository gets the busy share, not 20; at 9 pm and 3:59 am it gets 20; at 4:00 am it doesn't; `rush` still gets 20 at any hour.
   - `test_workflows.js` gains: `status-board.yml` has `actions: write` and the step, the step's command is exactly the dispatch of `night-checks.yml` on `main`, and no other permission grew.
   - `test_deliver.js` (it runs shell scripts against a local remote with a stand-in `gh`) gains refresh cases: behind main, no conflict, failed checks → main merged and pushed, checks restarted only when the workflow token is in use; behind main with passing checks → untouched; a change outside `results/` and `studies/` → untouched with a warning; up to date with failed checks → untouched.
   - The workflow files still parse (044-2's guard).

## Must not change
No game file; no release run. The night checks' content and schedule lines, the once-a-night check, the lab's planner, the capacity numbers (only the one decision in item 2), how results are delivered or merged apart from item 3, the board's layout (the board already shows the night's run; no new line needed).

## Primer
None: tooling only.

## Bot minimum
n/a.

## The Editor's hands-on check
None. The first evening after merge, the Actions tab shows a hand-started night-checks run soon after 7 pm ET (or a scheduled one if GitHub was on time), and any backup start that follows is a cancelled run.

## Report back
Which part of the 15 Dec night (first line, a backup or the board) started it, from the API, if the data exists by then. For item 1: the evening's timeline in one line each (window opened, board's start or why it did not start, night checks start). A note for the Editor on how to switch it off (`boardStartsNight`). Anything in `refresh.sh` you could not test against a stand-in `gh`, and why.

---

## Report
*Filled in by Claude Code.*

- **What's in:** all four items. (1) The status board starts tonight's night checks by hand when it runs inside the window and none have run tonight: new `sims/lab/night_start.js` (pure `decide(runs, now, settings)` built on `night_once.js`'s `tonights()`, so "tonight" and "has run" are the same definition), two steps in `status-board.yml` right after the board is built (ask, then `gh workflow run night-checks.yml --ref main`), `actions: read` → `write`, off switch `boardStartsNight: true` in `capacity.json`. Outside the window it asks GitHub nothing; if the runs can't be read it starts nothing; both steps are `continue-on-error`, so a failed start never stops the board. (2) `capacity.js`: the nightly chain takes all 20 only when `isNight(now)`; outside it, the quiet, busy or big-busy share (with waves), and its summary line says "Day (the nightly chain, started late)". (3) `refresh.sh`: a `lab/*` delivery behind main with no conflict whose latest `checks` run on its head ended `failure` or `timed_out` gets main merged in, pushed, its checks restarted through `start_checks_unless_key` and auto-merge on again; passing, running or unreadable checks: left alone; a difference from main outside `results/` and `studies/`: left with a warning. (4) Tests below.
- **Anything beyond the brief, and why:** `timed_out` counts as failed in item 3 (a timed-out checks run is stuck the same way). Both night-start steps are `continue-on-error` (a failed start must not stop the board from publishing). Nothing else.
- **Checks run and results:** session runs, all passing: `test_night_start.js` (new, 32 checks), `test_capacity.js` (45, 8 new), `test_workflows.js` (5 new), `test_deliver.js` (10 new refresh cases against a local remote and a stand-in `gh`), `test_night_once.js`, `tools/test_workflows_yaml.js` (every workflow parses), `run-tests.js --check` (77 files declare how they run), and the other quick `sims/` tests (`test_cancel`, `test_lead`, `test_sideturn`, `test_stall`, `test_release_checks`, `test_board`, `test_flag_guard`, `test_page`, `test_results_pin`, `test_trends`). Fail-on-old: the new `test_deliver` cases fail 7 times on the old `refresh.sh`, the new `test_capacity` cases 5 times on the old `capacity.js`. Skipped here: the game tests, regression hashes and the full quick run (no game file, brain or rule touched; the full quick run timed out in this session at 10 minutes). GitHub's checks run them all. No release run: the game key is unchanged.
- **The 15 Dec night, from the API:** the night that began 14 Dec 7 pm ET (15 Dec 00:00 UTC) has, as of 15 Dec 10:15 UTC (5:15 am ET), no night-checks run on main at all: the 00:07 first line and both backups (00:37, 01:37) have not started (the last scheduled run is 14 Dec 13:49 UTC). Timeline: window opened 7:00 pm ET → no hourly board run inside the window (GitHub ran the hourly board only at 6:20 pm ET and then not again; it has run about twice a day lately) → the board ran four times on pull request changes, 9:12 to 9:38 pm ET: with this build the first of those would have started the night at 9:12 pm ET → the night checks have not started. The night of 15 Dec ET (window opens 16 Dec 00:00 UTC) hadn't come when this Report was written.
- **Bot minimum:** n/a
- **Primer:** none
- **Known gaps:** (a) F047-3-1: not proven that the lab follows a night started with the workflow's own token (see the flag; check it the first evening). (b) The board only starts the night on an evening with some activity: GitHub's hourly board is late too, so a quiet evening still waits for a late schedule. Count missed nights for a week, as F047-2-1 recommended, before anything bigger. (c) In `refresh.sh`, the stand-in `gh` can't test GitHub's side: that `head_sha` finds the run the pull request page shows, that a restarted checks run on the merged head turns the pull request green, or that auto-merge then merges it. The script's own decisions (merge, push, restart, warn, leave) are all tested against a real local git remote. (d) Two board runs within a few seconds could both start the night (the second wouldn't see the first's run yet); the board runs one at a time, so this needs GitHub to list a new run more slowly than the board takes to finish and restart. Worst case: two night runs, which `night_once` already calls better than none.
- **How to switch the board's night start off:** in `sims/lab/capacity.json`, change `"boardStartsNight": true` to `false` (a one-line pull request). The scheduled starts carry on as before.
- **Flags closed / opened:** closed F047-2-1 and F047-2-2 (`flags/047-2.md`), F044-3-1 (`flags/044-3.md`). Opened F047-3-1 (`flags/047-3.md`).
- **Pull request:** https://github.com/productofdefiance/Flagfall/pull/160 (branch `claude/busy-babbage-lhrzxz`).
