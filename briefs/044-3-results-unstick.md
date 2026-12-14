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
  - **Pinned tests.** `sims/status/pinned.js` holds the one copy of `frozenReader` (moved out of `test_trends.js`) and `statusReader(top)`, results/ pinned at **v4.01.00** (`STATUS_PIN`). Which tests were pinned, and how:
    - `test_board.js` (section 4, status line and Results card): read the live `results/` and expected "Release run v4.01.00 · 12 Dec · 1,000 games per format", 31.9% and 0.73 s. Now `statusReader`.
    - `test_page.js` (Brief 044 block: both tabs, minor tables, "15.7 / 25" average turn, picker default): read the live `results/` and expected v4.01.00's numbers. Now `statusReader`. (It runs inside `test_board.js`, so the brief's one failing check showed in both.)
    - `test_page_browser.js`: read the live `results/`; it passed with #148 by luck (no newest-run text), pinned anyway.
    - `test_trends.js`: already frozen at v3.22.00 for the back-fill (kept, now from `pinned.js`); its v4.01.00 holder and speed checks read the live folder but find v4.01.00 by name, so they were safe; pinned anyway so a later re-filing can't move them.
    - Swept every test reading `results/` (`fileReader(`, `results/index.csv`, `readdirSync` of results): the lab tests (`test_stall.js` and others) work on temporary copies or compare a rebuilt index with the filed one byte for byte, which stays true whatever is filed. No other test names a newest run, version, date or number. The full quick level with #148 merged in (below) confirms it.
  - **Guard** (`sims/status/test_results_pin.js`, quick): preloads `sims/status/fake_newer.js`, which makes every `trends.fileReader` see one more release run, v9.99.00 dated 1 Jan 2099 (a copy of the newest real run's folder), then runs `test_board.js` (with `test_page.js`'s checks) and `test_trends.js` and requires both to pass. It also checks that the fake really is seen (latest = v9.99.00), so it can't pass by accident.
  - **F048-2: a stuck delivery shows as Broken.** The board reads the open `lab/**` pull requests (their release versions from the files they change, their `checks` job). One open more than 6 hours after it opened makes main Broken: status line, Needs you row 1 (link: Open the pull request) and BOARD.md (`! main broken since v4.02.00 (results waiting to merge in #148)`). It goes once the pull request merges or closes. The other causes keep their wording and order; the stuck delivery comes after a failed release run. Today's live board: "v4.02.00's results are waiting to merge in #148 (open 23 h): their checks failed." (`briefs/img/044-3/stuck-delivery-desktop.png`).
- **Anything beyond the brief, and why:**
  - The reason says what the checks are doing (failed, still running, passed but not merged, none ran), so the Editor knows whether a click will do. Two stuck deliveries: the oldest is named, the rest counted.
  - The board's `checks` reading is now one helper shared by build pull requests and deliveries (same rule as before).
- **Item 4, getting #148 in (the clicks):** after this pull request merges: open #148 → **Close pull request** → **Reopen pull request**. Reopening makes GitHub build a fresh merge with today's main (this fix included) and starts `checks` and `waits-on` again (both run on "reopened"). When they pass: if #148 shows **Enable auto-merge**, click it (closing may turn auto-merge off); otherwise it merges by itself. Re-running the old failed run won't do: it tests the old merge. Not yet tried on #148 (it can only work once this is on main); if #148 doesn't merge, the board keeps showing it as Broken, which says so. **046's results:** a delivery opened after this merges already contains the fix and needs nothing; one opened before needs the same close and reopen. Why nothing does this by itself: F044-3-1.
- **Any other way a results pull request could get stuck:** (1) a conflict outside `results/INDEX.md` and `results/index.csv` ("results refresh" leaves it for a person); (2) the lab's key expired: the delivery's checks don't start by themselves (the board already warns before the key expires); (3) Allow auto-merge turned off in Settings; (4) any test that reads live state that grows (results, flags, chats) and expects a fixed newest item: the guard covers results only. Each of these now shows on the board after 6 hours as a stuck delivery.
- **Checks run and results:**
  - With #148's commit merged in locally (main at the brief's base plus `refs/pull/148/head`, then this build, `stamp-version.js --local`): `test_board.js` pass ("All status board checks passed."), `test_page.js` pass, `test_results_pin.js` pass, `test_trends.js` pass, `test_page_browser.js` pass; the live latest release there is v4.02.00. Full quick level in that tree: 69 of 69 tests ran, 0 failed (session run, 14 Dec).
  - The guard on today's main (main's tests, with the guard and its preload copied in): **fails**: `test_board.js` "Results: the latest release run, shown with its date even when older than 24 hours, and a Trends link". On this build: passes.
  - `node tools/run-tests.js --check`: every test file declares how it runs. GitHub's `checks` runs the rest.
  - Skipped: `regress_engine.js` hashes and a release run: no file under `board/` or any game file changed.
- **Bot minimum:** n/a
- **Primer:** none
- **Known gaps:** the clicks for #148 can't be proven before this merges (above). The 6-hour rule also catches a delivery that's merely slow (a big night's checks); in practice deliveries merge within about 10 minutes.
- **Flags closed / opened:** closed F048-2 (`flags/048.md`). Opened F044-3-1 (ASK: let "results refresh" restart a stuck delivery's checks).
- **Pull request:** https://github.com/productofdefiance/Flagfall/pull/149 (branch `claude/epic-franklin-5g2fn6`)
