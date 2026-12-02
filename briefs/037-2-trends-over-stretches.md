# Brief 037-2 — Trends: judge over stretches, and the bot's typical turn

| | |
|---|---|
| Game version | **none** (tooling; no game file). Add `releases/037-2.json` (`"brief": "037-2"`, `"bump": "none"`, `"rules": null`, `"brain": null`, `"ui": null`) and `changelog/037-2.md` |
| Lane | Lab (tooling) |
| Rule set | none |
| Date | 2 Dec 2026 |
| Goal | The Trends tab judges a version against the stretch of versions that play the same game, not against one neighbour, so single lucky or unlucky runs stop looking like findings. The lab records every bot side-turn's work, so the tab shows the bot's typical (median) and slow-but-normal (95th percentile) turn beside the worst, counted in positions (the same on any machine) with seconds as a guide |
| Branch | Any branch your session may push to, started from `brief/037-2-trends-over-stretches` |
| Flags | Close F037-1, F037-2 and F037-3 (`flags/037.md`). Open new ones in `flags/037-2.md` |
| Waits on | 037 |
| Order | Can start now (037 merged 2 Dec). Runs beside 033; if 033 merges first and both touch `sims/lab/measures.js`, sync once. Not tied to 012 |

## Context
The Editor, 2 Dec (chat FF Cavalry v3.21.00), answering brief 037's flags: record every result, but judge over a period, not on one result; the same for the bot's turn time, with the median as well as the worst. He will live with the tab for a while and then revisit what is measured and how it is shown, so build this plainly and keep it easy to change.

- **F037-1:** at 2 standard errors against the previous version, about one of the ~25 numbers per version looks real by chance (5v5 turn limit 25.9% → 21.6% → 26.5% with no change between).
- **F037-2:** the worst side-turn is one maximum on whichever machine ran it; there is no typical turn: `timing.csv` and `games.csv` keep only totals and the maximum per game, so 037's "median" is the median game's average turn.
- **F037-3:** answered by itself (v3.22.00's same-games line landed in #94): close it.

## Scope
In: how the Trends tab judges a change; a lab measure for the distribution of side-turn work and time; the tab's speed chart and tiles; `BOARD.md`'s TRENDS lines; tests.
Out: any game file; the release run's games, seeds or size; a fixed-machine timing run; any back-fill of per-turn data (older runs keep only total and maximum: say "from this version on").

## What to build

### 1. Stretches (F037-1)
- A **stretch** is a run of consecutive versions with the same rule set and the same default brain in that format (the markers 037 already draws). A version marked "same games" belongs to its stretch but adds no games.
- Every version is still recorded and drawn as a point.
- **Within a stretch**, each number is judged against the **pooled average of the other versions in that stretch** (their games together). A version is marked only when it is more than **3 standard errors** from that pooled average (about 1 in 370 by chance per number), or when **three versions in a row** move the same way from it. Otherwise no mark. A stretch of one version has nothing to judge against: no mark.
- **At a marker** (a new rule set or brain), the step is judged **stretch against stretch**: the new stretch's pooled average against the old one's, at 3 standard errors, labelled "game changed". With one version in the new stretch, it compares that version to the old stretch's pool and says "first version of a new stretch".
- **On the charts:** each stretch's pooled average as a flat line across its versions, with a shaded band of ±3 standard errors; points drawn as today. The ±2 SE band around the latest point goes.
- **Tiles:** the change shown is the latest version against its stretch (or the step, at a marker), with the verdict word: "within the stretch", "outside the stretch", "drifting" (three in a row) or "game changed".
- **Table:** bold only for a marked number. The footnote says in plain words what a stretch is and why one run is not a finding.
- The pooled standard error for shares is that of the pooled share over the pooled games; for means (average turn, first contact), from each run's own spread, as 037 did.

### 2. Every bot side-turn (F037-2)
- A new lab measure (added, not renamed: `results/README.md`) records the distribution of **positions scored per bot side-turn** and **milliseconds per bot side-turn**, in a form that lets the merge step give exact or near-exact median, 95th percentile and maximum over all of a run's side-turns (for example fixed buckets per game, summed at merge; your choice, say which in the Report). The existing `timing` columns stay as they are.
- `timing.csv` (or a new table beside it) gets per matchup: side-turns, median, 95th percentile and worst, in positions and in milliseconds.
- **Positions are the measure the tab judges** (the same on any machine; it is what brief 033's work cap limits). Milliseconds are shown beside them, labelled "lab machine", never judged.
- Positions get the stretch judgment of section 1 on the median and 95th percentile only; the worst is drawn and listed, never judged (one game's maximum).
- The tab's bot-turn chart shows three lines per format (median, 95th, worst) in positions, from the first version that has the data; tiles show the median and the worst, with milliseconds in small type.
- This measure changes no game: the lab's `play.js`, `order.js` and `plan.js` are untouched, and `board_check.js` must still pass.

### 3. BOARD.md
TRENDS keeps at most four lines; per format: the latest turn-limit share and first mover's share with their verdict word, and the median and worst bot side-turn in positions once there is data.

## Rules it touches
None in the game. Tests (extend `sims/status/test_trends.js`, and the lab measure's own test):
- Stretches split at every rule-set or brain change, and only there; a same-games version joins its stretch with no games.
- The back-fill's 5v5 run 25.9% → 21.6% → 26.5% (v3.19.00 to v3.20.01, one stretch): no version marked.
- The two real drops (7v7 at v3.15.00, 5v5 at v3.19.00) are marked "game changed".
- A made-up stretch of four versions where the last is 5 standard errors out: marked; three in a row each 1.5 out the same way: "drifting"; alternating: no mark.
- The side-turn measure on a small fixed run: median, 95th and worst equal those worked out from every side-turn directly (or within one bucket, if buckets: say how wide).
- Older runs without the new measure show the speed lines from the first version that has it, no zeros.

## Bot minimum
n/a: nothing the bot does changes.

## Must not change
- Every game file is byte-identical to `main` (no release run); the lab's game records and replay links are unchanged; `board_check.js` passes.
- Existing `timing` columns and every other results column.
- The Status tab.

## Checks before opening the pull request
- Every check in `README.md` passes (game checks may be skipped locally: no game file changed; say so).
- The new tests pass, with their `// @test` lines.
- One screen run (about 20 games per format, a scratch job order on this branch, as 036 did, or a session run) showing the new timing table, so the tab has a first point; say where it came from.
- Screenshots at 393 wide: tiles, the turn-limit chart with stretch bands, the bot-turn chart, the table.

## The Editor's hands-on check
On his phone, open the status page's Trends tab: each stretch shows as a flat band; the 5v5 wobble between v3.19.00 and v3.20.01 is no longer marked; the two big drops still are. The bot-turn chart says from which version its lines start.

## Report back
- How the side-turn distribution is stored, in one line, and its accuracy.
- The stretches found in the back-fill (versions per stretch, per format).
- Anything in the display that was a judgment call.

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
