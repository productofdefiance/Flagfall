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

## Report
*Filled in by Claude Code.*

- **What's in:**
  - `board/tests/regress_engine.js --part K/N` hashes only its share and prints `# part K/N of M runs: <indexes>` first; each run's time goes to the log (stderr). Without `--part` nothing changes. **The cut** (item 1, my choice): kind by kind (a run's label without its rule set: `brain17`, `13v13 brain17`, or plain), each kind's runs are dealt round the parts, starting at the part with the least estimated work so far (games × the squares of the team sizes). I measured two simpler cuts first and both bunched. "Every N-th run" put all the 13v13 lines in two of four parts (231 / 457 / 207 / 440 s). A golden-ratio cut put every brain's lines in one part on the release list (21 brains, and 21 × 0.618 is almost a whole number). On the measured per-line times (pull request mode, main's board) the final cut splits 520 / 471 / 483 s at three parts.
  - `sims/lab/join_hashes.js`: puts parts back in the run list's order; refuses, naming the part, a part missing, given twice, cut short, from another run, or a file that is no part. `--release <folder>` writes the release run's `hashes.txt` in the old layout.
  - `checks.yml`: a `hashes` job, two boards × three parts (`part: ["1/3", "2/3", "3/3"]`, the one place to resize), three at a time; `compare` joins them, writes the same summary plus each part's time, and fails, naming the part, if a part is missing, cut short or failed. The screen-only fast path is unchanged. The joined hashes print in the log again, as the old step's `tee` did.
  - `lab.yml`: six hash rows in `release-checks` (`regression hashes part K/3 (earlier|this board)`), each with its own `name=outcome` line; the merge job joins them into `hashes.txt` (same layout, so `merge.js` and `tables/hashes.txt` see no difference). The rows are the one place to resize: list every K/N for both boards.
  - `release_files.js`: `matrixChecks` reads each row's board and part; a new `hashRowProblems` refuses a stray, missing or duplicated part row, or mixed part counts. `expectedChecks` accepts the part rows (each reports under its own name).
  - **Machines at once.** Pull request check: at most 3 hash parts plus the 5 test jobs, 8 machines (before: 6, the 5 test jobs and `compare`). Release run: unchanged. The six hash rows share `release_parallel` (1 to 5, from `capacity.js`) with the test rows.
  - `hashes()` (item 6): removed (F062-1, the Editor, 21 Dec). It needed about 68 minutes inside the plan's 10-minute job. The plan no longer replays hashes: a pull request that changes only other board files (`abilities.js`, `primer/`) with the game key unchanged gets no release run, because Brief 057's check proves the game files load only game files. The plan's reason line says so. The README and `lab.yml`'s header no longer mention "replay hashes differ".
- **Anything beyond the brief, and why:**
  - **Older commits keep working.** Main's backlog can replay a version from before this build, and an unsynced branch can run under the new `lab.yml`. Then (1) a script with no `--part` is swapped for main's copy (it only adds lines for newer brains, so the lines are the same), (2) the merge job takes main's joiner if the branch has none, and (3) the expected checks read the matrix rows from the workflow that ran (`--matrix-at $GITHUB_SHA`), not from the played commit's `lab.yml`, which would expect the single old row and mark the run failed.
  - `sims/lab/fixtures/regress_engine_before_062.js`: the script before this build, verbatim, so the new test can prove "no part = today's output" on every run.
  - A release run on this pull request needed a game-key change (none of this build's files is keyed). I added a temporary comment line to `sims/lab/plan.js` and removed it before marking ready. That run's comment carries that temporary key.
  - The hash parts and the joined output now also print in the job logs (`checks` and the lab's merge job), so they can be read without downloading artifacts.
- **Checks run and results (paste regression hashes):**
  - **Byte for byte, pull request mode, main's board** (`6d2add6`, 74 lines): main's script whole, this script whole, and this script's three parts joined (session run), and GitHub's joined output for both boards (checks run 50705045874), all sha256 `af2849ba8502575747db09b8ffe850ac72364539fcd6c5129d9ab503de6a20a6`. Replay hashes are unchanged.
  - **Byte for byte, release mode** (`all`: every rule set and brain, 469 lines a board). This pull request's release run (lab run 50705045762) joined its parts for both boards: `6d2add6`, and this branch, whose game files are the same. Both equal the "This board" section of main's own unsplit release run of v4.10.00 (lab run 50668477096, one job, filed in #193): sha256 `471946b2c34d0aca1828bad8639e037a185f4c20c510c2560b91694ec1ef8fb9`. The lab's verdict: all 97 release checks passed (the 91 before, less the single hash row, plus the six parts and the new test).
  - Tests: `sims/lab/test_hash_parts.js` (new; a stand-in board whose games end at once, so it takes seconds). It checks: without `--part` the output is identical to the pre-062 script, with and without `all`; the parts joined equal the whole run for 1, 2, 3, 4, 7 and 500 parts, in any order; every kind of line is spread within 2 between parts; the five refusals; the release layout; a bad `--part`. Also `test_workflows.js` (both workflows run every part and join them; the earlier commit is handed on, a test added after the bug below) and `test_release_checks.js` (part rows accepted; a stray, missing or duplicated row, or mixed counts, refused). The new tests fail on main's scripts (no joiner, a single hash row) and pass here. `test_workflows_yaml.js`, `test_tools.js`, `run-tests.js --check` and `sims/status/test_board.js` pass. GitHub's checks passed (checks run 50705045874, and 50725035043 on the code as merged: main brought in after results #193 and #194, main's results index kept).
  - A bug caught on GitHub, not locally: the first push's `changes` job handed on an empty earlier commit (its output pointed at itself), so the earlier board was silently skipped and the check passed. It was fixed in the next push, with a test that fails on the bug.
  - Not run here: the full README checks and slow simulations (no rule or bot change; GitHub ran them).
- **Times** (limits: pull request check 75 min a job, release run 300 min a job):
  - Pull request check, before: one `compare` job, 68 min (#186). Now, per part (two runs): earlier board 7.6, 11.5, 9.9 and 9.8, 9.4, 9.7 min; this board 13.5, 8.4, 12.4 and 10.5, 9.3, 8.6 min. Slowest part 13.5 min, 18% of its limit. The join job takes 14 to 21 s.
  - Release run, before: one hash job, 4 h 08 min on #186 (2 h 51 min on main's v4.10.00 run, which hashed a smaller earlier board). Now, per part (lab run 50705045762): earlier board 46.9, 30.1, 31.5 min; this board 36.9, 45.4, 35.1 min. Slowest 46.9 min, 16% of its 300-minute limit. Earlier-board part 1 ran on a slower machine: the same kinds of line took 1.5 times as long there (median of 35 kinds), and its estimated work was within 1.3% of the other two parts. From plan to filed comment, the release run took 1 h 55 min, at night (5 check machines at once).
  - **Estimate once 055 is in** (an estimate, scaled from the per-line times measured here). If 055's five rule sets all have mounted cards and 9v9 / 13v13 lineups, and two more brains add their 9v9 / 13v13 lines, the mounted lines grow with rule sets × brains: pull request mode goes from 74 to 185 lines a board, about 2.6 times the work. The slowest pull request part would then be about 13.5 × 2.6 ≈ 35 min, 47% of 75. The release list grows from 469 to 732 lines a board (24 rule sets × 23 brains, plus 10 mounted rule sets × 2 sizes × 9 brains). By the logged per-line times that is about 1.7 times the work: a part on a normal machine about 60 min, on a slow one about 80 min, 27% of 300. The brief's first estimate (+28%) counted rule sets only; the 9v9 / 13v13 lines make it grow faster. At three parts the slowest part would still be under half its limit; to resize, add parts in the two places named above.
  - **Night queue:** at night the lab takes every machine (Brief 024), and the join is a job of its own after the parts. On the first run it waited 30 min for a machine, and the run took 58 min from start to finish, mostly queueing. In the daytime 5 machines are kept for checks.
- **Baseline table (rule changes only):** n/a, no rule change.
- **Bot minimum (met / not met, with numbers):** n/a, nothing the bot can do changes.
- **Primer (lessons added or changed, or none):** none.
- **Settings review (brain builds only):** n/a.
- **Known gaps:** a part's time varies with its machine (the same part took 7.6 and 13.5 min on two runs).
- **Flags closed / opened:** opened and closed in `flags/062.md`: F062-1 (the Editor, 21 Dec: drop `hashes()`, done here; test in `tools/test_tools.js`, fails on the old code) and F062-2 (the Editor, 21 Dec: keep the pull request check's hashes report only, as built). F060-6 was already closed in `flags/060.md` (the Editor, 20 Dec: answered by this brief).
- **Pull request:** https://github.com/productofdefiance/Flagfall/pull/191 (branch `claude/friendly-ritchie-s8qtjc`, started from `brief/062-replay-hash-parts` with main brought in).
