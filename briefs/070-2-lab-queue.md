# Brief 070-2 — Lab queue

| | |
|---|---|
| Game version | none (workflows and tooling; no `board/` change) |
| Chat name | FF Build 070-2 Lab Queue |
| Lane | Lab |
| Rule set | none |
| Date | 26 Dec 2026 |
| Goal | A merge can't push a night's tests out of the queue, and lab runs together leave 2 machines free |
| Branch | Any branch your session may push to, started from `brief/070-2-lab-queue` |
| Flags | F070-1, F070-2 |
| Waits on | 070 |
| Order | Can start now; changes no game, so it can run beside any build |

## Context
Brief 070 raised two flags. The Editor said yes to both on 26 Dec 2026 (chat FF Main v4.11.02 - Open items).

## Scope
**In:** the lab's queue on main, and how many machines a night or rush run takes. **Out:** daytime shares, the night window, the publish steps, any game file.

## What to build
1. **Runs wait in line (F070-1).** Give the lab's `lab-main` queue `queue: max` (GitHub, May 2026: up to 100 waiting runs, in order). `cancel-in-progress` stays false. Pull request runs keep their own groups and behave as now.
   - More runs will now really start after a wait. A night or hand start with no orders named must read `studies/queue/` from `main` as it is when the run **starts**, not when it was queued, so no job order is played twice. The same goes for a release run that an earlier run already played. A run with nothing left to play ends quickly and takes no playing machines.
2. **Free machines counted across runs (F070-2).** A night or rush run takes N, less `nightReserve`, less the machines other lab runs are using when it starts (`labUsing` in `gatherQueue`), and never less than `minimum`. If the queue can't be read, it takes N less `nightReserve`, as now. The run's one-line reason says how many it left to other runs.
   - **Don't let one busy moment shrink a whole night.** The share is chosen once, at the start. When other lab runs reduced it, play in two waves: the first of at most twice the playing share in parts, the second with everything left and a share chosen afresh.
   - Known limit, accepted: a run that starts small, or two that start in the same minute, can still overlap. Say so in the README; build no more for it.

## Rules it touches
None of the game's. Workflow rules: Brief 024 (shares and waves), 036 (pull request runs), 047 and 070 (night start, publish wait).

## Bot minimum
n/a

## Primer
None: no rule, unit or screen changes.

## Must not change
Every game, preset and replay hash; daytime shares; a night or rush run with no other lab run playing still takes 18 of 20 in one go.

## Checks before opening the pull request
- `test_capacity.js`: a night run alone takes 18; with another lab run using 12, it takes 6 in two waves; with 18 in use, `minimum`; unreadable queue, 18. Rush the same.
- `test_workflows.js`: the main group has `queue: max` and no in-progress cancel; pull request groups are unchanged.
- A test, or a trace in the Report, that a run which waited behind another one doesn't play the same order again.

## The Editor's hands-on check
None. The design chat reads the first night after the merge.

## Report back
What a queued night does when a release run is playing and a build merges behind it, step by step.

---

## Report
*Filled in by Claude Code.*

- **What's in:** both parts. Runs on main wait in line, and a run asks what is left to play when it starts. Night and rush runs leave out the machines other lab runs are using, and play in two waves when that made their share smaller.
- **Anything beyond the brief, and why:**
  - **Reading main at the start isn't enough.** A run's results reach main through a pull request that lately took 14 minutes to 15 hours to merge, and the next run in line starts as soon as the first ends. It would have found the same job orders still queued and played them again. So a run also reads the open results pull requests: an order one of them moves out of the queue has been played. Release runs already had this guard (review F1).
  - **It covers every run on main,** also a push and job orders named by hand, not only runs with none named.
  - **A restart keeps the night's name,** so job orders set aside for a release run are still filed as the night's.
- **What a queued night does when a release run is playing and a build merges behind it, step by step:**
  1. Release run R (version A) is playing. The night checks end and start the lab: night run N waits. Build B merges: its run P waits behind N. Before, P would have replaced N.
  2. R ends and opens its results pull request. N starts at once, takes main as it is now (B included), and sees R's results in the open pull request, so A isn't played again.
  3. B needs a release run and none is filed, so N plays B's first. If B is main's newest commit, N plays the night's job orders with it. If something merged after B, N plays B alone, sets the job orders aside and queues a new night run, N2.
  4. P starts. B's release run is in N's results pull request, so P has nothing to play and ends without playing machines.
  5. N2, if there is one, plays the job orders. If B changed no game, N gives it a "same games as" line instead of a release run and plays the job orders straight away.
- **Checks run and results (paste regression hashes):**
  - In this session, all passed: `test_queue_now.js` (new, 13: the plan job's own steps on a made-up repository), `test_capacity.js` (55), `test_workflows.js`, `test_release_checks.js`, `test_cancel.js`, `test_night_once.js`, `test_tools.js`.
  - The brief's cases: alone 18 in one go; beside a run using 12, 6 in two waves (12 parts, then 8); 18 in use, the minimum of 2; queue unreadable, 18. Rush the same.
  - Skipped here: the other tests, the replay hashes and all simulations. No file in `board/` and no game-key file changed (`plan.js` is untouched). GitHub runs the full quick set on the pull request.
- **Baseline table (rule changes only):** n/a.
- **Bot minimum (met / not met, with numbers):** n/a.
- **Primer (lessons added or changed, or none):** none.
- **Settings review (brain builds only): settings with no effect found; settings that seem to be missing (with evidence):** n/a.
- **What can only be proven on main:** that GitHub keeps several runs waiting in order. To see it: two `lab` runs on main "pending" at once in the Actions tab, and neither cancelled.
- **Known gaps:**
  - The overlap the brief accepts (README, The lab).
  - A night run's second wave doesn't count its own release checks if they are still playing, so it can use a few machines too many until they end.
  - If GitHub can't list the open results pull requests, main alone decides, as before, and an order could be played twice.
- **Flags closed / opened:** closed F070-1 and F070-2. Opened F070-2-1 (`ASK`).
- **Pull request:** PRLINK, from `claude/sharp-carson-s67qyu`.
