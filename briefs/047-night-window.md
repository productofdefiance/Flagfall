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
