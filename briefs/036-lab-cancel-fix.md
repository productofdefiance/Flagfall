# Brief 036 — Lab: a cancelled run loses nothing, and a Report push doesn't cancel it

| | |
|---|---|
| Game version | **none** (tooling; no game file). Add `releases/036.json` (`"bump": "none"`, `"rules": null`, `"brain": null`, `"ui": null`) and `changelog/036.md` |
| Lane | Lab (tooling) |
| Rule set | none |
| Date | 2 Dec 2026 (1 Dec, evening ET) |
| Goal | A lab run on a pull request that is cancelled files nothing and leaves its job orders queued; a push that changes nothing the lab plays doesn't cancel it; the status board warns before the lab's key expires |
| Branch | Any branch your session may push to, started from `brief/036-lab-cancel-fix` |
| Flags | Close F022-7 (`flags/022.md`), F020-3 (`flags/020.md`), F028-1 (`flags/028.md`) and F027-1 (`flags/027.md`). Open new ones in `flags/036.md` |
| Waits on | none |
| Order | **Can start now**, beside 033, 034 and 035 (workflows and `sims/lab/` only). **Must merge before 012** (the Editor, 1 Dec): Cavalry's overnight runs and the fix pushes after each red team review are exactly what triggers this bug. While it builds, this build's own pull request must not carry a job order |

## Context
The Editor said yes on 1 Dec (chat FF Cavalry v3.21.00), answering four flags.

