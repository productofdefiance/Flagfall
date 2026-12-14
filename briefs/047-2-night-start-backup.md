# Brief 047-2 — Night start backup: the night checks run even when GitHub drops a scheduled start

| | |
|---|---|
| Game version | **none** (tooling only) |
| Chat name | FF Build 047-2 Night Backup |
| Lane | Lab (workflows) |
| Rule set | none |
| Date | 14 Dec 2026 (chat FF Main v4.02.00) |
| Goal | The night checks, and the queued lab runs behind them, start every night of the window |
| Branch | Any branch your session may push to, started from `brief/047-2-night-start-backup` |
| Flags | open new ones in `flags/047-2.md` |
| Waits on | none |
| Order | Can start now; alongside 044-3 (different files: this one only `.github/workflows/` and its tests) |

## Context
Brief 047 moved the night checks to `cron: "7 0 * * *"` (00:07 UTC, 7:07 pm ET), and queued lab runs start only after them. The first night under it, 14 Dec 00:07 UTC, never ran: the scheduled night-checks runs on record are 11 Dec 01:26, 12 Dec 01:24 and 12 Dec 23:58 UTC, then none (checked through the API at 14 Dec 12:36 UTC). The hourly `status-board` schedule (`41 * * * *`) ran on schedule only 4 times between 12 Dec 08:25 and 14 Dec 05:18 UTC. GitHub runs scheduled workflows on a best-effort basis: they can start late, and some are dropped when GitHub is busy, near the top of the hour and around 00:00 UTC most of all. Likely the cause here, not isolated. One dropped start costs a whole night of the lab.

## What to build
1. **More than one start.** Give `night-checks.yml` two backup schedule lines inside the window, for example 00:37 and 01:37 UTC, off the busy minutes. Keep 00:07 as the first. The Editor's window (7 pm to 4 am ET, `sims/lab/capacity.json`) is unchanged.
2. **Run once a night.** Any scheduled run (the first line or a backup, since GitHub may start them late and out of order) first checks whether this night's checks have already run (started on schedule or by hand after the window opened) and, if so, ends at once without filing anything or starting the lab. A run started by hand (`workflow_dispatch`) always runs, as today.
3. **Say when the night didn't start.** If no night checks have run by 03:00 UTC, the status board shows it under Results ("Night checks didn't start tonight") instead of an old pass. Follow how the board shows the release run's states.
4. **Tests.** The workflow still parses (044-2's guard). Test that the once-a-night check runs for a first start, skips for any later scheduled start that night, runs for a hand start, and that the board line shows at 03:00 UTC with no run and not with one.

## Must not change
No game file; no release run. The night checks' content, the lab's planner and capacity numbers, and `status-board.yml`'s schedule (it also rebuilds on pushes and pull request changes, which keeps it fresh in the day).

## Primer
None: tooling only.

## Bot minimum
n/a.

## The Editor's hands-on check
None. The next morning, the status board's Results shows the night checks from that night.

## Report back
The backup times chosen and why; whether the 15 Dec night started on its first line or a backup (from the API).

---

## Report
*Filled in by Claude Code.*

- **What's in:**
- **Checks run and results:**
- **Bot minimum:** n/a
- **Primer:** none
- **Known gaps:**
- **Flags closed / opened:**
- **Pull request:**
