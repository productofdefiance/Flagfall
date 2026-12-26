# Brief 070 — The night window, and new versions going live

| | |
|---|---|
| Game version | none (tooling; no `board/` change) |
| Chat name | FF Build 070 Night Publish |
| Lane | Lab |
| Rule set | none |
| Date | 26 Dec 2026 |
| Goal | The night runs at the Editor's new hours and starts the lab every time; a merged version is on the live site within minutes |
| Branch | Any branch your session may push to, started from `brief/070-night-and-publish` |
| Flags | F047-3-1 |
| Waits on | none |
| Order | Can start now; changes no game, so it can run beside any build. Wanted on main by 28 Dec 2026 |

## Context
Repairs under the tooling guard: a new schedule and three things that are broken.
- **The window moves** from 7 pm to 4 am ET to **2 am to 10 am ET** (the Editor, 26 Dec 2026; his schedule changes on 28 Dec). Eight hours is enough on the record: of the lab runs that took the night share, the longest two took 7 h 21 min (30,800 games) and 5 h 18 min (34,000 games).
- **F047-3-1 is answered: no.** The lab followed none of the 6 nights the status board started (16 to 24 Dec), and both nights GitHub's own schedule started (17 and 23 Dec). The schedule alone won't do: its 00:07 UTC line arrives about 5 to 6 hours late (05:37 to 06:30 UTC, 21 to 26 Dec), which in the new window would leave the lab 2 or 3 hours.
- **A merge can fail to publish.** On 25 Dec #210 merged 35 seconds before #192. Its publish stopped because main had moved on, and #192 changed no board file, so v4.11.02 went live only after a docs pull request, hours later.
- **A published version can wait for a machine.** On 26 Dec #202 was on `gh-pages` about a minute after its merge and on the live site 29 minutes after it. GitHub Pages' own deploy needs a machine; the merge's release run held up to 18 of 20. Each newer push to `gh-pages` (the status page, previews) cancelled the waiting deploy and sent it to the back of the queue, four times.

## Scope
**In:** `sims/lab/capacity.json` and `.js`, `night_once.js`, `night_start.js` and their tests; the workflows `night-checks`, `lab`, `status-board`, `play-links`; the lines in CLAUDE.md, README.md and workflow comments that state the hours.
**Out:** how the lab plays or files games, daytime shares, the checks themselves, the status page's look, any game file.

## What to build
1. **The window.** `nightStartHourET` 2, `nightEndHourET` 10. The night checks' schedule lines move with it: 07:07 UTC, backups 07:37 and 08:37 (2:07 am in winter, 3:07 am in summer, inside the window both ways). Every sentence that names the old hours follows. Tests read the hours from `capacity.json` instead of repeating them, so the next change of schedule is a settings change; keep fixed cases for a window that crosses midnight and one that doesn't.
2. **The night checks start the lab themselves.** At their end, a run on main that played the night (scheduled, started by the board, or by hand; passed or failed, never one that stood down) starts `lab.yml` with `gh workflow run`, the way the lab already restarts itself. The `workflow_run` start goes, so a night can't start two. The lab's share still follows the clock: a night that arrives after 10 am takes the daytime share (F047-2-2).
3. **`boardStartsNight` stays on.** The ruling of 15 Dec was to switch it off if the lab didn't follow. With part 2 the lab follows whoever starts the night, and the board is the only start that comes on time. Close F047-3-1 with that reason and the first night's evidence (Report back).
4. **A merge always publishes.** In `play-links.yml`, "Still main's newest commit?" stops this publish only when a commit after it on main changes `board/`, `releases/` or `changelog/`, so that a newer publish is certain. Otherwise it goes ahead. Main's publish must also never be lost while it waits its turn: GitHub keeps one waiting run per group, so a pull request's preview can push it out. Give it a group, or a guard, where that can't happen, and keep "two pushes never overwrite each other".
5. **A new version gets a machine.**
   - The release run that a merge starts on main waits until that version's Pages deploy has finished, then plays. It gives up waiting after 20 minutes and plays anyway. It holds one machine at most while it waits.
   - The night and rush shares leave 2 of the 20 machines free (a named setting in `capacity.json`).
   - While a main publish's deploy is queued or running, the status page and the previews hold their own push to `gh-pages`, for up to 10 minutes. A status page that still can't publish is left to the next board run, which must then publish even if the board hasn't changed since.
   - Find the deploy through GitHub's API (the `pages build and deployment` runs on `gh-pages`). If the API can't say, go ahead as today: no guard may stop a publish.

## Rules it touches
No game rule. Standing decisions kept: a pull request's runs are cancelled only by a push that changes what they play (036); one night a night (047-2); results pull requests merge themselves (027).

## Bot minimum
n/a: nothing the bot can do changes.

## Primer
none: nothing a player must learn changes.

