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
