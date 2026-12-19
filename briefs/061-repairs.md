# Brief 061 — Repairs: results refresh, night checks, board alarms

| | |
|---|---|
| Game version | none (tooling only: no `board/` file changes) |
| Chat name | FF Build 061 Repairs |
| Lane | Lab |
| Rule set | none |
| Date | 19 Dec 2026 |
| Goal | Three small tooling repairs, so the board stops crying "Main is broken" for things that aren't, and a night's checks can't silently die. |
| Branch | Any branch your session may push to, started from `brief/061-repairs` |
| Flags | none open (the three items come from the Dev Handover's Open questions) |
| Waits on | none |
| Order | can start now, alongside 060 (no shared files: this touches `sims/lab/`, `sims/status/` and `.github/` only) |

## Context
Allowed under either tooling-freeze option (repairs). Three things went wrong in the last week, each small, all in the same corner of the tooling:
1. **A results pull request stuck for 14 hours (19 Dec).** Lab delivery #184 conflicted with main in `results/same.csv` as well as the two index files. `sims/lab/refresh.sh` only resolves `results/INDEX.md` and `results/index.csv`, so it left #184 alone with a warning, and after `STUCK_HOURS` the board showed "Main is broken". Chat FF Main v4.06.01 fixed it by hand: merged main, kept both rows of `same.csv`, ran `node sims/lab/index.js --rebuild`, pushed (commit "Results refresh by hand…" on `lab/20261219-043408-50420395273`).
2. **The night checks of 17 to 18 Dec never finished.** The run that started about 11:59 pm ET (18 Dec, about 04:59 UTC) played about 2 hours and ended cancelled; a later scheduled start stood down as "already ran", so that night filed nothing. The chat that saw it guessed "a backup start cancelled a running check" (not isolated). Note: the `full checks` job has `timeout-minutes: 120`, and a job that hits its timeout ends as cancelled. That fits "played 2 hours" at least as well, and night tests grow with every brain (each adds a night count). Find out which.
3. **A false "Main is broken" on 15 Dec.** A lab run dropped from GitHub's queue showed as main broken. A dropped or cancelled run is not a failure of main.

## Scope
In: the three repairs below, their tests, and the Report's diagnosis of item 2. Out: any game, brain, rule-set or screen file; the lab's game-playing scripts (`play.js`, `order.js`, `plan.js`); the night window or capacity numbers; anything new on the board beyond the wording in item 3.

## What to build
1. **Results refresh resolves append-only tables.** In `sims/lab/refresh.sh`, treat a conflict in `results/same.csv` or `results/nightly.csv` like the index files: keep the header once, keep every row from both sides (one row per `id`; if both sides carry the same `id`, keep main's), newest first by `date` then `finished`, then rebuild the index as today. Any other conflict still stops with the warning. Put the merge in a small script (e.g. `sims/lab/union_csv.js`) so it can be tested. Test: a fixture with one row added on each side resolves to both rows, sorted, header once; a duplicate `id` keeps main's row; a conflict in any other file is still refused.
2. **Night checks: diagnose, then fix the cause.**
   - From the Actions history, find the night-checks and lab runs of 18 Dec 00:00 to 12:00 UTC: which run started when, how each ended (job conclusions and the step it died in), and what cancelled the long run (its own timeout, a `gh run cancel`, a concurrency group, or a hand stop). Write the sequence in the Report, with run links.
   - Also: how long `full checks` has taken on each of the last 10 nights (job duration), so the trend is visible.
   - Fix what you find:
     - If it was the timeout, split the night tests over parallel jobs the way `checks` splits its tests (a matrix by part, with `tools/run-tests.js` giving each part its list), so no job needs more than about half its timeout. Don't simply raise the limit.
     - If a backup start ended a playing run, no scheduled start may cancel or end a run other than itself. Test the sequence in `night_once.js`'s tests.
   - Either way, a night whose run ended cancelled or timed out while still playing must not count as "already ran": the next backup start runs. Test it.
3. **The board names the right thing.**
   - (a) A lab delivery pull request open past `STUCK_HOURS` shows as its own Needs you row, "Results waiting to merge", with its link. Not "Main is broken": main itself is fine.
   - (b) A lab or release run that was dropped from GitHub's queue or cancelled before it finished counts as "didn't run", never as failed checks, so it can't make main read Broken. Reproduce the 15 Dec case from its run if it can still be found; otherwise build the test from a cancelled run's API shape.
   - Tests in `sims/status/test_board.js` for both.

## Rules it touches
None of the game's rules. Tooling it touches, each needing a test or a run in the Report: `refresh.sh` (index rebuild unchanged for the old two-file conflict), `night_once.js` (a hand start still always runs; two scheduled starts still never both stand down), the board's `brokenState` / `stuckDelivery` (a failing `checks` run on main still reads Broken).

## Bot minimum
n/a: nothing the bot can do changes.

## Primer
none: tooling only.

## Must not change
Every preset plays and replays identically (no game file is touched; the replay hashes must equal main's). The lab plays the same games for the same job order. Night checks still run the same tests at the same start time, inside the Editor's night window (7 pm to 4 am ET). A real failure on main still reads Broken.

## Checks before opening the pull request
- Every check in `README.md` passes; `regress_engine.js` hashes match main's (no game file changed).
- The new tests for items 1 to 3 fail on main's scripts and pass on yours.
- If item 2 splits the night tests: one hand-started night-checks run on your branch (label `full checks`) finishes, and the list of tests it ran equals main's.

## The Editor's hands-on check
None to play. Before merging, read the Report's diagnosis of the 18 Dec night (a few lines). After merging: the next stuck results pull request merges itself, and the board's Needs you no longer says "Main is broken" for one.

## Report back
The 18 Dec sequence with run links and the cause (proven or likely, say which); the last 10 nights' `full checks` durations; what each fix does in one line, in plain language.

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
