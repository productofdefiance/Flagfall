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

- **What's in:**
- **Anything beyond the brief, and why:**
- **Checks run and results:**
- **This pull request's own run of the workflow:**
- **Bot minimum:** n/a
- **Primer:** none
- **Known gaps:**
- **Flags closed / opened:**
- **Pull request:**
