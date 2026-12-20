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
*Filled in by Claude Code. Branch: `claude/serene-noether-67j4av`, started from `brief/061-repairs` (main already in it).*

### The 18 Dec night (item 2): cause proven, the 2-hour limit

The night of 17 Dec ET (window opened 7 pm ET = 00:00 UTC 18 Dec), from GitHub's own records:

1. 00:11 UTC, the board's night start ([50189964764](https://github.com/productofdefiance/Flagfall/actions/runs/50189964764)): `full checks` ended cancelled at 02:16 inside "The night's tests".
2. 04:59 UTC, the 00:07 schedule line, about 5 h late ([50228778215](https://github.com/productofdefiance/Flagfall/actions/runs/50228778215)): `once` said go (run 1 was cancelled, so it didn't count). `full checks` started 05:00:25, "The night's tests" was cancelled at 07:00:38, job ended 07:05:26.
3. 05:51 UTC backup ([50235356752](https://github.com/productofdefiance/Flagfall/actions/runs/50235356752)) and 07:03 UTC backup ([50244956264](https://github.com/productofdefiance/Flagfall/actions/runs/50244956264)): both stood down because run 2 was still playing (run 2 ended 07:05, 1.5 minutes after the second backup looked). Each cancelled only itself.
4. 08:35 UTC, the board's night start ([50258122764](https://github.com/productofdefiance/Flagfall/actions/runs/50258122764)): cancelled the same way at 10:40.

Every one of runs 1, 2 and 4 carries GitHub's annotation **"The job has exceeded the maximum execution time of 2h0m0s"** (also run [49626717412](https://github.com/productofdefiance/Flagfall/actions/runs/49626717412), 15 Dec). The tests step dies at exactly 120 minutes and the job 5 minutes later (GitHub's grace for the cleanup steps). So: **proven, its own timeout**. No backup cancelled a playing run: the only `gh run cancel` in the workflow cancels `$GITHUB_RUN_ID` (itself), and night-checks has no concurrency group. The lab didn't play that night either (lab.yml ignores a cancelled night).

**Not isolated:** why the same commit sometimes finishes in 82 to 99 minutes and sometimes passes 120 (dd226d0b: two timeouts, then 93 min; 396e3fe6: timeout, then 82 min). Slower machines or a test that sometimes stalls; logs of cancelled jobs aren't kept, so I can't tell. The parts now report their own times, which will show it.

**`full checks` job time, last 10 nights** (by start, UTC; "limit" = hit the 2-hour limit):
- 9 Dec 23:21: 46 min · 11 Dec 01:26: 36 · 12 Dec 01:24: 104 · 12 Dec 23:58: 101 · 14 Dec 13:49: 75
- 15 Dec 19:24: limit · 16 Dec 00:06: limit, 05:24: 86 · 17 Dec 01:01: limit, 03:35: limit, 06:31: 98
- 18 Dec 00:11, 04:59, 08:35: limit ×3 · 19 Dec 00:43: 105 (99 of it tests)

Per test on 19 Dec ([50420144517](https://github.com/productofdefiance/Flagfall/actions/runs/50420144517)): foot identity 24 min, invariants 25, v3.2 16, brain tests about 28 together, everything else under 4. On this branch's labelled run ([50530112105](https://github.com/productofdefiance/Flagfall/actions/runs/50530112105)): rules 3 min, brains 24, invariants 29, slow 64 (foot identity 36 + v3.2 28, on a machine about 1.5× slower than 19 Dec's). 64 is over half the limit, so each slow test is now a part of its own; on the second run the longest part took 41 minutes (invariants), about a third of the limit. The same machine-speed gap (1.5×) is the likely reason one commit finished in 93 minutes one night and passed 120 another: likely, not isolated.

### What each fix does
- **Results refresh:** a results pull request that clashes with main in `same.csv` or `nightly.csv` now merges itself; both sides' rows are kept (`sims/lab/union_csv.js`), the index rebuilt as before. Any other clash still waits for a person.
- **Night checks:** the night's tests run as five parts side by side (one per test group, each slow test on its own), each with its own 2-hour limit (not raised); a fifth job files the night, opens the issue and turns the run red as before. A part that doesn't finish is named in the issue, files nothing, and the night doesn't count as run, so the next backup or the board's night start runs it again.
- **Board:** a results pull request open over 6 hours is a Needs you row, "Results waiting to merge", with its link (and a `! results waiting to merge:` line on BOARD.md), never "Main is broken". A lab run GitHub dropped from the queue or that was stopped counts as didn't run, never as a failed release run.

### The 15 Dec false alarm (item 3b): reproduced
Lab run [49525931083](https://github.com/productofdefiance/Flagfall/actions/runs/49525931083) (push, 11:07 UTC) ended **cancelled with no job ever started**, 2 seconds after run 49527304971 was created: the lab-main group lets only one run wait, and GitHub cancels the waiting one when a newer one arrives. It was main's newest finished lab run until 13:59, so Brief 048's check read it as "release run was cancelled before filing" and main showed Broken. Same shape on 14 Dec (49316697651). The test uses that run's API shape.

- **What's in:** the three repairs and their tests: `sims/lab/union_csv.js` (new), `refresh.sh`, `index.js` (exports its CSV reader), `night-checks.yml`, `night_once.js`, `night_start.js`, `tools/run-tests.js` (`--parts`, `--part`), `sims/status/board.js`, `page.js` (the row's pill). New test file `sims/lab/test_union_csv.js`; new checks in `test_night_once.js`, `test_board.js`, `test_workflows.js`.
- **Anything beyond the brief, and why:**
  - The board's night start (`night_start.js`) reads runs the same way as `night_once.js` (shared `readRuns`), so it too restarts a night whose part ran out of time. Without it the two would disagree.
  - Brief 048's test "cancelled before filing → Broken" is replaced by its opposite, as item 3b asks; and Brief 044-3's "stuck delivery → Broken" tests become "stuck delivery → its own row".
  - A night with a part that didn't finish now ends **failed** (red, issue opened) where the one job used to end cancelled and silent. So the lab plays after it (it ignores only cancelled nights), the same as after any failed night.
- **Checks run and results (paste regression hashes):** in this session: `run-tests.js --level quick --job rules,board` (every test in those two groups, including all new ones): 70 of 70 passed (11 min). The new checks fail on main's scripts (run against a copy of main): `test_board.js` 3 fails then a crash on the missing row, `test_union_csv.js` 5 fails, `test_night_once.js` 2 fails then a crash. **Skipped here:** the slow, brains and invariants groups and `regress_engine.js`: no game file changed (`git diff origin/main --stat -- board/` is empty), so the hashes are main's by construction; GitHub's checks run them all anyway. Night-checks run on this branch with the `full checks` label: two runs. [50530112105](https://github.com/productofdefiance/Flagfall/actions/runs/50530112105) (four parts) passed, slow part 64 min, which led to the split below. [50536842570](https://github.com/productofdefiance/Flagfall/actions/runs/50536842570) (five parts) passed: 1 + 5 + 12 + 1 + 2 = 21 tests, the same 21 as main's night list (checked by name); parts took rules 2, slow-2 (v3.2) 16, brains 32, slow-1 (foot identity) 36, invariants 41 minutes; the whole run 41 minutes. GitHub's `checks` passed on the final code ([50536842610](https://github.com/productofdefiance/Flagfall/actions/runs/50536842610)), its replay step included; no file in `board/` differs from main, so the replay hashes are main's.
- **Baseline table (rule changes only):** n/a
- **Bot minimum (met / not met, with numbers):** n/a
- **Primer (lessons added or changed, or none):** none
- **Settings review (brain builds only):** n/a
- **Known gaps:**
  - Why one commit's night sometimes takes 25% longer than another run of it: not isolated (above).
  - A release run that is stopped now shows nothing at all on the board. The next lab run on main plays that version again (the release backlog), so it heals itself, but nothing says it is waiting.
  - The backups (00:37, 01:37 UTC) often start hours late and can both land while a long run plays; the board's night start covers that, but only until 4 am ET.
- **Flags closed / opened:** none.
- **Pull request:** #187 (draft)
