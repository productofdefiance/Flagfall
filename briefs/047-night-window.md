# Brief 047 — The lab's night window

| | |
|---|---|
| Game version | none (no game file changes; the number is counted at merge) |
| Chat name | FF Build 047 Night Window |
| Lane | Lab |
| Rule set | none (tooling) |
| Date | 13 Dec 2026 (chat FF Main v4.01.02) |
| Goal | Full machine time from 7 pm to 4 am ET, with the night checks and the queued lab runs starting at the window's start |
| Branch | Any branch your session may push to, started from `brief/047-night-window` |
| Flags | none to close; open new ones in `flags/047.md` |
| Waits on | none |
| Order | Can start now; alongside anything. Touches no game file, so no release run |

## Context
The Editor, 13 Dec: the lab's full-machine night (11 pm to 7 am ET, `sims/lab/capacity.json`) doesn't fit his schedule; it should be 7 pm to 4 am ET until 28 Dec 2026, when his schedule changes again. The window alone isn't enough: queued job orders only start after main's night checks (`lab.yml`, `workflow_run` on `night-checks`), and those are scheduled at 08:07 UTC (3:07 am ET in winter). Moving only the window would give the queue one hour of full machines. The tooling freeze is in force (the Editor, 13 Dec); this build is its allowed exception: a schedule change plus one agreed repair, no new tooling.

## Scope
In: the three schedule values below, the comments and tests that state them, and the one-line flag auto-merge repair. Out: any other lab, status or workflow change; F044-4 (waits for the next build that touches release-run delivery, after the freeze).

