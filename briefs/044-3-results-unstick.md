# Brief 044-3 — Unstick release results: fix the status board test, show a stuck delivery as Broken

| | |
|---|---|
| Game version | **none** (tooling only) |
| Chat name | FF Build 044-3 Results Fix |
| Lane | Lab (status page tooling) |
| Rule set | none |
| Date | 14 Dec 2026 (chat FF Main v4.02.00) |
| Goal | Release results pull requests can merge again, and a stuck one shows on the board |
| Branch | Any branch your session may push to, started from `brief/044-3-results-unstick` |
| Flags | closes F048-2; open new ones in `flags/044-3.md` |
| Waits on | none |
| Order | Can start now. Should merge before 046 so 046's release results don't stick the same way |

## Context
Pull request #148 (`lab/20261213-131615-49101182685`, "Lab results, 2026-12-13 (day)") delivers v4.02.00's release run. It only adds files under `results/` and `studies/done/`, and it merges with main without a conflict, yet `checks / tests (rules)` fails, so auto-merge never fires. Trends on the status page is still on v4.01.00 because of it.

Cause, reproduced by the design chat (main at 471f23b with #148 merged in, after `tools/stamp-version.js --local`): `sims/status/test_board.js` and `sims/status/test_page.js` fail one check, "Results: the latest release run, shown with its date even when older than 24 hours, and a Trends link". Both pass on plain main. The test builds Trends from the live `results/` folder (`TR.gather(TR.fileReader(TOP), …)`, test_board.js line 402) and then expects the text of one particular run: `Release run v4.01.00 · 12 Dec · 1,000 games per format`, `31.9%`, `0.73 s` (lines 413 to 416). Once any newer release run is filed, the newest is no longer v4.01.00 and the check fails. So **every** future release results pull request fails the same way, not only #148.

`sims/status/test_trends.js` already avoids this: it reads `results/` through `frozenReader(…, FROZEN)`, which hides release runs filed after a fixed version. Use that pattern.

F048-2 (the Editor, 13 Dec: agreed, next lab build) is the same gap seen from the board: a delivery pull request that never merges leaves the version with no folder in `results/`, and nothing on the board says so. The board said "Queue: clear" all through this.

## Scope
In: the two tests, any other test pinned to "the newest run in `results/`", and F048-2. Out: any game file, the lab's planner, how results are delivered or merged, the status page's look (apart from the one Broken reason below).

## What to build
1. **Tests that don't depend on what's filed next.** In `test_board.js` and `test_page.js`, read `results/` through a frozen reader (the same as `test_trends.js`; share it from one place rather than copying it) fixed at v4.01.00, so their expected text stays true whatever is filed later. Then sweep every test that reads the live `results/` folder (`grep -rn "fileReader(" sims tools board/tests`) and fix any other check that names a specific newest run, version, date or number.
2. **A guard.** One quick check that adds a fake newer release run (a temporary index row and folder, or an in-memory reader) and runs the status board and page tests' Results checks against it. It must fail on today's main and pass after item 1.
3. **F048-2: a stuck delivery shows as Broken.** A `lab/**` delivery pull request still open more than 6 hours after it opened shows main as Broken on the status board, with a reason naming the pull request and its version (for example: "v4.02.00's results are waiting to merge in #148 (open 23 h): their checks failed"). Once it merges or closes, the reason goes. Follow how brief 048 shows a failed release run (F044-4). Tests for: open 5 h (not Broken), open 7 h (Broken), merged (not Broken).
4. **Get #148 in.** After the build is open, find out how #148 can get a fresh check run against main that includes the fix. Re-running the old run tests the old merge, and the web page has no "Update branch" button. Write the exact clicks for the Editor in the pull request's "Before you merge:" list (for example: close and reopen #148 after this merges, then merge it once its checks pass), and check that the same step will work for 046's results.

## Rules it touches
None in the game. Status page: the Broken states from brief 031-2, F038-2 and F044-4 must keep their current wording and order; a stuck delivery is one more reason, below a failed release run.

## Bot minimum
n/a (no game change).

## Primer
None: tooling only, nothing a player learns.

## Must not change
No file under `board/`; every preset plays and replays identically (no release run: no game file changes); every existing status board check passes; `results/INDEX.md` and `results/index.csv` are not committed (main rebuilds them).

## Checks before opening the pull request
- Every check in `README.md` passes.
- With #148's commit merged in locally (`git fetch origin refs/pull/148/head`), `test_board.js` and `test_page.js` pass. Paste the result in the Report.
- The guard from item 2 fails on main and passes on the build.

## The Editor's hands-on check
None beyond the clicks in item 4. After that, the status page's Trends tab shows v4.02.00.

## Report back
Which tests were pinned and how each was fixed; the item 4 clicks and whether they worked on #148; any other way a results pull request could get stuck.

---

## Report
*Filled in by Claude Code.*

- **What's in:**
- **Anything beyond the brief, and why:**
- **Checks run and results:**
- **Bot minimum:** n/a
- **Primer:** none
- **Known gaps:**
- **Flags closed / opened:**
- **Pull request:**
