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
- **Anything beyond the brief, and why:**
- **Checks run and results (paste regression hashes):**
- **Bot minimum (met / not met, with numbers):** n/a
- **Known gaps:**
- **Flags closed / opened:**
- **Pull request:**
