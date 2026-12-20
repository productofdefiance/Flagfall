# Brief 062 — Replay hashes in parts

| | |
|---|---|
| Game version | ZZ if the checks count the `board/tests/` change as a board change (they do today), else none. No game file changes, so no release run |
| Chat name | FF Build 062 Hash Parts |
| Lane | Lab |
| Rule set | none |
| Date | 20 Dec 2026 |
| Goal | The replay-hash checks run in parallel parts, so neither the pull request check nor the release run's hash job comes near GitHub's time limit as presets and brains are added. |
| Branch | Any branch your session may push to, started from `brief/062-replay-hash-parts` |
| Flags | F060-6 (opened on brief 060's branch; close it here, or in a docs pull request if 060 has not merged when this opens) |
| Waits on | 060 |
| Order | after 060 merges (060 also edits `board/tests/regress_engine.js`); must merge before 055 starts building, since 055 waits on it |

## Context
A repair under the tooling guard (something is about to break). The Editor said yes on 20 Dec 2026 (chat FF Main v4.09.00), from F060-6.

`regress_engine.js` replays seeded games for every preset × every brain on two boards, one after the other: the earlier board, then this one. Each new brain adds a run on every preset, and each new preset adds a run for every brain, so the cost grows on both counts. Measured on brief 060's branch (Brain 17, v3.15), 20 Dec 2026:
- **Release run, `release check regression hashes`** (`.github/workflows/lab.yml`, `hashes` row, `timeout-minutes: 300`): 4 h 08 min, up from 3 h 12 min before Brain 17 (lab run 50599187865).
- **Pull request check, `version check and replay hashes`** (`.github/workflows/checks.yml`, `timeout-minutes: 75`): 68 min (run on #186, 20 Dec, 10:33 to 11:41 UTC). Lab delivery #184 took about 48 min on main's board.

Brief 055 adds five candidate presets (A, B, C, C+, D) on top of 18. At roughly 28% more presets, a first estimate is about 5 h 15 min for the release hash job and about 87 min for the pull request check: both past their limits. A timeout fails the check even when every hash is right. Brief 061 fixed the same problem for the night tests by splitting them into parallel parts; this does the same for the hashes.

## Scope
In: running the replay hashes in parts, in both workflows; the tests; a timing table in the Report. Out: what is hashed (every preset, every brain, the same games, the same lines); `regress_engine.js`'s output format; any game file; the night tests (brief 061); raising either time limit.

## What to build
1. **`regress_engine.js` takes a part.** A new optional argument (e.g. `--part 2/4`) hashes only its share of the run list, cut by a fixed rule (index in the run list modulo the part count, or contiguous blocks balanced by expected cost: your choice, say which in the Report). With no part given it behaves exactly as today. The lines it prints for a run are byte-identical to today's for that run. Keep the change small: 060's Brain 17 block and the earlier per-brain blocks stay as they are.
2. **A joiner.** A small script (e.g. `sims/lab/join_hashes.js`) puts the parts' outputs back into one file, in the run list's order, identical byte for byte to an unsplit run's output. It refuses a missing or duplicated part, and names the part.
3. **Pull request check (`checks.yml`).** The earlier board and this board hash in parallel, each in parts, so no part needs more than about a third of its job's limit at today's size. A final step joins them and writes the same summary as today. The screen-only fast path (brief 057) is unchanged. If a part times out, the check fails and the summary names that part. It never reads as passed.
4. **Release run (`lab.yml`, `release-checks`).** The `regression hashes` row becomes parts in the same way: earlier and this board in parallel, each in parts, joined into `out/hashes.txt` as today, so `merge.js` and `tables/hashes.txt` see no difference. Each part writes its own `name=outcome` line (e.g. `regression hashes part 2/4`), so `tables/checks.csv` shows which part failed. `release_files.js`'s matrix check (every row is the hashes or a `run-tests.js` job) must accept the part rows.
5. **One place for the part count.** One number per workflow, set where `capacity.json` or the workflow's own matrix makes sense, with a one-line comment on how to resize it. Pick it so each part runs under a third of its limit today, with room for 055's five presets and two more brains. The daytime pull request check must leave machines for the lab (Brief 024): say how many it takes at once.
6. **`release_files.js`'s `hashes()`** (the plan's "replay hashes differ" test) keeps working. Leave it unsplit if it stays well under its job's limit (say its time), or use the parts.

## Rules it touches
None of the game's rules. Tooling, each with a test: `regress_engine.js` (no part = today's output, byte for byte); the joiner (all parts joined = the unsplit output; a missing or duplicated part refused); `test_workflows.js` (both workflows run every part and join them); `release_files.js`'s matrix check (part rows accepted, a stray row still refused).

## Bot minimum
n/a: nothing the bot can do changes.

## Primer
none: tooling only.

## Must not change
Every preset plays and replays identically. The joined hash output equals today's unsplit output for main's board, byte for byte (show it in the Report: `diff` of the two, or both sha256 sums). The same games are hashed with the same seeds. A real hash difference still fails the pull request check and shows in the release run's summary. Both time limits stay as they are.

## Checks before opening the pull request
- Every check in `README.md` passes.
- On main's board: joined parts = unsplit run, byte for byte.
- One pull request check run and one release run on your branch (a `lab: rush` label if the queue is slow) finish, with every part's time listed.
- The new tests fail on main's scripts and pass on yours.

## Report back
- A table of times: today's unsplit times (pull request check, release hash job) against each part's time on your runs, and the slowest part as a share of its limit.
- The estimated slowest part once 055's five presets are in (presets × brains, scaled from your runs; say it is an estimate).
- How many machines each workflow now takes at once.

## The Editor's hands-on check
None to play. After merging: the next pull request's `version check and replay hashes` passes in well under its old 68 minutes.
