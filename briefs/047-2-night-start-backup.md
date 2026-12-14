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

- **What's in:** night checks now have three start times: 00:07 UTC first, with backups at **00:37 and 01:37 UTC**. I took the brief's example times. They're off the busy top of the hour (and off :00 and :30). Both are well before the board's 03:00 UTC deadline, so the warning only appears if all three fail, and either one still leaves the lab 7 or more hours of the window. A new `once` job asks `sims/lab/night_once.js` whether tonight's night checks already ran. "Tonight" means since the window opened at 7 pm ET (from `capacity.json`). A run counts if it is a scheduled or hand-started run on main and not cancelled. If one has run, the start cancels itself; for a scheduled start, only an earlier run or a hand start counts, so two simultaneous starts never both stand down. A hand start always runs. If GitHub's API can't be read, the start runs anyway. `lab.yml` ignores a cancelled night, so a stood-down start plays nothing. From 03:00 UTC with no run tonight, the status board's Results says "Nightly checks: didn't start tonight (window opened 14 Dec, 7:00 pm ET)". The page shows it with a Heads up pill. A cancelled run never shows as the night's result.
- **Anything beyond the brief, and why:** files outside `.github/workflows/`: the once-a-night logic is a small script (`sims/lab/night_once.js`), so it can be tested without GitHub. Item 3 needs `sims/status/board.js` and `page.js`. And `lab.yml` had to ignore a cancelled night, because the lab starts after every completed night-checks run, so a stood-down start would otherwise start the lab again. Side effect: a night run someone cancels by hand no longer starts the lab (before, it did).
- **Checks run and results:** after `stamp-version.js --local`: new `sims/lab/test_night_once.js` (28 checks, 0 failures): first start runs; a later backup stands down; two at once means only the earlier runs; a late first line next morning stands down after a backup; hand starts after the window opened count and earlier ones don't; cancelled and pull request runs don't count; a failed run counts; a hand start always runs; with no API, it runs. Board: the warning at 03:00 UTC with no run, none at 02:59, none with a run tonight, replaced by a late morning start, the same deadline in summer time, a cancelled run never shown as the result, on both `BOARD.md` and the page. `test_workflows.js` gained 6 checks on the real `if:` lines (only a scheduled start asks; go, no-go, hand start, self-cancelled; the lab skips a cancelled night but not a failed one). All pass, as do `test_capacity`, `test_board`, `test_page`, `test_page_browser`, `test_flag_guard`, `test_trends`, `test_results_pin`, `test_workflows_yaml` (all workflows parse), `test_tools` and `run-tests.js --check` (73 files). Skipped: game checks and `regress_engine.js`, because no game file is touched.
- **Did the 15 Dec night start on its first line or a backup?** Not knowable yet: this is written on 14 Dec before that night. The schedule only takes effect once merged; I'll answer from the API in the next Code chat or a follow-up. What the API does show: the 14 Dec 00:07 start wasn't dropped. It ran at 13:49 UTC, 13.7 hours late (F047-2-1).
- **Bot minimum:** n/a
- **Primer:** none
- **Known gaps:**
  - GitHub delays this repository's schedules by hours, more often than it drops them (F047-2-1), so the backups will likely start late too. This build makes a late night safe and visible, not on time.
  - A night start that arrives in the daytime still takes all 20 machines (F047-2-2): unchanged, capacity is out of scope.
  - A backup that isn't needed takes about a minute of one machine and shows as a cancelled run in the Actions tab.
  - While tonight's run is going, the board keeps showing the last finished result, as before; "Running" shows only when no finished run is in the list.
- **Flags closed / opened:** opened F047-2-1 and F047-2-2 (ASK) in `flags/047-2.md`; none closed.
- **Pull request:** #152 (https://github.com/productofdefiance/Flagfall/pull/152), branch `claude/happy-darwin-jozdio`.