## What to build
1. `sims/lab/capacity.json`: `nightStartHourET` 19, `nightEndHourET` 4. The window wraps midnight; `capacity.js` already handles a start hour above the end hour.
2. `.github/workflows/night-checks.yml`: the schedule becomes `cron: "7 0 * * *"` (00:07 UTC: 7:07 pm ET in winter, 8:07 pm in summer time). Update the header comment to say so. The queued lab runs follow the night checks as today; no change to `lab.yml`'s trigger.
3. Every comment, test and doc that states the old hours or 08:07 UTC says the new ones: at least `sims/lab/test_capacity.js` (its night and day cases), `results/README.md` and `CLAUDE.md` if either names the hours. Change test cases to the new window; don't delete them.
4. The flag auto-merge repair (agreed in the trunk's Next actions, 12 Dec): `.github/workflows/flag-automerge.yml` runs on `pull_request_target` in place of `pull_request`, so a pull request that edits that workflow can't run its own edited copy. Safe because the job already checks out only `main` (sparse `sims/status`). Keep every other line; keep its `if:` guard on the head repo; check `test_workflows.js` still passes or update it to expect the new event.
5. One line in `CLAUDE.md`'s lab section: the night window and the night-checks time are the Editor's schedule, set in `capacity.json` and `night-checks.yml`; change both together.

## Rules it touches
None in the game. In the lab: daytime and night shares (`capacity.js`), the nightly chain (night checks, then queued orders), the status board's Queue line (reads the same settings). Each keeps its test.

## Bot minimum
n/a: nothing the bot does changes.

## Primer
none: no rule, unit or action changes.

## Must not change
Every preset plays and replays identically (no game file is touched, so the replay hashes equal main's). The day share, `reserveForChecks`, rush and the release run's share are unchanged.

## Checks before opening the pull request
- Every check in `README.md` that a tooling change needs passes (`sims/lab/test_*.js`, `test_workflows.js`); no slow simulations (no game file changes).
- `node -e` on `capacity.js`: 7:30 pm ET and 3:59 am ET are night, 4:30 am and 6:59 pm ET are day, in winter and summer time.

## The Editor's hands-on check
None to play. After the merge: the next evening, the status board's Results line shows the night checks at about 7:10 pm ET.

## Report back
The three new values, the files changed, the test cases changed, and whether the auto-merge workflow ran on its new event in this pull request's own flags-only test (or why it couldn't).

---

## Report
*Filled in by Claude Code.*

- **What's in:** the three values: `nightStartHourET` **19**, `nightEndHourET` **4** (`sims/lab/capacity.json`), night checks at `cron: "7 0 * * *"` (00:07 UTC: 7:07 pm ET winter, 8:07 pm summer). Files: `capacity.json`, `night-checks.yml` (cron and header comment), `flag-automerge.yml` (`pull_request_target`, every other line kept, the head-repo and Draft guard kept), `sims/lab/test_capacity.js`, `sims/status/test_flag_guard.js`, `README.md` (night-checks time), `CLAUDE.md` (one line in the lab section), plus `releases/047.json` (none) and `changelog/047.md`. `results/README.md` names no hours: unchanged.
- **Test cases changed:** `test_capacity.js`: the 11:30 pm / 6:30 am night cases and the 7:30 am day case became 7:30 pm and 3:30 am (night) and 4:30 am (day), plus 6:59 pm (day). The daylight-saving cases moved to the new edges, winter and summer: 7:30 pm and 3:59 am are night, 4:30 am and 6:59 pm are day, and 00:07 UTC falls inside the window in both. On the old window these cases give 7 failures; on the new one 38 checks, 0 failures. `test_flag_guard.js`: expects `pull_request_target` and fails if a plain `pull_request` event comes back.
- **Did the auto-merge workflow run on its new event in this pull request?** No, and it can't. On `pull_request`, GitHub reads this pull request's copy, which no longer listens for it; on `pull_request_target`, GitHub reads main's copy, which still listens only for `pull_request`. So in this one pull request the workflow doesn't start at all (and it isn't flags-only anyway). The first real test is the first flags-only pull request after the merge: it should show "flags merge themselves" with the event `pull_request_target` in the Actions tab.
- **Anything beyond the brief, and why:** none.
- **Checks run and results (paste regression hashes):** after `stamp-version.js --local`: every `sims/lab/test_*.js`, `sims/status/test_*.js` and `tools/test_*.js` passes (16 files, 0 failures), including `test_workflows.js` and `test_workflows_yaml.js`; `run-tests.js --check` passes (68 files). The brief's `node -e` check: 7:30 pm and 3:59 am ET are night, 4:30 am and 6:59 pm ET are day, in winter (14 Dec) and summer (1 Jul). Session run (GitHub's queue was over 20 minutes deep; the Editor said yes): `run-tests.js --level quick`, all 67 test files pass, 21 minutes. GitHub's own checks still decide the merge. Skipped: `regress_engine.js` and every game check, because no game file is touched (the replay hashes are main's by construction).
- **Baseline table (rule changes only):** n/a
- **Bot minimum (met / not met, with numbers):** n/a
- **Primer (lessons added or changed, or none):** none
- **Settings review (brain builds only):** n/a
- **Known gaps:**
  - The change back on 28 Dec doesn't happen by itself: it needs a brief (the same two files).
  - From 7 pm to 4 am a lab run takes all 20 machines with no reserve, so a pull request's checks opened in that window can wait behind it. That was true of the old window too; it now covers the evening.
  - The nightly chain always takes all 20 machines whatever the hour (it's started by the night checks, not the clock). If GitHub runs the 00:07 UTC schedule late (Brief 021 saw a 3:07 am run start at 12:17 pm), the queued runs still take every machine in the daytime. Unchanged by this build.
  - The night checks' results pull request title uses the UTC date, so from now on it reads the next day's date (a 7:07 pm 13 Dec run is titled 14 Dec). The results themselves are filed under the ET date. Cosmetic; left alone under the freeze.
  - `sims/status/test_board.js` keeps a sample run time of 08:07 UTC: it tests how a time is shown, not the schedule.
- **Flags closed / opened:** none.
- **Pull request:** #144 (https://github.com/productofdefiance/Flagfall/pull/144), branch `claude/happy-darwin-jozdio`.
