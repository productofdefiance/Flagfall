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
3. **Prove the new path on a real pull request.** After the workflow change is on your branch, open a throwaway Draft pull request from a second branch (started from yours) that changes one comment in a `board/app/` file, let `checks` run, confirm the `compare` job takes the fast path and passes in minutes, then close it unmerged and delete its branch. Put its number and the job's time in the Report. Also show a run where a game file changed (this brief's own pull request is tooling, so use the throwaway: add a one-line comment to `engine.js`, push, confirm it is no longer screen-only and the 3-game run happens, then close).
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

## Report back
- The fast path's time on the throwaway screen-only pull request, against about 67 minutes before.
- The global-to-file map the test uses, and any dependency it found that the `GAME` list was missing (if any, raise an `ASK` before changing the list).

---

## Report
*Filled in by Claude Code.*

- **What's in:**
- **Anything beyond the brief, and why:**
- **Checks run and results (paste regression hashes):** n/a (no game file changes)
- **Baseline table (rule changes only):** n/a
- **Bot minimum (met / not met, with numbers):** n/a
- **Primer (lessons added or changed, or none):** none
- **Settings review (brain builds only):** n/a
- **Known gaps:**
- **Flags closed / opened:**
- **Pull request:**