- **F022-7, F028-1 (one bug, seen on #41 and #65):** brief 024 made a new push to a pull request cancel its lab run (`lab.yml`, `concurrency` with `cancel-in-progress` on pull requests). The cancelled run's `merge` job still runs (`if: always()`), files run folders with 0 games ("Failed: … cancelled"), moves the job orders to `studies/done/` and commits that to the branch. That commit cancels the newer run, whose plan then finds nothing queued. On #41 (22 Nov) this lost 16,000 games without a game played.
- **F020-3 (seen on #60):** a docs-only push (the Report) started a new lab run and cancelled one that had played 70 minutes. The `pull_request` `paths` filter is checked against everything the pull request changes, not the new push, so every push to a pull request that carries a job order or a `board/` change restarts the lab.
- **F027-1:** `secrets.LAB_TOKEN || github.token` only checks that the secret is set. An expired key still wins, so deliveries and results pull requests fail and nothing reaches `main`. The key was made 21 Nov 2026 with a one-year expiry.

Today's workaround, in every Code chat: never push to a pull request while its lab run plays. This brief removes the need for it.

## Scope
In: the merge step on a cancelled run; which pushes cancel a playing run; a key-expiry warning on the status board; tests; CLAUDE.md's wording if the workaround is mentioned.
Out: any game file (`board/`, the lab's `play.js`, `order.js`, `plan.js` game logic, `board/tests/rng.js`); the release run's rules (brief 031, 031-2); capacity shares (brief 024); renewing the key (the Editor's job).

## What to build

### 1. A cancelled run files nothing
- When every play part of a run was cancelled, or the run itself was cancelled before its parts finished, the `merge` job files **no** run folder, moves **no** job order out of `studies/queue/`, and commits nothing to the branch. Its step summary says in one line why it filed nothing.
- When some parts finished and others were cancelled, keep today's partial behaviour (file what finished, marked Failed) **only** for a run that was not cancelled by a newer push; a run cancelled by a newer push always files nothing, because the newer run replays the same orders.
- A job order is never moved to `studies/done/` with 0 games played, whatever the cause.
- Nothing about a run that finished changes: same folders, same summaries, same release comment.

### 2. A push that changes nothing the lab plays doesn't cancel it
- A new push to a pull request cancels the playing lab run **only** if that push itself (its own commits since the run's commit, not the whole pull request) changes a file under `studies/queue/`, `board/` or `sims/lab/`, or a `releases/` file. A push of the Report, a flag row, a changelog or any other `.md` file leaves the playing run alone and starts no new one.
- How is yours to choose. Known constraint: `concurrency` cancels at queue time, before any job can look at the diff, and the `paths` filter sees the whole pull request. One way: a small first job decides from the push's own diff (`github.event.before` .. `github.event.after` on a `synchronize` event) and only then starts the lab run in a cancellable group; a push it skips leaves the old run playing. Say in the Report what you built and why.
- A force push, or a push whose `before` commit isn't in the branch any more, counts as changing everything (today's behaviour).
- `workflow_dispatch` and `main` behave exactly as today.

### 3. Key-expiry warning (F027-1)
- A repository variable (not a secret) `LAB_TOKEN_EXPIRES` holds the key's expiry date (`2027-11-21`). The Report tells the Editor the clicks to set it once.
- The status board (`BOARD.md` and the page) shows one line, `Lab key expires on <date>: renew it`, from 30 days before that date, and `Lab key expired on <date>: results can't reach main` after it. No variable set: no line.
- No other change to how the key is used.

### 4. CLAUDE.md
If CLAUDE.md or any brief template tells Code not to push while a lab run plays, replace it with one line saying what this brief made safe. Keep everything else.

## Rules it touches
None in the game. Each of these becomes a test (`sims/lab/test_workflows.js` or a new test with its `// @test` line):
- A run whose parts were all cancelled: merge files nothing and moves no order (simulate the job results).
- A run cancelled by a newer push with some parts finished: files nothing.
- A run with a failed (not cancelled) part: files the finished parts marked Failed, as today.
- No path leads to an order in `studies/done/` with 0 games.
- The push decision: a push touching only `briefs/*.md`, `flags/*.md`, `changelog/*.md` → no cancel, no new run; a push touching `board/engine.js`, `studies/queue/x.json`, `sims/lab/plan.js` or `releases/NNN.json` → cancel and replay; a force push → cancel and replay.
- The board's expiry line: 31 days before → none; 30 days → warning; after → expired; no variable → none.

## Bot minimum
n/a: nothing the bot does changes.

## Must not change
- Every game file is byte-identical to `main` (the game key is unchanged, so no release run).
- A lab run that isn't cancelled files exactly what it files today.
- Runs on `main` and hand starts are never cancelled by a push.
- Brief 031 and 031-2's release rules.

## Checks before opening the pull request
- Every check in `README.md` passes (game checks may be skipped locally: no game file changed; say so).
- The new tests above are in `checks` with their `// @test` line.
- **Proof on GitHub, in the Report:** on a scratch pull request (closed unmerged afterwards) carrying a small screen job order, push a `.md` change while it plays: the run keeps playing and files its results once. Then push a change to the job order while it plays: the old run is cancelled, files nothing, and the new run plays and files once. Give both run links.

## The Editor's hands-on check
One step: set the repository variable `LAB_TOKEN_EXPIRES` to `2027-11-21` (the Report gives the clicks). Nothing to play.

## Report
*Filled in by Claude Code.*

- **What's in:**
  - **What decides whether a push cancels the run (two plain lines):** a new first job in the lab, `gate`, looks only at the commits in the new push. If they change a job order, `board/`, `sims/lab/` or `releases/` (or it is a force push), the gate cancels the pull request's older lab runs and this run plays; otherwise this run stops at the gate and the playing run carries on.
  - **Why this way:** GitHub's `concurrency` cancels at queue time and its `paths` filter sees the whole pull request, so neither can tell a Report push from a job-order push. Pull request runs now each get their own concurrency group (no queue-time cancel); the gate cancels older runs itself through GitHub's API (`actions/runs/<id>/cancel`, the workflow already had `actions: write`) and waits up to 15 minutes for them to wind down, as the old group did. `main`, the nightly chain and hand starts keep their single `lab-main` group, never cancelled. The decision is `sims/lab/cancel.js` (`pushDecision`).
  - **A cancelled run files nothing (part 1):** the merge job now asks `cancel.js` (`mergeDecision`) first. If the run was cancelled (`cancelled()`), any play part was cancelled, or no part finished, it files no run folder, moves no job order, posts no release comment, commits nothing, and its step summary says why in one line. Failed (not cancelled) parts file what finished, marked Failed, as before. A finished run files exactly as before. GitHub cannot cancel one part on its own, so a cancelled part always means a cancelled run; the brief's two cases (cancelled by a newer push, cancelled by hand) both file nothing.
  - **No order in `studies/done/` with 0 games:** `merge.js` itself now skips (no folder, no move, one line on stderr) any job order with no game played, whatever called it.
  - **Key-expiry warning (part 3):** the status board reads the repository variable `LAB_TOKEN_EXPIRES` (the workflow passes `vars.LAB_TOKEN_EXPIRES`; never the key). From 30 days before: `! Lab key expires on <date>: renew it` under VERSION in `BOARD.md` and a "Renew soon" row on the page; after the date: `Lab key expired on <date>: results can't reach main`. No variable: no line.
  - **CLAUDE.md (part 4):** checked; neither CLAUDE.md nor `briefs/TEMPLATE.md` mentions the hold-pushes workaround (it lived only in the flags), so nothing to replace. The closed flags and `changelog/036.md` say it is no longer needed.
  - **Clicks for the expiry variable:** repository page → Settings → Secrets and variables → Actions → **Variables** tab → New repository variable → Name `LAB_TOKEN_EXPIRES`, Value `2027-11-21` → Add variable. The line appears on the board from 22 Oct 2027.
- **Anything beyond the brief, and why:** `merge.js` refuses to file or move a 0-game order on its own (the brief's "whatever the cause"); the release-comment step exits quietly if no release folder was written.
- **Checks run and results (paste regression hashes):** no game file changed (`board/` untouched apart from the local, uncommitted version stamp), so the game checks and regression hashes were not rerun in the session; `checks` runs them on GitHub. Run here: `sims/lab/test_cancel.js` (new, 47 checks, all pass), `sims/lab/test_workflows.js` (all pass, one check added for the gate), `sims/status/test_board.js` and `test_page.js` (pass), `tools/run-tests.js --check` (50 test files declare their line), `run-tests.js --level quick --job rules`: 35 of 35 ran, all pass (3 failed on the first try only because the local version stamp was removed while they ran; rerun, they pass). All session runs; GitHub's `checks` passed on the pull request.
- **Proof on GitHub (scratch pull request #91, Draft, closed unmerged, 100-game screen `brain8` mirror 7v7, about 4 minutes of play):**
  - `.md` push while playing: run https://github.com/productofdefiance/Flagfall/actions/runs/46803462015 kept playing (all 4 parts) and filed once (`scratch-036-proof`, 100 games, one results commit). The `.md` push's own run https://github.com/productofdefiance/Flagfall/actions/runs/46804332607 stopped at the gate: nothing planned, nothing cancelled.
  - Job-order push while playing: run https://github.com/productofdefiance/Flagfall/actions/runs/46804924220 (order v2) was cancelled with 3 of 4 parts finished and filed nothing (no `-b` folder, no commit, order left queued). The new run https://github.com/productofdefiance/Flagfall/actions/runs/46805275029 (order v3) played and filed once (`scratch-036-proof-c`, 100 games).
  - Worth knowing: in the cancelled run GitHub's own "run cancelled" signal did not reach the merge job (that step was skipped); the second rule (any cancelled part means nothing is filed) is what stopped it. Both rules stay, and the test covers the case.
  - Also seen: a pull request with merge conflicts gets no runs at all, and after the sync the sync push (no lab change) correctly started nothing (F036-2).
  - These results were filed only on the scratch branch, never on `main`.
- **Baseline table (rule changes only):** n/a, no rule change.
- **Bot minimum (met / not met, with numbers):** n/a, nothing the bot does changes.
- **Settings review (brain builds only):** n/a.
- **Known gaps:**
  - The docs-only push still creates a lab run on GitHub, which stops after the ~30-second gate job (GitHub starts a run before any job can read the diff). It plays nothing and cancels nothing.
  - F036-1: a `.md` push no longer re-plans a release run whose checks failed. Asked.
  - If an older run's merge had already pushed its results when the new gate cancels it, those results stay (they had games played); the new run then finds those orders in `studies/done/` and plays only what is still queued. Same as today.
- **Flags closed / opened:** closed F022-7, F020-3, F028-1, F027-1 (all FIXED). Opened F036-1 and F036-2 (ASK).
- **Pull request:** #90 (draft), branch `claude/build-brief-036-ykcgo2`.

### Follow-up 036-2 (F036-2)
- **What's in:** the gate also plays a push it would skip when the pull request still has job orders in `studies/queue/` (added or changed against its base, the plan's own pick) and no older lab run of it is playing or queued. Such a run cancels nothing. If GitHub can't say whether a run is playing, it doesn't start, so the same orders are never played twice at once. `sims/lab/cancel.js` (`wakeDecision`), `lab.yml` gate step.
- **Checks:** `sims/lab/test_cancel.js` now 58 checks, all pass (the new ones fail on 036's code: `wakeDecision` is missing); `test_workflows.js` passes. No game file changed, so game checks and hashes were not rerun here (session run; GitHub's `checks` runs them).
- **Not proven on GitHub:** no scratch pull request this time (the Editor asked for nothing more than the fix). The decision is tested on a real git history; the only untested part is GitHub's answer to "how many older lab runs are still going", the same query 036's proven cancel step uses.
- **Known gap:** a broken job order (the plan refuses it) is re-planned on every docs push; each such run stops at the plan in about a minute.
- **Added before merge (the Editor, 2 Dec): one missing pull request ref no longer blocks waits-on.** Results pull request #98 has no `refs/pull/98/head` on GitHub, and `tools/waits-on.js` and the status board fetched every open pull request's head in one `git fetch`, so that one ref failed both: waits-on posted no status (its job stayed green because `tee` hid the failure) and every pull request since was blocked on the required check. Now both fetch main and the briefs in one go, then each pull request's head on its own (`WO.fetchHeads`). A missing one is skipped with one warning line (`pull request #98: GitHub has no refs/pull/98/head, so it was skipped (the others are still checked)`) and gets no status. The waits-on job runs with `set -o pipefail`, so a failing script turns it red. Test: `tools/test_tools.js` builds a scratch origin with `refs/pull/1/head` and `refs/pull/3/head` but none for #2: #2 is skipped with its warning, #1 and #3 are fetched, and the old single fetch is shown failing on the same setup.
  - **Not as expected:** this pull request's own waits-on status will *not* appear by itself. `waits-on.yml` deliberately checks out `main` and runs main's `tools/waits-on.js` ("main's script reads main live, whatever started the run"), so until this merges, main's old script still fails on #98. Only the `pipefail` line (the workflow file comes from the pull request) takes effect here, so the job now shows red instead of green. Letting a pull request run its own waits-on script would let any pull request pass its own required check, so I did not add that.
- **Pull request:** see the pull request titled `036-2 Lab · Wake waiting job orders (none)`, branch `claude/build-brief-036-ykcgo2`.

