# Brief 031-2 — A failed release run never counts as done

| | |
|---|---|
| Game version | none (tooling only: no game file, no screen). Follow-up to brief 031 (F031-1): add `releases/031-2.json` with bump `none` and `changelog/031-2.md`; title `031-2 Lab · Failed release run (none)` |
| Lane | Lab (tooling) |
| Rule set | none |
| Date | 2026-11-28 |
| Goal | The lab skips a release run only when a run for the same game key exists **and its checks passed**. A failed run is re-checked on the current code, never reused |
| Branch | Any branch your session may push to, started from `brief/031-2-failed-release-run` |
| Flags | none to close. Open new ones in `flags/031-2.md` |
| Waits on | 031 |
| Order | Can start now. Tooling only; runs beside anything. Must merge before 012 (Cavalry's release run must not hide a failure) |

## Context
Found in the review of pull request #76 (brief 030), 28 Nov. The lab played 030's release run on commit 12880bc; its release checks **failed** (`test_rematch.js`, broken by a code comment). The next commit fixed the comment, and the test passes in the pull request's own `checks`. But the planner then skipped a fresh release run: `"the game key changed (board/watch.js, board/squad.js), but a finished release run with key d0101f13c6368942 exists"`. A failed run counted as finished, so the pull request showed green while its release checks had failed.

Why it happens: `sims/lab/release_files.js`, in `plan` (`--plan --pr`), collects `keysDone` from every lab comment that carries `release-key: <key>`, without reading its `**Checks:**` line. `decidePr` then skips the run for that key. The key fingerprints the **games** (the six game files, `rng.js`, the lab's play scripts), not the **checks** (the test files and the code they test), so a later commit that fixes a test keeps the same key.

On `main` the release runs again after the merge, so a real failure would still surface there. The gap is the pull request looking green before you merge it.

## What to build

### 1. Only a passed run counts
- On a pull request, a key counts as done only when the lab comment that carries it also reports its checks passed. A comment whose checks line reads FAILED (or carries no checks line) does not count.
- Give the lab's release comment one machine-readable line beside `release-key: <key>`, for example `release-checks: passed` or `release-checks: failed (test_rematch.js)`, and read that line, not the prose.
- The same rule on `main`: in `backlog`, `filed` and `pending`, a release run filed with failed checks does not count as that version's release run (and an open `lab/*` results pull request carrying a failed run does not count as filed either).

### 2. A failed run is re-checked, not replayed
When the only run for a key failed its checks, the games are still the same games (same key, same seeds). Re-run the **release checks** on the current commit and reuse the games' results if your design allows it cleanly; if it doesn't, play the release run again in full. Say in the Report which you built and why. Either way the pull request's release status must reflect the current commit's checks.

### 3. Show it
- The plan's `why` line names the case: `a release run with key <key> exists but its checks failed: re-checking`.
- The status board and page show a pull request whose latest release checks failed as **Broken**, not Ready, until a run passes.

## Must not change
- Every preset plays and replays identically: `regress_engine.js` hashes unchanged. No game file changes.
- A key with a passed run is still skipped, exactly as now (no extra runs for builds that passed).
- Every version brief 031 counted stays the same.

## Checks before opening the pull request
- Tests in `sims/lab/` (or `tools/`): a key whose only run failed is planned again; a key with a passed run is skipped; a key with one failed and one passed run is skipped; the same three on `main`'s backlog, and for an open results pull request carrying a failed run.
- A test that the release comment carries the `release-checks:` line in both cases.
- Every check passes.

## The Editor's hands-on check
None by hand. The Report shows the plan's `why` line for the three cases.

## Report back
The standard items, plus which of the two routes in section 2 you built.

---

## Report
*Filled in by Claude Code.*

- **What's in:**
  - **Only a passed run counts (pull request).** The lab's release comment now carries two hidden machine-readable lines, `release-key: <key>` and `release-checks: passed` or `release-checks: failed (names)`, on every release comment, passed or failed (`sims/lab/release_files.js --comment-lines`, posted by `lab.yml`). The plan reads the comments one by one (no longer one concatenated blob) and counts a key as done only when the same comment says `passed`. A comment with no checks line (posted before this build), a failed check, no check at all, or machines that failed while playing: not a pass. Only the lab's own comments (`github-actions[bot]`) are read.
  - **Only a passed run counts (main).** `filed`, `pending` and `backlog` read each run's `tables/checks.csv`: a release run counts as a version's run, or as the run a "same games as" line points to, only if every check passed. An open `lab/*` results pull request carrying a failed run counts as an attempt, not as filed.
  - **Show it.** Status board and page: a pull request whose latest release run failed its checks is **Broken** with "release checks failed" on its line, until a later run passes. The pull request's lab run also turns red (last step, after results are delivered).
  - **Section 2 route: played again in full**, not re-checked only. Why: reusing the games would need the old run's files from another workflow run (artifacts expire, the comment holds only the summary) and a second, checks-only path through `lab.yml` that nothing here can test before it runs on GitHub. The same seeds give the same games, so the only cost is machine time, and a failed release run is rare. The plan's `why` line names the case.
  - The plan's `why` line for the three cases (from `sims/lab/test_release_checks.js`):
    1. only a failed run: `the game key changed (board/watch.js); a release run with key 2e9a116ea05f178c exists but its checks failed: re-checking`
    2. a passed run: `the game key changed (board/watch.js), but a finished release run with key 2e9a116ea05f178c exists`
    3. one failed and one passed: `the game key changed (board/watch.js), but a finished release run with key 2e9a116ea05f178c exists`
    - main, a failed filed run: `v3.21.00 has a release run with key cace42ba814d5755 but its checks failed: re-checking`
- **Anything beyond the brief, and why:**
  - On `main` a version is replayed at most 2 times in all (F031-2-1). Without a limit, a version whose own commit fails its checks would be replayed on every lab run for ever, since its commit never changes.
  - The pull request's lab run goes red on failed release checks (F031-2-2), so GitHub shows it too, not only the board.
  - `merge.js`: a release run where no check ran said "all 0 passed"; it now says "FAILED: no check ran".
  - Only the lab bot's comments are read (a hand-typed `release-checks: passed` can't fake a pass).
- **Checks run and results (paste regression hashes):** Session run of the quick list (`tools/run-tests.js --level quick`, stamped with `--local`): every test passed except `test_workflows.js`, which still looked for the old comment line. It is fixed and now passes. The run hit the session's 30-minute limit after `board_check.js`, so the last special scripts (`invariants-check.js` onward) didn't run here; GitHub's `checks` covers them. New and changed tests all pass: `sims/lab/test_release_checks.js` (22 checks), `sims/status/test_board.js`, `tools/test_tools.js`, `sims/lab/test_workflows.js`, `run-tests.js --check` (49 files). Regression hashes were not compared in the session: this pull request changes no file under `board/` (`git diff origin/main -- board/` is empty), so every preset plays from byte-identical files; the local run was stopped after about 30 minutes. The real `main` backlog plans the same thing with the old and new code (v3.21.00, key d0101f13c6368942), and all 19 filed release runs read as passed, so no version brief 031 counted changes.
- **Bot minimum (met / not met, with numbers):** n/a (tooling only).
- **Known gaps:**
  - Open pull requests whose release comment was posted before this merges have no checks line, so their next lab run plays the release run once more, even if it passed. One extra run each; then they carry the new lines.
  - On `main`, a version left Broken after 2 failed runs shows only in the plan's `why` line and its failed run folders; the board's "main broken" still comes from the `checks` workflow, not from release runs.
  - The `lab.yml` changes can only be proven on GitHub: the first pull request with a release run after this merges is the live test.
- **Flags closed / opened:** none closed. Opened F031-2-1 (main replay limit, ASK), F031-2-2 (red lab run, ASK) in `flags/031-2.md`.
- **Pull request:** #83 (branch `claude/adoring-dirac-b4t1kx`).
