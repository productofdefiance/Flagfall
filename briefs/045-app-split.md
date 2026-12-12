# Brief 045 — Split the screen code (app.js into one file per screen area)

| | |
|---|---|
| Game version | **ZZ** (the checks count any `board/` change as at least ZZ; nothing a player sees changes) |
| Chat name | FF Build 045 App Split |
| Lane | Lab (tooling; screen code) |
| Rule set | none |
| Date | 12 Dec 2026 (chat FF Lab v4.01.00) |
| Goal | `board/app.js` (3,835 lines, one closure) becomes a set of smaller files, one per screen area, with the game, every screen and every replay exactly as before |
| Branch | Any branch your session may push to, started from `brief/045-app-split` |
| Flags | none to close; open new ones in `flags/045.md` |
| Waits on | none |
| Order | Can start now. No other screen build is open (042 and 044 merged 12 Dec; 043 touches only `board/bot.js` and `board/brain.js`). Any screen brief pushed after this one waits on 045. Runs unattended overnight: see "Working unattended" |

## Context
Every UI build edits `board/app.js`, so two screen builds can't run side by side without a painful sync, and every reviewer reads a 3,835-line file. The Editor agreed on 1 Dec (chat FF Roadmap v3.21.00) to split it into a file per screen in its own tooling brief after Cavalry, before the learn-to-play primer, the journey and the mini modes add screens. He left the how to Claude, with one condition: keep the game nimble. Agreed proof (Dev Handover, Roadmap, Foundations (b)): the code moves without changing, so the replay hashes and the screenshots of every approved screen stay identical. Next in line after this build: one UI fixes brief (the screen jumping when a unit is selected, and the Editor's other annoyances), which is far cheaper on split files.

## Scope
**In:** `board/app.js` split into files under a new folder `board/app/`; `board/index.html`'s script tags; every file, test and list that names `app.js` (below); one screenshot comparison script, kept for later refactors.
**Out:** any behaviour change, however small: no bug fixes, no renames a player can see, no new features, no tidying of logic, no change to `engine.js`, `bot.js`, `brain.js`, `data.js`, `fields.js`, `watch.js`, `squad.js`, `ui.js`, `fx.js`, `skin.js` or `botworker.js`. A bug found on the way goes in `flags/045.md` as an `ASK` with the file and line, and stays as it is. No bundler, no build step, no new package: the page keeps loading plain scripts, as GitHub Pages serves them today.

## What to build

### 1. The files
`app.js` is one function `(function () { "use strict"; … })()` whose sections are marked `// ---------- Name ----------`. Split along those sections. Starting map (sections as on main, 12 Dec):

