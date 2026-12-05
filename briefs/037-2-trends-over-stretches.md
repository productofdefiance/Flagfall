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

## Report
*Filled in by Claude Code.*

- **What's in:**
  - **Stretches** (`sims/status/trends.js`): consecutive versions with the same rule set and default brain, per format; a same-games version joins its stretch with no games. Each version's number is judged against the pooled other versions of its stretch: "outside the stretch" beyond 3 standard errors; "drifting" when three versions in a row each sit more than 1.5 standard errors the same way. At a marker, the new stretch's pool against the old one's at 3 standard errors: "game changed" (or "first version of a new stretch" when the new stretch has one version, "new stretch, no clear step" when the step is under 3). Shares use the classic two-share test (the two pooled under "no change"); means (average turn, first contact) and the bot's quantiles combine the two standard errors.
  - **Every bot side-turn** (`sims/lab/sideturn.js`, the `timing` measure's two new columns, `tables/sideturn.csv`): **stored as one small histogram per game and per unit (positions, milliseconds), 16 log buckets per doubling, summed at merge; median and 95th percentile within 2.2% of exact (exact for positions under about 23), worst exact** (the existing per-game maximum). The quantiles' standard errors treat games, not side-turns, as the independent units (delta method over per-game histograms).
  - **The tab** (`page.js`): five headline measures per format (turn limit, first mover, tiebreak wins, bot turn median, bot turn worst), each tile with its change against its stretch and the verdict word; bot tiles in positions with milliseconds in small type. Charts: turn limit, first mover and tiebreak wins with each stretch's pooled average as a flat line and a shaded band; one bot chart per format (median, 95th, worst in positions, log scale) saying from which version each line starts. The ±2 SE band is gone. Table bold only for a marked number; tap or hover a number for its verdict. New footnote in plain words.
  - `BOARD.md` TRENDS: per format, the latest version's turn-limit and first mover's shares with their verdict word, and the bot's median and worst in positions once there is data (two lines now).
  - Tests: `sims/status/test_trends.js` (77 checks) and the new `sims/lab/test_sideturn.js` (23 checks), each with its `// @test` line. `results/README.md` lists the new columns and table.
- **Stretches found in the back-fill** (the same in 5v5 and 7v7): v3.05.02–v3.07.00 (3 runs, v3.4, Brain 5); v3.08.00 (1, v3.5); v3.09.00–v3.09.01 (2, v3.6); v3.10.00–v3.11.00 (2, v3.7); v3.12.00 (1, v3.8); v3.13.00–v3.14.01 (3, v3.9, Brain 5); v3.15.00–v3.18.00 (4, v3.9, Brain 8); v3.19.00–v3.22.00 (4 runs plus 2 same-games versions, v3.10, Brain 8).
- **What it now marks:**
  - Within stretches: only two numbers in 22 versions: v3.14.01 5v5 tiebreak wins (50.1% against 56.2%, z = −3.13; v3.14.01 fixed a special's Strength, so plausibly real, not isolated) and v3.20.00 5v5 average turn (14.09 against 14.82, z = −3.27; see F037-2-1). No drift anywhere.
  - The 5v5 wobble 25.9% → 21.6% → 26.5%: not marked (v3.20.00 at z = −2.95, close to the line: F037-2-1).
  - The two big drops: 7v7 turn limit at v3.15.00 (−31.3 points, z = −29) and 5v5 at v3.19.00 (−17.6, z = −17) are "game changed". 7v7 at v3.19.00 (+1.4, z = 1.8) is "new stretch, no clear step". 51 of 150 steps across the seven markers are game changed.
- **Screen run** (session run, the lab's own `play.js` and `merge.js`, scratch order `sideturn-screen`: Brain 8 mirror, v3.10, 20 games per format; not filed in `results/`, which only the lab writes; a screen isn't a release run, so the tab can't show it). `tables/sideturn.csv`:
  - 5v5: 578 side-turns; positions median 211, 95th 1,357, worst 2,490; ms median 20.3, 95th 273, worst 635.
  - 7v7: 634 side-turns; positions median 325, 95th 2,186, worst 3,740; ms median 44.3, 95th 740, worst 1,402.
  - `games.csv` grows by about 400 bytes a game (a 2,000-game release run: about 0.8 MB more).
- **Screenshots** (393 wide, 2× pixels, the real back-fill): `briefs/img/037-2/phone-1-tiles.png`, `phone-2-turn-limit-chart.png` (stretch bands), `phone-3-bot-chart.png`, `phone-4-table.png`. No sideways page scroll.
- **Judgment calls in the display:**
  - One bot chart per format, not one chart with six lines: 5v5 and 7v7 sit at different heights, and six lines on a phone don't read. Log scale, because the worst turn is 10 to 20 times the median.
  - The band is "where one more run of this stretch would land by chance" (3 standard errors of the difference between one typical run and the stretch), so a dot outside the band is roughly a marked one. It can disagree near the edge (F037-2-3, one case in the back-fill).
  - A stretch of one run draws its line but no band.
  - Drifting needs each of three in a row past 1.5 standard errors (chance about 1 in 1,700 per three, close to the 3 SE line). The brief gave the 1.5 only in its test. A version already "outside" is left out of the pools for the drift check, otherwise one far-out run made its three neighbours look like a drift (a test covers it).
  - The worst bot turn in positions goes back to v3.11.00 (Brief 019 recorded each game's worst); median and 95th start with the first release run after this merges. Until then their tiles read "No data yet".
- **Anything beyond the brief, and why:** the drift rule's leave-outside-out pass (above); the bot tiles cover the worst too (the brief: "tiles show the median and the worst").
- **Checks run and results:** `sims/status/test_trends.js`, `test_board.js`, `test_page.js`, `sims/lab/test_sideturn.js`, `board_check.js`, `test_stall.js`, `test_capacity.js`, `test_lead.js`, `self_test.js` pass; `node tools/run-tests.js --check` passes (55 files). No game file changed (`board/`, `play.js`, `order.js`, `plan.js` untouched), so no release run and the replay hashes are main's; game checks not rerun here. GitHub's `checks` is the record.
- **Baseline table:** n/a, no rule change. **Bot minimum:** n/a. **Settings review:** n/a, no brain.
- **Known gaps:** only runs from this build on have the side-turn histograms (no back-fill, as briefed). `board.json`'s trends grow to about 76 KB.
- **F037-2-2 fixed (the Editor, 2 Dec):** `sims/lab/merge.js` now writes `tables/timing.csv`'s `bot_positions_max_turn` as the maximum of the per-game worsts, as `bot_ms_max_turn` already was. **Timing tables filed before this build hold the summed number** (since Brief 019); each game's own column in `games.csv` was always right, and Trends reads that. `sims/lab/test_sideturn.js` adds the check: on the old merge it fails (a 2-game run: 2,622 summed against a true worst of 1,343), on the fixed one it passes.
- **Flags closed / opened:** closed F037-1, F037-2, F037-3 (`flags/037.md`). Opened and settled by the Editor on 2 Dec: F037-2-1 (the 5v5 wobble at z = −2.95, its average turn marked) closed, keep as built; F037-2-2 (`timing.csv` summed the per-game worst positions) fixed in this pull request; F037-2-3 (band and verdict can disagree near the edge) closed, keep as built.
- **Branch:** `claude/kind-cannon-eiknp5`, started from `brief/037-2-trends-over-stretches` with main merged in.
- **Pull request:** #96 (https://github.com/productofdefiance/Flagfall/pull/96).
