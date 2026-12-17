# Brief 057 — Screen-only builds: fast checks instead of an hour of replays (F052-2)

| | |
|---|---|
| Game version | **none** (tooling: the checks workflow and the lab's file lists; nothing a player sees). `releases/057.json`: `"bump": "none"` |
| Chat name | FF Build 057 Screen Checks |
| Lane | Lab (tooling) |
| Rule set | none |
| Date | 17 Dec 2026 (chat FF Main v4.04.01) |
| Goal | For a screen-only pull request, replace the 67-minute replay run (every preset with every brain, on two boards) with two checks that take seconds and guard the same thing; every other pull request is unchanged |
| Branch | Any branch your session may push to, started from `brief/057-screen-only-checks` |
| Flags | closes F052-2 (`flags/052.md`) |
| Waits on | none |
| Order | Can start now. Touches `.github/workflows/checks.yml` (the `compare` job), `sims/lab/release_files.js` and one new test; no `board/` file. Runs beside 051 and 056 (they touch `board/` only) |

## Context
F052-2 (Code, Brief 052, 15 Dec; agreed in principle by the Editor the same day: "screen-only builds should only do screen-only checks"; said yes to this brief 17 Dec). For a screen-only build, `checks` → `compare` ("version check and replay hashes") runs `regress_engine.js … 1 all` on the base board and then on the build's board and requires the outputs to match: 67 minutes on brief 052's pull request, against a 75-minute limit (F052-1, which already timed out once at 45). It grows with every brain and rule set.

The run proves nothing the classification hasn't: a build is screen-only only when the `changes` job found no game file changed (`release_files.js`, `classify`), and `regress_engine.js` loads only game files (`engine.js`, `bot.js`, `data.js`, `brain.js`, and through them `fields.js`). Identical game files play identical games. What it does guard, in principle: a game file that starts loading a file outside the `GAME` list, so a build is called screen-only while still changing play. What it never guards: screen code that changes what a watch link or game record holds (it loads no screen code); the browser tests (`test_replay.js`, `board_check.js`) cover that, and stay.

Tooling freeze (Roadmap, Open questions: proposed, not decided): this counts as a repair under both options (the job is near its time limit, and the next screen builds, 056 and 054, each wait an hour on it).

## Scope
**In:** the `compare` job's replay step for screen-only pull requests (and screen-only pushes to `main`); one new test; `release_files.js` if the test needs an export.
**Out:** pull requests that change a game file (their report-only 3-game run stays exactly as it is); the version check; the release run (`lab.yml`), its hashes job and its decision; the browser tests and every other test job; `board/`; the night checks.

## What to build
1. **Screen-only: two fast checks replace the replay run.** When `changes` says `screen_only == true`:
   1. **Game key unchanged:** every file in `KEYED` (`release_files.js`: the game files, `board/tests/rng.js`, `sims/lab/play.js`, `order.js`, `plan.js`) is byte-identical to the base commit's (same git blob id, or both absent). Any difference fails the job, naming the file: "FAIL: <file> changed, so this build is not screen-only."
   2. **Game files load only game files:** a new test (`board/tests/test_game_files.js` or under `sims/lab/`, with its `// @test` line so `run-tests.js` lists it; it runs on every pull request, not only screen-only ones) reads every file in `GAME` and fails if any loads a file not in `GAME`, naming both. "Loads" covers `require("./x.js")` and the browser global each file reads when not under Node (`root.GGFields` and the like): map each global to its file, and fail on a global the map doesn't know, so a new dependency can't slip past either way. It must fail on a planted case (a copy of `engine.js` that requires a file outside the list) and pass on `main`.
   3. The replay run is skipped for screen-only builds. The job summary says so in one line: "Screen-only build: game files identical to the base (N files checked); replay run not needed."
2. **Everything else unchanged:** a build that changes a game file still runs `regress_engine.js` at 3 games, report only, as today. Keep the job's `timeout-minutes: 75` for that path.
3. **Prove the new path on a real pull request.** After the workflow change is on your branch, open a throwaway Draft pull request from a second branch (started from yours) that changes one comment in a `board/app/` file, let `checks` run, confirm the `compare` job takes the fast path and passes in minutes, then close it unmerged and delete its branch. Put its number and the job's time in the Report. Don't make a throwaway that changes a game file: it would start a 2,000-game release run. The game-file path is shown unchanged by the workflow diff instead (say so in the Report).
4. Close F052-2 in `flags/052.md` with this brief's pull request.

## Rules it touches
None.

## Bot minimum
n/a.

## Primer
None: tooling only.

## Must not change
- Every check's result on a pull request that changes a game file.
- The release run and its decision (`decidePr`, `gameKey`), the version check, `waits-on`, the night checks.
- `board/`: no file in it changes (this pull request is not screen-only, and must not be counted as one).

## Checks before opening the pull request
- Every check in `README.md` passes (`run-tests.js` lists the new test).
- The new test fails on the planted case and passes on `main`.
- The throwaway pull requests in item 3 behaved as described.

## The Editor's hands-on check
None beyond merging: the next screen-only build (054) should show its `checks` finishing in minutes instead of about an hour.

## Report
*Filled in by Claude Code, 17 Dec, branch `claude/funny-knuth-1zhglh` (started from `brief/057-screen-only-checks`, `main` merged in).*

- **What's in:**
  - **Fast path (`.github/workflows/checks.yml`, `compare`).** When `changes` says `screen_only == true`: a new step runs `sims/lab/release_files.js --keyed-same --base <base>` (every file in `KEYED` must have the same git id as on the base, or be absent on both; otherwise "FAIL: <file> changed, so this build is not screen-only.") and then `sims/lab/test_game_files.js --board board`. The replay step and the base-board checkout are skipped. The job summary prints "Screen-only build: game files identical to the base (11 files checked); replay run not needed."
  - **Game-file path unchanged.** When `screen_only != true` the replay step runs exactly the commands it ran before (`regress_engine.js base-commit/board 3` and `board 3`, report only via `continue-on-error`); `timeout-minutes: 75` stays. The only difference in that step's text is that the `n=1 all` branch, which only a screen-only build ever took, is gone. Shown by the workflow diff, not by a run (no throwaway that changes a game file, as the brief says).
  - **New test `sims/lab/test_game_files.js`** (`@test job=rules quick=yes release=yes night=yes`; `run-tests.js --list` shows it). It reads every file in `GAME` and fails, naming both files, on: a `require` that isn't a string resolving to a `GAME` file (Node modules and run-time names fail too); a global read through `root.`, `window.`, `self.`, `globalThis.`, `global.` or a bare `GGName` that maps to a file outside `GAME` or that the map doesn't know; `importScripts` or `import`. It also checks that each map entry's file really defines its global, tries 8 planted copies of `engine.js` (each caught) and an unplanted copy (passes), and tests the keyed comparison.
  - **`sims/lab/release_files.js`:** two small exports for the fast check, `keyedIds` (git id of each keyed file at a commit) and `keyedDiff`, plus the `--keyed-same` command. `gameKey` and `decidePr` are untouched.
  - `sims/lab/test_workflows.js`: the old "replay hashes must match for a screen-only build" assertion is replaced by three on the new structure (fast step on screen-only and no `continue-on-error`; replay skipped on screen-only, 3 games report-only otherwise; no `all` replay in `compare`, 75-minute limit kept).
- **The proof run (item 3):** throwaway Draft #172 (one comment in `board/app/core.js`). `what changed` said screen-only; `compare` took the fast path: base checkout and replay **skipped**, fast checks **passed**, the whole job **24 seconds** (15:35:36 to 15:36:00 UTC, after waiting about 12 minutes for a machine), against about 67 minutes on Brief 052. The lab's plan said `release: false` ("screen files only: board/app/core.js"). #172 is closed unmerged. To pass the version check it carried `releases/057.json` as ZZ and this brief's header as ZZ (board/ changed); neither reached this branch. **Its branch could not be deleted from this session** (the session's GitHub proxy refuses branch deletion): the Editor deletes `claude/funny-knuth-1zhglh-throwaway` with the "Delete branch" button on #172.
- **Global-to-file map the test uses:** GGEngine engine.js, GGBot bot.js, GGBrain brain.js, GGData data.js, GGFields fields.js, GGWatch watch.js, GGSquad squad.js (the game files); GGUi ui.js, GGSkin skin.js, GGFx fx.js, GGVersion version.js, GGAbilities abilities.js, GGLessons primer/lessons.js, GGPrimer primer/primer.js (not game files: reading one from a game file fails). All under `board/`. **No missing dependency found:** the seven game files load only each other (engine → fields; bot → engine; watch → engine, bot, data, brain, squad; brain, data, fields and squad load nothing). `GAME` unchanged.
- **Anything beyond the brief, and why:** the fast step also runs `test_game_files.js` itself (it is in the rules tests too, as the brief asks), so the `compare` summary shows both checks in one place; it adds under a second. The base-board checkout is skipped on screen-only builds since nothing reads it there.
- **Checks run and results (paste regression hashes):** n/a (no game file changes; `board/` untouched). In this session: `run-tests.js --check` (82 test files, all declare how they run), `run-tests.js --level quick --job rules,invariants` **55 of 55 passed**, `test_game_files.js` passed, `test_workflows.js` passed, `check-release.js` with this title OK (bump none). Planted case on the command line: `main`'s board passes ("Game files load only game files (7 files)"); the same board with `require("./abilities.js")` added to `engine.js` fails ("FAIL: board/engine.js loads board/abilities.js, which is not in GAME", exit 1). Skipped locally: the slow, brains and board jobs (no rule, bot or screen change); GitHub runs them on this pull request.
- **Baseline table (rule changes only):** n/a
- **Bot minimum (met / not met, with numbers):** n/a
- **Primer (lessons added or changed, or none):** none
- **Settings review (brain builds only):** n/a
- **Known gaps:**
  - Pushes to `main` are never classified screen-only (`changes` has no pull request base on a push), so they keep the 3-game report-only replay as before (a few minutes); the brief's "screen-only pushes to main" path doesn't exist to change. Not an issue for time.
  - The scan reads the files' text: a comment that mentions `root.GGSomething` or `require("…")` counts as a load. That errs toward failing, never toward passing.
  - As before this build, the guard covers the game files only. The lab's `play.js` also loads `board/version.js` and `sims/lab/measures.js`; neither is a screen file, so neither can make a build screen-only, and neither decides moves.
- **Flags closed / opened:** F052-2 FIXED (`flags/052.md`). None opened.
- **Pull request:** #171 (Draft until `checks` passes).
