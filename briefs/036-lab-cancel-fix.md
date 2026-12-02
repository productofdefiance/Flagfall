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

## Report back
- What decides whether a push cancels the run, in two plain lines.
- The two scratch-run links and what each filed.
- The clicks for the expiry variable.

---

## Report
*Filled in by Claude Code.*

- **What's in:**
- **Anything beyond the brief, and why:**
- **Checks run and results (paste regression hashes):**
- **Baseline table (rule changes only):**
- **Bot minimum (met / not met, with numbers):**
- **Settings review (brain builds only): settings with no effect found; settings that seem to be missing (with evidence):**
- **Known gaps:**
- **Flags closed / opened:**
- **Pull request:**
