# Brief 044-2 — Flags that close themselves: fix the workflow file

| | |
|---|---|
| Game version | **none** (tooling only) |
| Chat name | FF Build 044-2 Flag Merge Fix |
| Lane | Lab (status page tooling) |
| Rule set | none |
| Date | 13 Dec 2026 (chat FF UI+Lab v4.00.01 - v4.01.00) |
| Goal | A pull request that changes only flag files merges itself, as brief 044 meant |
| Branch | Any branch your session may push to, started from `brief/044-2-flag-merge-fix` |
| Flags | none to close; open new ones in `flags/044-2.md` |
| Waits on | 044 |
| Order | Can start now (044 merged 12 Dec) |

## Context
Brief 044's `.github/workflows/flag-automerge.yml` is not valid YAML, so GitHub never runs it. Line 61 is a plain `run:` value that contains `: ` inside the warning text ("Auto-merge isn't available: turn on Settings → …"). A YAML parser reads that colon as a new key: `mapping values are not allowed here`, line 61, column 122.

First live test: docs pull request #133 (F044-1 to F044-3, flags only, 13 Dec). Every other workflow ran, but the flag workflow showed up under its file path with no jobs and a failure, which is how GitHub reports a workflow file it can't read. Auto-merge never turned on. `test_flag_guard.js` checks the guard script and reads the workflow file as text, so it couldn't catch this.

All the other workflow files parse; checked with a YAML parser on main at c84cd13.

## What to build
1. **Fix the file.** Write the two `run:` steps (turn on and turn off) as block scalars (`run: |`), or quote them. Behaviour stays exactly as brief 044 §6 says.
2. **A guard so this can't happen again.** Add a check (`// @test` line, quick) that parses every file in `.github/workflows/` as YAML and fails naming the file and line. Use a free parser already available to the checks, or a small pure-JS one vendored with its licence; no paid tool, no network at test time.
3. **Prove it on a real pull request.** After the fix merges, open one flags-only test pull request: a one-word edit to a closed row's next-step text in `flags/044.md`, then the same word put back in a second pull request. Show that auto-merge turned on and that each one merged by itself. If the Editor hasn't turned on Settings → General → Allow auto-merge, the workflow's warning says so; report it as the one click he needs.

## Must not change
No game file; the guard script's rules (`sims/status/flag_guard.js`) unchanged; every existing check passes.

## Checks before opening the pull request
- Every check in `README.md` passes.
- The new YAML check fails on brief 044's version of `flag-automerge.yml` and passes on the fixed one.

## The Editor's hands-on check
None beyond merging. The test pull requests in step 3 prove it. If one of them waits for you, tell the design chat.

## Report back
- Whether auto-merge turned on with the lab's key or the workflow's own token, and whether the board updated at once or on its hourly run.
- The numbers of the two test pull requests and when each merged.

---

## Report
*Filled in by Claude Code.*

- **What's in:**
  - `.github/workflows/flag-automerge.yml`: the "turn on" and "turn off" steps are block scalars (`run: |`). Same commands, same guard, same key; nothing else in the file changed. `sims/status/flag_guard.js` untouched.
  - `tools/test_workflows_yaml.js` (`// @test job=rules quick=yes`): parses every `.github/workflows/*.yml` and fails naming the file, line and column; also fails a file with no `on:` or `jobs:`. Carries its own proof: brief 044's broken line fails at line 9 of a small sample, the `run: |` form passes.
  - Parser: js-yaml 4.1.0 (MIT), vendored as `tools/vendor/js-yaml.min.js` with `tools/vendor/js-yaml.LICENSE`. No network or package install at test time.
- **Anything beyond the brief, and why:** none.
- **Checks run and results:**
  - The new check on brief 044's file (main before this fix): `FAIL flag-automerge.yml: line 61, column 122: bad indentation of a mapping entry`, the line and column the brief names. On the fixed file, and on all eight workflow files: pass. PyYAML agrees (all parse).
  - `node tools/run-tests.js --check` (67 test files declare how they run), `test_workflows_yaml.js`, `test_flag_guard.js`, `test_tools.js`: all pass. GitHub's `checks` workflow runs the rest.
  - Skipped locally: the quick level and the regression hashes. No game, rule or bot file changed (only a workflow file and a tools test); `checks` runs both on GitHub.
- **Live proof (step 3):** runs after this pull request merges (the fixed workflow only exists on main then). Two flags-only test pull requests (a one-word edit to F044-4's next-step text in `flags/044.md`, then the word put back); the second also records the outcome as a closed row in `flags/044-2.md` (still flags only), since this Report will have merged by then. On this pull request itself the workflow now shows up by name and its job runs (and correctly skips: more than flags) once it's Ready, which proves GitHub reads the file.
- **Known gaps:** a YAML parser can't catch GitHub-only mistakes (a misspelt key like `runs_on`, a bad expression). Those still show up only when GitHub runs the file.
- **Flags closed / opened:** none.
- **Pull request:** https://github.com/productofdefiance/Flagfall/pull/134 (branch `claude/epic-franklin-5g2fn6`)