| New file | Sections from app.js |
|---|---|
| `board/app/core.js` | the header constants (`E`, `D`, `SK`, `$`, `esc`, `say`, `fmt`, …), Skin, Line icons, Storage, Formats, App state, Unit-type icons, Navigation, Dialog |
| `board/app/matches.js` | Matches (both sections: saving and the Matches screen), Rematch, Watch a simulated game |
| `board/app/botturn.js` | Bot turns (named so it can't be confused with `board/bot.js`) |
| `board/app/overlay.js` | The attack overlay |
| `board/app/newgame.js` | Home, New game, Game settings, Settings in a match, Personality sheet and the discard prompt |
| `board/app/lineup.js` | Lineup |
| `board/app/field.js` | Board geometry, Drawing: field |
| `board/app/zoom.js` | Field zoom, gestures, hot-seat views and the turn cue; The hot-seat snap |
| `board/app/bars.js` | Drawing: top bar, Options menu, Drawing: unit bar, Drawing: action bar |
| `board/app/ride.js` | Charge and Breakaway, aimed on the field (Brief 012) |
| `board/app/sheets.js` | Drawing: sheet; The phone's sheet |
| `board/app/matchlog.js` | The match log |
| `board/app/taps.js` | Drawing: side column, Hint over the field, Covers, Taps on the field, Drag one unit onto a friend to swap, Actions |
| `board/app/datasheets.js` | Data sheet: rule sets, Opponent: brains (named so it can't be confused with `board/data.js`) |
| `board/app/main.js` | Wiring, Start-up (always loaded last) |

Grouping may change where a dependency forces it (for example two sections that share a private variable). Keep every file under about 700 lines and give the final map, with line counts, in the Report.

### 2. How the files share what the closure shared
- One internal namespace object, `window.GGApp`, created by `core.js`. Each file is its own `(function () { "use strict"; … })()` that reads what it needs from `GGApp` at the top and puts what other files call on `GGApp`.
- Mutable shared state (the App state object, the bot turn line `Line`, zoom state and the like) lives on one object on `GGApp` that every file reads and writes through, so no file keeps a stale copy of a value another file changes. A `let` that two files both reassign is the one trap here: turn it into a property of that object, never two copies.
- Function bodies move unchanged. The only edits allowed inside them: the prefix needed to reach something now on `GGApp` (or a destructured local at the file's top that is a function or a constant, never a value that changes).
- Start-up order stays exactly as today: `main.js` runs what `app.js`'s Start-up ran, in the same order, after every other file has loaded.
- `index.html` loads `version.js` … `fx.js` as now, then `app/core.js`, the other `app/` files, and `app/main.js` last. `board/app.js` is deleted (not left as a stub).
- Nothing outside the board page may start reading `GGApp`: the lab, `watch.js` and the tests that load the engine directly don't know it exists.

### 3. Everything that names app.js
- `sims/lab/release_files.js`: `SCREEN` covers every file in `board/app/` (match the folder, so a later screen file is never counted as a game file or as "other"), and stays a screen file for the release decision. Add a case to `sims/lab/test_release_checks.js` (or its nearest test): a change under `board/app/` is screen-only.
- `board/tests/test_ui.js` (its file lists at about lines 168 and 218) and every other test that reads `app.js` by name: read all of `board/app/*.js` instead, so a check that greps the screen code still sees all of it.
- `README.md`'s `board/` row, `CLAUDE.md`'s `sync` line example (`app.js` becomes `a file in board/app/`), the comment in `.github/workflows/checks.yml` (about line 127), and code comments in `watch.js`, `ui.js`, `brain.js`, `sims/lab/record.js` and `board/tests/test_watch.js` that point readers to `app.js` (comments only; in the game files this is a comment-only change, so their git ids change: see Must not change).
- The play-links and Pages workflows: check that `board/app/` is published (a folder under `board/`); the pull request's own play link is the proof.

### 4. Screenshot comparison (kept for later refactors)
Add `sims/screens/compare.js`: given two board folders (main's and the branch's), it opens each in the headless browser the tests already use (Playwright), drives the same scripted states, and compares the screenshots pixel for pixel. Animations are set to Fast or skipped and the clock frozen where needed so two runs of the same folder compare equal; prove that first (main against main: 0 pixels differ).
States, each at **393 × 665** (the Editor's phone) and **1280 × 800**:
1. Home. 2. New game (default, and with Format 13v13). 3. Game settings. 4. Lineup, with a unit's (i) card open. 5. Deployment, mid-way. 6. Play: a unit selected (move and range preview). 7. An attack preview sheet. 8. A special's row and its sheet, warmed. 9. A Charge aimed and a Breakaway with a route (9v9 seed). 10. The bot's turn with the turn line showing. 11. The attack overlay mid-beat (Fast). 12. Options menu. 13. In-match Settings. 14. The match log open. 15. End of match, and the rematch sheet. 16. Unit data, Rules, Opponent and Matches screens. 17. Hot-seat Flip view (human against human). 18. The hex size readout switched on (042).
Every state: **0 pixels differ** between main and the branch. If a state can't be reached by script, say which and why in the Report.

## Rules it touches
None. Every rule lives in `engine.js`, which doesn't change.

## Bot minimum
n/a (the bot isn't touched; the board still calls it through `botworker.js` as today).

## Must not change
- What a player sees, taps or saves: every screen, every word, every timing, saved matches and settings already on a phone (same storage keys and shapes), watch links, match records ("Copy match record for Claude").
- Replay hashes: every rule set and every brain identical to main (`regress_engine.js`, both modes). No release run: the game key is unchanged as long as no game file changes. If a comment edit in a game file (section 3) would change the game key and start a release run, leave that comment as it is and list it in the Report instead.
- `board.json`, the lab, the status page: untouched.

## Checks before opening the pull request
- Every check in `README.md`, every test in `tools/run-tests.js` at the quick level, and every `browser` test (they drive the real page, so they are the first proof the split works).
- `regress_engine.js` against main's board: every hash identical, `all` mode too.
- `sims/screens/compare.js`, main against main (0 differ), then main against the branch: 0 differ in every state, both sizes.
- A whole Computer vs Computer game played through the page on main and on the branch from the same seed at 9v9: the copied match records are byte-identical.
- `sims/lab/board_check.js` passes.
- A search of the repository for `app.js` finds only the history (`CHANGELOG.md`, old briefs and Reports) and comments listed in the Report.

## Working unattended
The Editor starts this before bed and won't answer for about 8 hours. Don't stop to ask: where something is unclear, take the choice that moves code without changing it, write an `ASK` row in `flags/045.md`, and carry on. Stop only if the checks above can't be made to pass without changing behaviour; then push what you have as a Draft and write in the Report exactly where it broke. Leave the pull request as a Draft until every check above passes, then mark it Ready.

## The Editor's hands-on check
1. Open the pull request's play link on your phone. Start a 9v9 game against the bot and play a few turns: select units, attack, warm a special, open the match log, open Settings.
2. Nothing should look or feel different from the live game. That is the whole test.

## Report back
- The final file map with line counts.
- Every edit made inside a function body that isn't a pure move (expect only `GGApp` prefixes), with the reason.
- The screenshot comparison table (state × size × pixels differing) and the match-record comparison.
- Every place `app.js` was renamed in docs, tests and comments, and any left as they were.

---

## Report
*Filled in by Claude Code.*

- **What's in:**
- **Anything beyond the brief, and why:**
- **Checks run and results (paste regression hashes):**
- **Baseline table (rule changes only):** n/a
- **Bot minimum (met / not met, with numbers):** n/a
- **Settings review (brain builds only):** n/a
- **Known gaps:**
- **Flags closed / opened:**
- **Pull request:**
