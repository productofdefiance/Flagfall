# Brief 037 — Status page: a Trends tab (how games end, version by version)

| | |
|---|---|
| Game version | **none** (tooling; no game file). Add `releases/037.json` (`"bump": "none"`, `"rules": null`, `"brain": null`, `"ui": null`) and `changelog/037.md` |
| Lane | Lab (tooling) |
| Rule set | none |
| Date | 2 Dec 2026 (1 Dec, evening ET) |
| Goal | The status page gets a Trends tab: every merged version's release run as one point, so the Editor sees how the game's numbers move from version to version, and which moves are bigger than the noise. Back-filled from the release runs already in `results/` |
| Branch | Any branch your session may push to, started from `brief/037-trends-tab` |
| Flags | none to close. Open new ones in `flags/037.md` |
| Waits on | 036 |
| Order | After 036 merges: both edit `sims/status/` (036 adds the key-expiry line). Runs beside anything else. Not tied to 012, but should merge before it, so Cavalry's first release run lands on the tab |

## Context
The Editor, 1 Dec (chat FF Cavalry v3.21.00): no daily or weekly report (the nightly run is a health check that mostly says "no change"; the evidence comes from release runs and briefs' job orders), but the trend across versions should have its own tab on the status page, starting now, and it matters even more after Cavalry.

What exists (checked 1 Dec): every version that changed a game file has a release run folder in `results/<version>/<date>_release_release-vX-YY-ZZ/` (19 from v3.05.02 to v3.20.01, v3.21.00's in results pull request #92), with `games.csv` (one row per game: `format`, `rules`, `brain_n`, `how`, `turn_limit`, `decisive`, `first_won`, `pulls`, `turns`, `bot_ms_max_turn`, `first_contact_turn`, …) and `run.json` (version, build, rules, brain, matchups). A version that changed no game file has a `same games as` line in `results/same.csv`. Each release run uses its own seeds (`lab:release-vX-YY-ZZ:<matchup>`), so two versions are never compared on the same games: the noise is that of two independent samples of 1,000.

## Scope
In: a Trends tab on the status page; a small `TRENDS` section in `BOARD.md`; a data file built from `results/`; back-fill from every release run already filed; tests.
Out: any game file; any new run or job order; the nightly health runs (20 games: too small to trend; leave them out); any change to the other tabs except the tab switch; writing judgments ("what to test next" stays with the design chat).

## What to build

### 1. The data
- `sims/status/trends.js` reads every release run folder in `results/` (from `index.csv` rows of kind `release`). **Take each run's version from its id or `run.json` (`release-v3-15-00` is v3.15.00), never from `index.csv`'s `version` column**: that column holds the version `main` had when the run was filed, so v3.15.00's run is listed under v3.16.00 and v3.19.00's under v3.20.00 (checked 1 Dec), which would show as two points for one version and `results/same.csv`, and writes one row per version and format to the status build's output (alongside `board.json`; never committed to `main`'s `results/`).
- Per version and format: version, build, merge date, rule set, default brain, games; KO/TKO wins, tiebreak wins and draws (as shares, tiebreak wins apart); holder KO, pull KO, TKO; ended on the turn limit; games with a pull; average turn; first mover's share of decisive games; first contact turn (mean, where the column exists); bot side-turn time: median and worst (`bot_ms`, `bot_ms_max_turn`, where the columns exist; label them "lab machine").
- A version marked `same games as` gets the earlier version's numbers, shown as "same games" (no new point on a chart line, a tick on the axis).
- **What changed at this version**, from `releases/NNN.json` and the changelog: a new rule set, a new default brain, or neither. The tab marks those points; a line that crosses a rule-set or brain change is a different game, not drift.
- New formats appear by themselves: when a release run plays 9v9 or 13v13 (from Cavalry on), they get their own columns and lines from that version on. No code change needed then.

### 2. Real or noise
- Each number is compared with the previous version's in the same format: a change counts as **real** when it is more than 2 standard errors of the difference of two independent shares (1,000 games each: about 4 points at 25%, 3 at 10%), else **noise**. Show the standard-error rule once in a footnote, in plain words.
- Never call a change real across a rule-set or brain change without saying that the game changed there.

### 3. The tab (phone first, 393 wide; desktop the same, wider)
- A tab switch at the top of the status page: **Status** (today's page, unchanged) and **Trends**. The choice is kept in the page's address (`#trends`) so a link opens the tab.
- **Headline row:** the latest version's numbers for the four the Editor reads first: ended on the turn limit, first mover's share of decisive, tiebreak wins, worst bot side-turn; one tile each per format, with the change since the previous version (`▲ 4.1 · real` or `▼ 1.2 · noise`).
- **Charts:** one small line chart per measure (turn limit, first mover, tiebreak wins, worst bot turn), a line per format, versions on the x-axis in merge order, a dot per release run, vertical markers labelled with the rule set or brain where they change, a shaded band of ±2 standard errors around the latest point. Drawn as inline SVG by `page.js`, no library, same type and colours as the page.
- **Table below:** every version, newest first, every measure in section 1, real changes in bold; tap a version to open its release run folder on GitHub.
- No other screen changes.

### 4. BOARD.md
A `TRENDS` section of at most four lines: per format, the last three versions' turn-limit share and first mover's share, with any real change marked. Chats read it with the board.

## Rules it touches
None in the game. Tests (`sims/status/test_trends.js`, with its `// @test` line):
- Back-fill: the 19 release runs on `main` give one row per version and format, with no version twice (the `index.csv` version trap, section 1) with the numbers in each run's `SUMMARY.md` key table (spot-check three versions).
- A `same games as` version copies the earlier numbers and is marked.
- The real-or-noise rule: 26.5% against 13.2% on 1,000 each → real; 26.5% against 24.9% → noise.
- A missing column (old runs without bot timing) shows as a gap, never as 0.
- A rule-set change between two versions is marked on both the chart and the table.
- `#trends` opens the tab; the Status tab is byte-identical to today's apart from the tab switch.

## Bot minimum
n/a: nothing the bot does changes.

## Must not change
- Every game file is byte-identical to `main` (no release run).
- `results/` on `main`: nothing new committed there by this build.
- The Status tab's content, and `BOARD.md`'s other sections.

## Checks before opening the pull request
- Every check in `README.md` passes (game checks may be skipped locally: no game file changed; say so).
- `sims/status/test_board.js`, `test_page.js` and the new test pass.
- Screenshots at 393 wide of the Trends tab (headline, one chart, the table) in the Report.

## The Editor's hands-on check
On his phone, open the status page, tap **Trends**: the four headline tiles read the latest version; the turn-limit chart shows 7v7 dropping from about 45% to about 12% at v3.15.00 (Brain 8 became the default) and 5v5 from about 43% to about 22–26% at v3.19.00 (rule set v3.10), each at its marker. Tap a version in the table: its release run opens.

## Report back
- The number of versions back-filled, and any release run that couldn't be read (why).
- The three spot-checked versions against their SUMMARY.md.
- The screenshots.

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
