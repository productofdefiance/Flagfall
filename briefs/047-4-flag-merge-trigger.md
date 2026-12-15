# Brief 047-4 — Flags merge themselves again: back to the `pull_request` trigger

| | |
|---|---|
| Game version | **none** (tooling only) |
| Chat name | FF Build 047-4 Flag Merge |
| Lane | Lab (workflows) |
| Rule set | none |
| Date | 15 Dec 2026 (chat FF Main v4.03.00) |
| Goal | Flag-only docs pull requests merge themselves again, as they did until 13 Dec |
| Branch | Any branch your session may push to, started from `brief/047-4-flag-merge-trigger` |
| Flags | none expected; open new ones in `flags/047-4.md` |
| Waits on | none |
| Order | Can start now, and first: small, and the Editor is merging flag pull requests by hand until it lands. Alongside 047-3 and 050 (different files) |

## Context
`flag-automerge.yml` has failed at startup on every pull request since brief 047 changed its trigger to `pull_request_target` on 13 Dec (44 `startup_failure` runs on record, the first at 13 Dec 13:16 UTC; the last success was on the old `pull_request` trigger). The run page's annotation reads "GitHub restricts `pull_request_target` on public repositories by default" and asks for an Actions policy. GitHub has blocked that trigger by default in all public repositories since 2 Dec 2026 (GitHub's changelog, "pull_request_target blocked by default December 2"). This repository is public, so no `pull_request_target` workflow can start here. 047 chose it so a pull request that edits the workflow cannot run its own edited copy; that benefit is not worth a setting only the Editor can change, and the old trigger worked.

## What to build
1. In `.github/workflows/flag-automerge.yml`, change `pull_request_target:` back to `pull_request:`, keeping the types (`opened, synchronize, reopened, ready_for_review`) and `branches: [main]`. Replace the comment above it: say why (GitHub blocks `pull_request_target` by default on public repositories since 2 Dec 2026, so the run fails at startup; the date this was found, 15 Dec) and what limits the risk 047 was closing: the job runs only for non-Draft pull requests from this repository (never a fork), its guard script is always main's (`actions/checkout` with `ref: main`), the auto-merge only turns on for a flags-only change (`sims/status/flag_guard.js`), and GitHub still merges only when the required checks (`checks`, `waits-on`) pass. Nothing else in the file changes.
2. Tests. `sims/status/test_flag_guard.js` line 30 expects `pull_request_target`: change it to expect `pull_request`. Add one check (in `tools/test_workflows_yaml.js` or beside it): no file in `.github/workflows/` uses `pull_request_target`, and the failure message gives the reason above, so the next chat does not bring it back.
3. Say in the Report what the 047 trade-off costs now: a pull request that edits the workflow file runs its own copy. Name who can do that (anyone who can push a branch here) and what still stands in the way (the same-repository rule, the required checks).

## Must not change
No game file. The guard script, auto-merge method and key (`LAB_TOKEN`), and every other workflow. Do not touch the repository's settings or any Actions policy.

## Primer
None: tooling only.

## Bot minimum
n/a.

## The Editor's hands-on check
None to start. After it merges, the next flags-only docs pull request (not a Draft) turns on its own auto-merge and merges once its checks pass. Docs pull request #156 is open now: merge it by hand, as before.

## Report back
The run of this pull request's own `flags merge themselves` workflow: it now runs on the pull request's own copy, so it must start (not `startup_failure`) and, because this pull request is not flags-only, report "no auto-merge". Give its run id and conclusion. Anything else in `.github/workflows/` that uses a trigger GitHub restricts on public repositories (none found by grep on 15 Dec).

---

## Report
*Filled in by Claude Code.*

- **What's in:** `.github/workflows/flag-automerge.yml` back on `pull_request` (same types, `branches: [main]`), with the comment the brief asked for. Nothing else in the file changed. `sims/status/test_flag_guard.js` now expects `pull_request`. `tools/test_workflows_yaml.js` fails any workflow whose parsed `on:` includes `pull_request_target` (a word, list or mapping), with the reason in the message; it reads triggers, not text, so the comment's mention of the name doesn't trip it.
- **Anything beyond the brief, and why:** the brief named only line 30 of `test_flag_guard.js`, but line 34 also had to change: it asserted the opposite ("no plain pull_request event, Brief 047") and would have failed. It now checks the workflow has no `pull_request_target`.
- **Checks run and results:** `test_flag_guard.js` all pass; `test_workflows_yaml.js` all pass (8 files, none on `pull_request_target`), and its new check fails on main's copy of `flag-automerge.yml` with the reason; `test_tools.js` passes; `check-release.js` against main passes. No game file changed, so no replay hashes, engine checks or simulations were run (tooling only, per Process).
- **This pull request's own run of the workflow:** run **49519499660** (`pull_request`, on Ready for review): started and concluded **success**; guard said `action=skip`, "it changes more than flags (…): it waits for the Editor"; both auto-merge steps skipped, and the pull request has no auto-merge. The earlier Draft run (49514092170) was `skipped` by the job's Draft guard, as designed. Main's own copy still runs alongside on `pull_request_target` and fails at startup (49519499823, 49514091908); that stops once this merges. Note: I marked the pull request Ready before writing this line, because the workflow doesn't run on a Draft.
- **What the 047 trade-off costs now:** a pull request that edits `flag-automerge.yml` runs its own edited copy, with `contents: write`, `pull-requests: write` and the `LAB_TOKEN` secret available to it. Anyone who can push a branch to this repository can do that: anyone with write access (the Editor, and Claude sessions acting through the Editor's GitHub connection). Forks can't: GitHub gives a fork's `pull_request` run no secrets and a read-only token, and the job's `if:` skips forks anyway. What still stands in the way of a bad merge: an edited copy can turn on auto-merge for anything, but GitHub still merges only when the required checks (`checks`, `waits-on`) pass, and those run from their own workflow files. The real exposure is the key, not the merge: an edited copy could read `LAB_TOKEN`, which can push. That was already true of `lab.yml` and `night-checks.yml`, which run on `pull_request` with secrets, so this restores the pre-047 position rather than opening a new hole.
- **Other restricted triggers in `.github/workflows/`:** none. Grep finds no other `pull_request_target`. `lab.yml` uses `workflow_run`, which GitHub hasn't restricted: its night runs on 10 to 13 Dec succeeded and 14 Dec's was cancelled, none `startup_failure`.
- **Bot minimum:** n/a
- **Primer:** none
- **Known gaps:** the brief's premise (GitHub's 2 Dec default) is taken from the brief and the run annotation; I confirmed only the effect: every run since 13 Dec 13:16 UTC ended `startup_failure`.
- **Flags closed / opened:** none.
- **Pull request:** #158 (branch `claude/trusting-fermi-f6htcu`)