## Must not change
- No file in `board/` and no game-key file; every preset and brain plays and replays identically.
- Which games the lab plays, their seeds, and where results are filed.
- A published copy always holds main at the root, previews under `pr/` and the status page under `status/`.

## Checks before opening the pull request
- Every check in `README.md` passes.
- Tests on made-up cases: 1:59, 2:00, 9:59 and 10:00 am ET, winter and summer; a night after a stood-down backup starts no lab run; the tip check with a newer docs-only merge (publishes), a newer board merge (stops) and both; the hold with a deploy waiting, finished, and an API that fails.
- Name what can only be proven on main, and how it will be seen.

## The Editor's hands-on check
None before the merge. After it, the next game merge should be on the live site within about 5 minutes.

## Report back
- What was proven before the merge and what waits for main.
- After the merge, for a design chat to read: did the lab start by itself after the first night, at what time, and how long did the next version take to go live.

---

## Report
*Filled in by Claude Code.*

- **What's in:** all five parts. The lab's night is 2 am to 10 am ET, with the night checks at 07:07, 07:37 and 08:37 UTC. Their last job starts the lab. `boardStartsNight` stays on. A main publish stops only for a newer merge that gets its own publish, and has a queue no preview can touch. A merge's lab run waits for its version to go live (one machine, 20 minutes at most), night and rush runs take 18 of 20 machines, and the status page and previews hold their push for up to 10 minutes (`tools/pages-deploy.js`).
- **Anything beyond the brief, and why:**
  - **The board's "didn't start tonight" warning** was tied to 03:00 UTC, which in the new window would have come 20 hours late. It now comes 3 hours after the window opens (`nightMissedAfterHours`).
  - **The night the clocks go forward** (14 Mar 2027) has no 2 am, so the once-a-night check would have taken it for the night before and skipped it. Fixed, with a test.
  - **One lab start a night.** A night whose tests hit their 2-hour limit is run again by the next start. The second run doesn't start the lab if the first already did; a run a person starts always does.
  - **Each pull request has its own preview queue.** With one shared queue, a 10-minute hold would have made previews push each other out more often.
- **Checks run and results (paste regression hashes):**
  - In this session: the `rules` group of the quick set, 60 checks, all passed, including the new `tools/test_pages_deploy.js` (31), `test_capacity.js` (40), `test_night_once.js` (56), `test_night_start.js` (37) and `test_workflows.js`.
  - The tip check, the publish step and the status page's step are run for real from the workflow files, on made-up repositories: a newer docs-only merge (publishes), a newer board merge (stops), both; a push landing in between; a hold that ends, runs out, or breaks.
  - The window: 1:59, 2:00, 9:59 and 10:00 am ET, winter and summer; fixed cases for a window that crosses midnight and one that doesn't. With `capacity.json` set to two other windows, only the check that the workflow's start times fall inside the window failed, as it should.
  - `pages-deploy.js` was also asked about the real repository: it read main's newest version as live.
  - Skipped here: the other groups, the replay hashes and all simulations. No file in `board/` and no game-key file changed. GitHub's checks run the full quick set on the pull request.
- **Baseline table (rule changes only):** n/a.
- **Bot minimum (met / not met, with numbers):** n/a.
- **Primer (lessons added or changed, or none):** none.
- **Settings review (brain builds only): settings with no effect found; settings that seem to be missing (with evidence):** n/a.
- **What can only be proven on main, and how it will be seen:**
  - *The night starts the lab:* the morning after the first night, the Actions tab shows a `lab` run started by hand by `github-actions` right after `night-checks` ends, and `queue/queue-log.csv` gets a line with the event `night` if anything was queued.
  - *A version goes live in minutes:* after the next game merge, compare the merge's time with the end of the first successful `pages build and deployment` run. The lab run's `gate` summary also says how long it waited.
  - *The holds:* the `Publish` step's log says "Going ahead" or "still waiting".
- **After the merge (for a design chat to fill in):** did the lab start by itself after the first night, and when; how long the next version took to go live.
- **Known gaps:**
  - **The night still starts when something wakes the board.** The board's first run after 2 am ET came within the hour on 6 of the last 8 nights (19 to 26 Dec), at 3:47 am on 25 Dec and at 7:02 am on 22 Dec. The schedule's own start comes at about 7:30 to 8:30 am. On such a night the lab gets 2 to 3 hours of window; a run that starts inside it keeps its share past 10 am.
  - A hold uses a machine while it waits. With the lab at 18, a status page and a preview holding together take the last two. GitHub normally serves the deploy first because it queued first; likely, not proven.
  - The two free machines are per lab run (F070-2), and a merge can still replace a waiting night in the lab's queue (F070-1).
  - A pull request that conflicts with main keeps its old workflow until it syncs, so its previews don't hold. They can't push out main's publish.
- **Flags closed / opened:** closed F047-3-1. Opened F070-1 and F070-2 (both `ASK`).
- **Pull request:** PRLINK, from `claude/sharp-carson-s67qyu`.
